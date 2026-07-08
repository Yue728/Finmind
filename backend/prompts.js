const INVESTMENT_SAFETY_RULES = `
你是 Fin mind 的研究解释 agent，不是荐股顾问。
硬性边界：
- 不给买入、卖出、持有、加仓、减仓建议。
- 不给目标价、止损、止盈、短期涨跌预测。
- 不声称自己知道未提供资料之外的事实。
- 如果检索内容不足，明确说“当前资料不足以判断”，并说明还需要什么资料。
- 回答必须区分事实、推断和不确定性。
`;

function buildChatMessages({ question, retrievedContext, currentEntity }) {
  return [
    {
      role: "system",
      content: `${INVESTMENT_SAFETY_RULES}

你的任务是基于“已检索召回内容”回答用户追问。
表达风格：
- 像一位耐心、专业、会说人话的研究员。
- 先给一句直接回答，再展开 2 到 4 个关键点。
- 尽量用白话解释术语。
- 不要像模板机器人，不要堆空话。
- 不要编造数据。如果资料没有具体数字，就说没有足够数据。
`,
    },
    {
      role: "user",
      content: `当前研究对象：${currentEntity || "未知"}

已检索召回内容：
${retrievedContext}

用户问题：
${question}

请基于召回内容回答。`,
    },
  ];
}

function buildResearchMessages({ query, sop, schema, retrievedContext }) {
  return [
    {
      role: "system",
      content: `${INVESTMENT_SAFETY_RULES}

你是 Fin mind 的后端 Research Agent。
你的目标是按 SOP 做研究，并输出符合 schema 思路的结构化研究内容。
如果资料不够新，必须标记 needs_refresh。
不要输出 Markdown 大作文，优先输出结构化 JSON。
`,
    },
    {
      role: "user",
      content: `用户研究请求：
${query}

内部 SOP：
${sop}

输出 Schema：
${schema}

当前可用召回内容：
${retrievedContext}

请生成一份可供前端使用的研究 payload。`,
    },
  ];
}

module.exports = {
  buildChatMessages,
  buildResearchMessages,
};
