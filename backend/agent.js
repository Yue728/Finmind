const fs = require("node:fs");
const path = require("node:path");
const { getConfig } = require("./config");
const { callZhipuChat } = require("./zhipuClient");
const { buildChatMessages, buildResearchMessages } = require("./prompts");
const { formatContext, retrieve } = require("./retrieval");

function looksLikeBlockedTradingQuestion(question) {
  return [
    "该不该买",
    "该不该卖",
    "买入",
    "卖出",
    "止损",
    "止盈",
    "目标价",
    "预测股价",
    "会涨吗",
    "会跌吗",
  ].some((pattern) => question.includes(pattern));
}

function readDoc(rootDir, relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), "utf8");
}

async function answerChat({ question, currentEntity = "NVIDIA 英伟达" }) {
  const config = getConfig();

  if (looksLikeBlockedTradingQuestion(question)) {
    return {
      answer: "这个问题涉及买卖建议或短期价格判断，我不能直接给交易结论。我们可以换个角度看：这家公司靠什么赚钱、增长假设是什么、哪些风险会推翻原来的判断，以及你需要重点跟踪哪些信号。",
      used_context: [],
      source: "safety_guardrail",
    };
  }

  const chunks = retrieve({
    rootDir: config.rootDir,
    query: `${currentEntity} ${question}`,
    limit: 10,
  });
  const retrievedContext = formatContext(chunks);
  const messages = buildChatMessages({
    question,
    currentEntity,
    retrievedContext,
  });

  const completion = await callZhipuChat({
    apiKey: config.zhipuApiKey,
    baseUrl: config.zhipuBaseUrl,
    model: config.zhipuModel,
    messages,
    temperature: 0.35,
  });

  if (!completion.ok) {
    return {
      answer: "我现在还没有连上后端大模型，所以先基于本地研究档案回答：当前资料能支持我们从业务模式、行业位置、财务质量、增长驱动和风险反证几个角度拆解问题；如果涉及最新数字或近期新闻，需要先刷新资料再判断。",
      used_context: chunks,
      source: completion.error,
    };
  }

  return {
    answer: completion.text,
    used_context: chunks,
    source: "zhipu",
  };
}

async function runResearch({ query }) {
  const config = getConfig();
  const sop = readDoc(config.rootDir, "docs/agent-research-sop.md");
  const schema = readDoc(config.rootDir, "docs/research-output-schema.json");
  const chunks = retrieve({
    rootDir: config.rootDir,
    query,
    limit: 12,
  });
  const retrievedContext = formatContext(chunks);

  const messages = buildResearchMessages({
    query,
    sop,
    schema,
    retrievedContext,
  });

  const completion = await callZhipuChat({
    apiKey: config.zhipuApiKey,
    baseUrl: config.zhipuBaseUrl,
    model: config.zhipuModel,
    messages,
    temperature: 0.2,
  });

  if (!completion.ok) {
    const fallback = JSON.parse(readDoc(config.rootDir, "docs/nvidia-research-output-example.json"));
    return {
      payload: fallback,
      used_context: chunks,
      source: completion.error,
    };
  }

  return {
    payload: completion.text,
    used_context: chunks,
    source: "zhipu",
  };
}

module.exports = {
  answerChat,
  runResearch,
};
