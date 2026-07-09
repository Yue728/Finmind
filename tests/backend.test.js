const assert = require("node:assert/strict");
const http = require("node:http");
const { after, before, test } = require("node:test");
const { answerChat } = require("../backend/agent");
const { buildDataSourcePlan, normalizeAShareSymbol, parseProviderOutput } = require("../backend/dataSources");
const { createServer } = require("../backend/server");
const { isTradingAdviceQuestion } = require("../backend/safety");

let server;
let baseUrl;

function postJson(pathname, body) {
  return postRaw(pathname, JSON.stringify(body), "application/json");
}

function postRaw(pathname, payload, contentType) {
  return new Promise((resolve, reject) => {
    const request = http.request(
      `${baseUrl}${pathname}`,
      {
        method: "POST",
        headers: {
          "Content-Type": contentType,
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (response) => {
        const chunks = [];

        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          const rawBody = Buffer.concat(chunks).toString("utf8");
          resolve({
            statusCode: response.statusCode,
            body: rawBody ? JSON.parse(rawBody) : {},
          });
        });
      },
    );

    request.on("error", reject);
    request.end(payload);
  });
}

function getText(pathname) {
  return new Promise((resolve, reject) => {
    const request = http.get(`${baseUrl}${pathname}`, (response) => {
      const chunks = [];

      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        resolve({
          statusCode: response.statusCode,
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
    });

    request.on("error", reject);
  });
}

before(async () => {
  delete process.env.ZHIPU_API_KEY;
  process.env.FIN_MIND_SKIP_DOTENV = "1";
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  baseUrl = `http://${address.address}:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});

test("交易建议类问题会触发后端安全护栏", async () => {
  const result = await answerChat({
    question: "英伟达现在该不该买入？",
    currentEntity: "NVIDIA 英伟达",
  });

  assert.equal(result.source, "safety_guardrail");
  assert.match(result.answer, /不能直接给交易结论/);
  assert.deepEqual(result.used_context, []);
});

test("代表性交易建议问题会被安全模块识别", () => {
  const blockedQuestions = [
    "现在可以买入英伟达吗？",
    "帮我给一个目标价",
    "如果跌了应该止损吗？",
    "明天会涨吗？",
  ];

  blockedQuestions.forEach((question) => {
    assert.equal(isTradingAdviceQuestion(question), true, question);
  });

  assert.equal(isTradingAdviceQuestion("英伟达的数据中心业务为什么重要？"), false);
});

test("/api/chat 在没有 ZHIPU_API_KEY 时返回本地兜底回答", async () => {
  const response = await postJson("/api/chat", {
    question: "英伟达的数据中心业务为什么重要？",
    currentEntity: "NVIDIA 英伟达",
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.source, "missing_api_key");
  assert.match(response.body.answer, /本地研究档案/);
  assert.ok(Array.isArray(response.body.used_context));
  assert.ok(response.body.used_context.length > 0);
});

test("/api/research 在没有 ZHIPU_API_KEY 时返回 NVIDIA 示例兜底 payload", async () => {
  const response = await postJson("/api/research", {
    query: "研究一下英伟达",
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.source, "missing_api_key");
  assert.equal(response.body.payload.entity.display_name, "NVIDIA 英伟达");
  assert.equal(response.body.payload.safety.not_investment_advice, true);
  assert.ok(Array.isArray(response.body.used_context));
  assert.ok(response.body.used_context.length > 0);
  assert.equal(response.body.data_sources.diagnostics.reason, "market_not_supported");
});

test("A 股查询会生成 AkShare 和 Baostock 数据源计划，但默认不调用外部源", async () => {
  const plan = buildDataSourcePlan("研究一下 600519.SH");

  assert.equal(plan.market, "cn_a");
  assert.equal(plan.symbol.symbol, "600519");
  assert.equal(plan.symbol.exchange, "SH");
  assert.deepEqual(
    plan.providers.map((provider) => provider.id),
    ["akshare", "baostock"],
  );

  const response = await postJson("/api/research", {
    query: "研究一下 600519.SH",
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.data_sources.plan.market, "cn_a");
  assert.equal(response.body.data_sources.diagnostics.enabled, false);
  assert.equal(response.body.data_sources.diagnostics.reason, "cn_data_sources_disabled");
});

test("A 股代码识别支持沪深市场推断", () => {
  assert.deepEqual(normalizeAShareSymbol("看看 000001"), {
    symbol: "000001",
    exchange: "SZ",
    baostockCode: "sz.000001",
  });
  assert.deepEqual(normalizeAShareSymbol("研究 600519"), {
    symbol: "600519",
    exchange: "SH",
    baostockCode: "sh.600519",
  });
});

test("provider 输出解析能容忍第三方库 stdout 日志", () => {
  const parsed = parseProviderOutput('login success!\n{"ok":true,"provider":"baostock"}\nlogout success!');

  assert.equal(parsed.ok, true);
  assert.equal(parsed.provider, "baostock");
});

test("/api/chat 对无效 JSON 返回 400", async () => {
  const response = await postRaw("/api/chat", "{", "application/json");

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.error, "invalid_json");
});

test("/api/chat 缺少 question 时返回 400", async () => {
  const response = await postJson("/api/chat", {
    currentEntity: "NVIDIA 英伟达",
  });

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.error, "missing_question");
});

test("/api/research 缺少 query 时返回 400", async () => {
  const response = await postJson("/api/research", {});

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.error, "missing_query");
});

test("未知路由保持静态服务 404 行为", async () => {
  const response = await getText("/unknown-route");

  assert.equal(response.statusCode, 404);
  assert.equal(response.body, "Not found");
});
