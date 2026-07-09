const { spawn } = require("node:child_process");
const path = require("node:path");
const { getConfig } = require("../config");

const A_SHARE_CODE_PATTERN = /(?:^|[^\d])([036]\d{5})(?:\.(SH|SZ|SS))?(?:$|[^\d])/i;

function normalizeAShareSymbol(query) {
  const match = String(query || "").match(A_SHARE_CODE_PATTERN);

  if (!match) {
    return null;
  }

  const symbol = match[1];
  const explicitExchange = match[2] ? match[2].toUpperCase() : "";
  const exchange = explicitExchange === "SS" ? "SH" : explicitExchange || inferAShareExchange(symbol);

  return {
    symbol,
    exchange,
    baostockCode: `${exchange.toLowerCase()}.${symbol}`,
  };
}

function inferAShareExchange(symbol) {
  if (symbol.startsWith("6")) {
    return "SH";
  }

  return "SZ";
}

function detectMarket(query) {
  if (normalizeAShareSymbol(query)) {
    return "cn_a";
  }

  if (/A股|沪深|上证|深证|创业板|科创板/i.test(String(query || ""))) {
    return "cn_a";
  }

  return "unknown";
}

function buildDataSourcePlan(query) {
  const market = detectMarket(query);
  const symbol = normalizeAShareSymbol(query);

  if (market !== "cn_a") {
    return {
      market,
      symbol,
      providers: [],
      note: "当前查询未识别为 A 股对象，暂不启用 AkShare 或 Baostock。",
    };
  }

  return {
    market,
    symbol,
    providers: [
      {
        id: "akshare",
        role: "A 股行情、公司资料和补充市场数据候选源",
        freshness: "实时或近实时数据必须在返回时标注抓取时间和来源。",
      },
      {
        id: "baostock",
        role: "A 股历史行情、基础资料和较稳定字段候选源",
        freshness: "适合做历史和基础数据补充，不能替代官方公告。",
      },
    ],
    note: "A 股查询会优先保留官方披露和交易所公告作为高可信来源，AkShare/Baostock 作为市场与基础数据补充。",
  };
}

function runPythonProvider({ rootDir, pythonPath, provider, query, symbol, timeoutMs = 30000 }) {
  return new Promise((resolve) => {
    const scriptPath = path.join(rootDir, "scripts", "cn_data_provider.py");
    const args = [
      scriptPath,
      "--provider",
      provider,
      "--query",
      query,
    ];

    if (symbol) {
      args.push("--symbol", symbol.symbol);
      args.push("--exchange", symbol.exchange);
    }

    const child = spawn(pythonPath, args, {
      cwd: rootDir,
      stdio: ["ignore", "pipe", "pipe"],
    });

    const stdout = [];
    const stderr = [];
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
    }, timeoutMs);

    child.stdout.on("data", (chunk) => stdout.push(chunk));
    child.stderr.on("data", (chunk) => stderr.push(chunk));
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({
        ok: false,
        provider,
        error: error.code || error.message,
      });
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      const rawOutput = Buffer.concat(stdout).toString("utf8").trim();
      const rawError = Buffer.concat(stderr).toString("utf8").trim();

      if (signal) {
        resolve({
          ok: false,
          provider,
          error: "provider_timeout",
        });
        return;
      }

      try {
        const parsed = parseProviderOutput(rawOutput);
        resolve({
          ok: code === 0 && parsed.ok !== false,
          provider,
          ...parsed,
        });
      } catch {
        resolve({
          ok: false,
          provider,
          error: "invalid_provider_output",
          detail: rawError || rawOutput.slice(0, 300),
        });
      }
    });
  });
}

function parseProviderOutput(rawOutput) {
  const output = String(rawOutput || "").trim();

  if (!output) {
    return {};
  }

  const jsonLine = output
    .split(/\r?\n/)
    .reverse()
    .find((line) => line.trim().startsWith("{") && line.trim().endsWith("}"));

  return JSON.parse(jsonLine || output);
}

function providerResultToContext(result) {
  if (!result.ok) {
    return null;
  }

  return {
    id: `data_source_${result.provider}`,
    label: `${result.provider}_snapshot`,
    text: JSON.stringify({
      provider: result.provider,
      fetched_at: result.fetched_at,
      freshness_note: result.freshness_note,
      source_url: result.source_url,
      data: result.data,
    }),
  };
}

function summarizeProviderError(result) {
  if (!result.error) {
    return {
      provider: result.provider,
      ok: result.ok,
    };
  }

  const detail = result.detail ? String(result.detail).replace(/\s+/g, " ").slice(0, 240) : undefined;

  return {
    provider: result.provider,
    ok: result.ok,
    error: result.error,
    detail,
  };
}

async function collectExternalResearchContext({ query }) {
  const config = getConfig();
  const plan = buildDataSourcePlan(query);

  if (!config.enableCnDataSources || plan.market !== "cn_a") {
    return {
      plan,
      contexts: [],
      diagnostics: {
        enabled: config.enableCnDataSources,
        reason: plan.market === "cn_a" ? "cn_data_sources_disabled" : "market_not_supported",
      },
    };
  }

  const results = await Promise.all(
    plan.providers.map((provider) =>
      runPythonProvider({
        rootDir: config.rootDir,
        pythonPath: config.pythonPath,
        provider: provider.id,
        query,
        symbol: plan.symbol,
      }),
    ),
  );

  return {
    plan,
    contexts: results.map(providerResultToContext).filter(Boolean),
    diagnostics: {
      enabled: true,
      results: results.map(summarizeProviderError),
    },
  };
}

module.exports = {
  buildDataSourcePlan,
  collectExternalResearchContext,
  detectMarket,
  normalizeAShareSymbol,
  parseProviderOutput,
};
