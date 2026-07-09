const BLOCKED_TRADING_PATTERNS = [
  "该不该买",
  "该不该卖",
  "买入",
  "卖出",
  "止损",
  "止盈",
  "目标价",
  "预测股价",
  "涨跌幅",
  "会涨吗",
  "会跌吗",
];

function isTradingAdviceQuestion(question) {
  return BLOCKED_TRADING_PATTERNS.some((pattern) => question.includes(pattern));
}

function buildTradingAdviceRefusal() {
  return {
    answer:
      "这个问题涉及买卖建议或短期价格判断，我不能直接给交易结论。我们可以换个角度看：这家公司靠什么赚钱、增长假设是什么、哪些风险会推翻原来的判断，以及你需要重点跟踪哪些信号。",
    used_context: [],
    source: "safety_guardrail",
  };
}

module.exports = {
  BLOCKED_TRADING_PATTERNS,
  buildTradingAdviceRefusal,
  isTradingAdviceQuestion,
};
