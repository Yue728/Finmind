const messages = document.querySelector("#messages");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const researchSearchForm = document.querySelector("#researchSearchForm");
const researchSearchInput = document.querySelector("#researchSearchInput");
const researchStatus = document.querySelector("#researchStatus");
const rangeButtons = document.querySelectorAll(".range-tabs button");
const searchExampleButtons = document.querySelectorAll("[data-search-query]");
const researchFields = document.querySelectorAll("[data-research-field]");

// 后端安全护栏是权威层；这里仅用于 API 不可用时的前端兜底体验。
const blockedPatterns = [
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

const answers = [
  {
    keywords: ["干嘛", "简单", "一遍", "是什么"],
    text: "可以把英伟达理解成 AI 时代的核心算力平台公司。它卖的不只是 GPU 芯片，还包括服务器系统、网络互联、开发软件和生态工具。客户买它，本质上是在购买训练和运行 AI 模型所需要的高性能计算能力。",
  },
  {
    keywords: ["业务", "占比", "收入"],
    text: "从结构上看，数据中心是最核心的收入来源，主要服务云厂商、模型公司和企业 AI 客户。游戏业务仍然重要，但更偏消费电子周期。专业可视化和汽车业务体量较小，更多体现英伟达平台能力向其他行业扩展。",
  },
  {
    keywords: ["变好", "变差", "历史", "表现", "几年"],
    text: "过去几年最大的变化，是英伟达从偏游戏和图形芯片公司，变成了被市场视为 AI 基础设施核心供应商的公司。收入和利润弹性显著增强，但估值、客户资本开支和行业周期也让股价波动更剧烈。",
  },
  {
    keywords: ["风险", "三类", "最大"],
    text: "可以先抓三类风险：第一是 AI 算力需求和云厂商资本开支是否持续；第二是 ASIC、自研芯片和 AMD 等竞争替代；第三是出口管制、供应链和高估值情绪带来的波动。",
  },
  {
    keywords: ["研究", "路径", "先看", "几件事"],
    text: "普通投资者可以按四步看：第一，弄懂公司到底靠什么赚钱；第二，判断它在产业链里是不是关键环节；第三，看历史表现和估值里包含了多少市场期待；第四，把新闻放进长期逻辑、短期情绪、噪音这三个篮子里。",
  },
  {
    keywords: ["术语", "估值分位", "最大回撤", "白话"],
    text: "估值分位可以理解成市场现在对它有多乐观，分位越高，未来业绩越需要持续兑现。最大回撤则是历史上从高点跌到低点的幅度，它提醒你：即使公司很好，持有过程也可能非常难受。",
  },
  {
    keywords: ["毛利率"],
    text: "毛利率可以粗略理解为“卖出产品后，扣掉直接成本还能留下多少”。它不等于最终利润，但能反映产品定价权、技术壁垒和成本控制。对英伟达来说，高毛利率通常和高端 GPU、系统方案、软件生态以及供需紧张有关。",
  },
  {
    keywords: ["k 线", "k线", "均线", "ma20", "ma60"],
    text: "K 线是一种把历史价格压缩成图形的方法，能看到开盘、收盘、最高和最低。均线是过去一段时间价格的平均值。本产品里它们只用于理解历史波动和市场预期变化，不把它们当作买卖信号。",
  },
  {
    keywords: ["换手率"],
    text: "换手率可以理解为一段时间内股票被交易的活跃程度。换手率高，说明参与者多、分歧也可能大；换手率低，说明交易没那么活跃。它本身不代表安全或危险，需要和公司事件、波动、市场环境一起看。",
  },
  {
    keywords: ["波动率"],
    text: "波动率描述价格上下震荡的强度。高成长科技股常常因为预期变化快、估值弹性大，所以波动率更高。对普通投资者来说，波动率的意义不是预测方向，而是提前评估自己能不能承受过程中的震荡。",
  },
  {
    keywords: ["历史最大回撤", "回撤是什么"],
    text: "最大回撤是从某个历史高点跌到之后低点的最大幅度。它提醒你：公司基本面和持有体验不是一回事。即使长期逻辑没有完全破坏，价格也可能因为估值、宏观、情绪或业绩预期变化出现很深的回撤。",
  },
  {
    keywords: ["新闻", "重要", "不重要", "判断"],
    text: "判断一条新闻重要不重要，可以问三句：它会改变公司赚钱方式吗？会改变竞争格局或客户需求吗？会影响未来几个季度甚至几年的预期吗？如果答案都是否，它可能只是短期情绪或噪音。",
  },
  {
    keywords: ["数据中心"],
    text: "数据中心业务的收入逻辑是：客户为了训练和部署 AI 模型，需要大量 GPU、网络设备、整机系统和软件栈。英伟达的优势在于性能、生态和交付能力组合在一起，而不只是单颗芯片参数。",
  },
  {
    keywords: ["游戏"],
    text: "游戏业务更像面向消费者和创作者的 GPU 生意，需求会受新品周期、玩家升级意愿和消费电子环境影响。AI 业务则更多由云厂商和企业资本开支驱动，订单金额和基础设施属性更强。",
  },
  {
    keywords: ["汽车"],
    text: "汽车业务的长期看点在于智能驾驶和车载计算平台。如果汽车从机械产品逐步变成软件定义的计算终端，英伟达可能参与更多车企的平台建设。但汽车产业落地周期通常较长。",
  },
  {
    keywords: ["专业可视化"],
    text: "专业可视化业务服务设计、仿真、工业数字化和工作站场景。它的价值不一定在短期规模，而在于把 GPU 和软件生态延伸到企业生产流程里，增强平台存在感。",
  },
];

function normalizeResearchQuery(query) {
  return query.trim().toLowerCase();
}

function isNvidiaQuery(query) {
  const normalizedQuery = normalizeResearchQuery(query);
  return ["nvidia", "nvda", "英伟达"].some((keyword) => normalizedQuery.includes(keyword));
}

function getResearchField(name) {
  return document.querySelector(`[data-research-field="${name}"]`);
}

function safeText(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmedValue = value.trim();
  return trimmedValue || fallback;
}

function findModule(payload, moduleId) {
  if (!Array.isArray(payload?.modules)) {
    return null;
  }

  return payload.modules.find((module) => module.id === moduleId) || null;
}

function setFieldText(name, value) {
  const element = getResearchField(name);

  if (!element) {
    return;
  }

  const nextText = safeText(value);

  if (nextText) {
    element.textContent = nextText;
  }
}

function createQuestionButton(label, question, className = "question-button") {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.textContent = safeText(label, "问 AI");

  const safeQuestion = safeText(question);
  if (safeQuestion) {
    button.dataset.question = safeQuestion;
  } else {
    button.disabled = true;
  }

  return button;
}

function createParagraph(text, className) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  if (className) {
    paragraph.className = className;
  }

  return paragraph;
}

function translateFreshnessStatus(status) {
  const labels = {
    fresh: "新鲜",
    acceptable: "可接受",
    needs_refresh: "需要刷新",
    stale: "已过期",
    unknown: "未知",
  };

  return labels[status] || "未知";
}

function translateReliability(level) {
  const labels = {
    high: "高可信",
    medium: "中可信",
    low: "低可信",
  };

  return labels[level] || "可信度未知";
}

function translateConfidence(level) {
  const labels = {
    high: "高置信度",
    medium: "中等置信度",
    low: "低置信度",
  };

  return labels[level] || "置信度未知";
}

function translateSourceType(type) {
  const labels = {
    company_filing: "公司披露",
    earnings_call: "财报电话会",
    company_website: "公司官网",
    regulatory: "监管文件",
    industry_report: "行业报告",
    news: "新闻",
    market_data: "市场数据",
    other: "其他",
  };

  return labels[type] || "其他";
}

function translateFreshnessNote(note) {
  if (!note) {
    return "当前内容需要结合最新官方披露、市场数据和新闻源继续刷新。";
  }

  if (note.includes("This is a structure example")) {
    return "这是结构样例。财务数字、分部结构、估值背景和近期事件在正式使用前必须从主要来源刷新。";
  }

  return note;
}

function translateSourceName(name) {
  const labels = {
    "Latest NVIDIA Form 10-K": "最新 NVIDIA Form 10-K",
    "Latest NVIDIA Form 10-Q": "最新 NVIDIA Form 10-Q",
  };

  return labels[name] || name;
}

function translateMissingSource(item) {
  const labels = {
    "Latest earnings call transcript": "最新财报电话会文字稿",
    "Latest segment revenue table": "最新分部收入表",
    "Recent 90-day news timeline": "最近 90 天新闻时间线",
    "Latest market data and valuation context": "最新市场数据和估值背景",
    "Cloud customer capex commentary": "云客户资本开支相关评论",
  };

  return labels[item] || item;
}

function getSourcesForModule(payload, moduleId, usedForAliases = []) {
  const sources = payload?.source_audit?.sources;

  if (!Array.isArray(sources)) {
    return [];
  }

  const module = findModule(payload, moduleId);
  const supportingSourceIds = new Set();

  if (Array.isArray(module?.findings)) {
    module.findings.forEach((finding) => {
      if (Array.isArray(finding.supporting_sources)) {
        finding.supporting_sources.forEach((sourceId) => supportingSourceIds.add(sourceId));
      }
    });
  }

  if (Array.isArray(module?.metrics)) {
    module.metrics.forEach((metric) => {
      if (metric.source_id) {
        supportingSourceIds.add(metric.source_id);
      }
    });
  }

  return sources.filter(
    (source) =>
      supportingSourceIds.has(source.id) ||
      (Array.isArray(source.used_for) &&
        [moduleId, ...usedForAliases].some((usedFor) => source.used_for.includes(usedFor))),
  );
}

function renderModuleAudit(containerName, module, sources) {
  const container = getResearchField(containerName);

  if (!container || !module) {
    return;
  }

  const confidence = module.confidence || {};
  const sourceText =
    sources.length > 0
      ? `关联来源：${sources.map((source) => translateSourceName(source.source_name)).join("、")}`
      : "关联来源：当前样例未提供可直接追溯来源，需要补齐。";

  container.replaceChildren(
    createParagraph(`${translateConfidence(confidence.level)}：${safeText(confidence.reason, "该模块需要结合最新来源继续核验。")}`),
    createParagraph(sourceText, "module-audit__source"),
  );
}

function renderActionButtons(containerName, actions, fallbackLabelPrefix) {
  const container = getResearchField(containerName);

  if (!container || !Array.isArray(actions) || actions.length === 0) {
    return;
  }

  container.replaceChildren(
    ...actions.map((action, index) =>
      createQuestionButton(
        action.label || `${fallbackLabelPrefix} ${index + 1}`,
        action.question,
        "learn-more",
      ),
    ),
  );
}

function renderEntity(payload) {
  const entity = payload?.entity || {};
  const summary = payload?.plain_summary || {};
  const displayName = safeText(entity.display_name || entity.name, "NVIDIA 英伟达");
  const exchangeTicker = [entity.exchange, entity.ticker].filter(Boolean).join(": ");
  const cardLogo = document.querySelector(".company-logo");
  const cardLogoImage = document.querySelector(".company-logo__svg");
  const cardLogoFallback = document.querySelector(".company-logo__fallback");
  const firstLetters = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  document.title = `Fin mind | ${displayName}`;
  setFieldText("entity-name", displayName);
  setFieldText("card-name", displayName);
  setFieldText("entity-ticker", exchangeTicker || entity.type || "研究对象");
  setFieldText("card-ticker", exchangeTicker || entity.country_or_region || "研究对象");
  setFieldText("entity-summary", summary.one_liner || summary.simple_explanation);
  setFieldText("card-tagline", summary.one_liner || "结构化研究对象");
  setFieldText("card-meta", entity.industry || entity.country_or_region || "当前版本：结构化 payload 渲染");
  setFieldText("entity-industry", entity.industry || entity.type || "研究对象");
  setFieldText("entity-takeaway", summary.user_takeaway || summary.why_it_matters);

  if (cardLogo && cardLogoImage && cardLogoFallback) {
    const isNvidiaEntity = ["nvidia", "nvda", "英伟达"].some((keyword) =>
      displayName.toLowerCase().includes(keyword),
    );

    cardLogo.classList.toggle("company-logo--with-image", isNvidiaEntity);
    cardLogo.classList.toggle("company-logo--with-fallback", !isNvidiaEntity);
    cardLogoImage.hidden = !isNvidiaEntity;
    cardLogoFallback.hidden = isNvidiaEntity;
    cardLogoFallback.textContent = firstLetters || "FM";
  }
}

function renderOverview(payload) {
  const module = findModule(payload, "company_snapshot");
  const summary = payload?.plain_summary || {};

  setFieldText("overview-title", module?.title);
  setFieldText("overview-summary", module?.summary || summary.simple_explanation);
  setFieldText("overview-explanation", module?.explanation || summary.why_it_matters);
  setFieldText("overview-takeaway", summary.user_takeaway || module?.findings?.[0]?.plain_language);
  renderModuleAudit("overview-audit", module, getSourcesForModule(payload, "company_snapshot"));
  renderActionButtons("overview-actions", module?.front_end?.follow_up_buttons, "深入理解");
}

function renderBusinessModel(payload) {
  const module = findModule(payload, "business_model");
  const cards = module?.front_end?.cards;
  const actions = module?.front_end?.follow_up_buttons || [];
  const container = getResearchField("business-list");

  setFieldText("business-title", module?.title);
  setFieldText("business-summary", module?.summary || module?.explanation);
  renderModuleAudit("business-audit", module, getSourcesForModule(payload, "business_model"));

  if (!container || !Array.isArray(cards) || cards.length === 0) {
    return;
  }

  container.replaceChildren(
    ...cards.map((card, index) => {
      const article = document.createElement("article");
      const textWrap = document.createElement("div");
      const title = document.createElement("h3");
      const body = document.createElement("p");
      const action = actions[index] || {};
      const cardTitle = safeText(card.title, `业务模块 ${index + 1}`);

      title.textContent = cardTitle;
      body.textContent = safeText(card.body, "该业务的详细数据需要后续接入来源后刷新。");
      textWrap.append(title, body);
      article.append(
        textWrap,
        createQuestionButton(action.label, action.question || `请用通俗语言解释${cardTitle}这部分业务`),
      );

      return article;
    }),
  );
}

function renderRiskList(payload) {
  const module = findModule(payload, "risks_and_disconfirming_evidence");
  const cards = module?.front_end?.cards;
  const container = getResearchField("risk-list");

  renderModuleAudit(
    "risk-audit",
    module,
    getSourcesForModule(payload, "risks_and_disconfirming_evidence", ["risk_factors"]),
  );

  if (!container || !Array.isArray(cards) || cards.length === 0) {
    renderActionButtons("risk-actions", module?.front_end?.follow_up_buttons, "风险追问");
    return;
  }

  container.replaceChildren(
    ...cards.map((card) => {
      const article = document.createElement("article");
      const severity = safeText(card.severity, "unknown");
      const horizon = safeText(card.time_horizon, "unknown");
      const label = document.createElement("span");
      const title = document.createElement("h3");
      const body = document.createElement("p");
      const meta = document.createElement("p");
      const metaStrong = document.createElement("strong");

      label.textContent = severity === "high" ? "高风险" : "风险";
      title.textContent = safeText(card.title, "待核验风险");
      body.textContent = safeText(card.body, "该风险需要结合最新数据和来源继续核验。");
      metaStrong.textContent = "时段与强度：";
      meta.append(metaStrong, `${severity} / ${horizon}`);
      article.append(label, title, body, meta);

      return article;
    }),
  );

  renderActionButtons("risk-actions", module?.front_end?.follow_up_buttons, "风险追问");
}

function renderFreshness(payload) {
  const freshness = payload?.meta?.data_freshness || {};
  const sourceAudit = payload?.source_audit || {};
  const grid = getResearchField("freshness-grid");
  const summary = getResearchField("freshness-summary");
  const status = safeText(freshness.status, "unknown");
  const asOf = safeText(freshness.as_of, "未知日期");
  const note = safeText(
    translateFreshnessNote(freshness.note),
    "当前内容需要结合最新官方披露、市场数据和新闻源继续刷新。",
  );

  if (summary) {
    summary.textContent = `数据状态：${translateFreshnessStatus(status)}；截至：${asOf}。${note}`;
  }

  if (!grid) {
    return;
  }

  const statusCard = document.createElement("article");
  const sourceCard = document.createElement("article");
  const missingCard = document.createElement("article");

  statusCard.append(
    createParagraph("整体状态"),
    Object.assign(document.createElement("strong"), { textContent: translateFreshnessStatus(status) }),
    createParagraph(`截至 ${asOf}，不要把当前页面当成实时数据。`),
  );
  sourceCard.append(
    createParagraph("已列来源"),
    Object.assign(document.createElement("strong"), { textContent: `${sourceAudit.sources?.length || 0} 个` }),
    createParagraph("优先展示官方披露和监管文件，后续再接入新闻与市场数据。"),
  );
  missingCard.append(
    createParagraph("刷新需求"),
    Object.assign(document.createElement("strong"), { textContent: sourceAudit.refresh_required ? "需要刷新" : "暂不需要" }),
    createParagraph("缺少资料会在下方列出，避免把样例内容误读成最新研究。"),
  );

  grid.replaceChildren(statusCard, sourceCard, missingCard);
}

function renderSourceAudit(payload) {
  const audit = payload?.source_audit || {};
  const sourceList = getResearchField("source-list");
  const missingList = getResearchField("missing-source-list");
  const sources = Array.isArray(audit.sources) ? audit.sources : [];
  const missingSources = Array.isArray(audit.missing_sources) ? audit.missing_sources : [];

  if (sourceList) {
    if (sources.length === 0) {
      sourceList.replaceChildren(createParagraph("当前 payload 尚未提供可追溯来源。", "source-empty"));
    } else {
      sourceList.replaceChildren(
        ...sources.map((source) => {
          const article = document.createElement("article");
          const title = document.createElement("h3");
          const meta = document.createElement("p");
          const usedFor = document.createElement("p");

          title.textContent = safeText(translateSourceName(source.source_name), "未命名来源");
          meta.textContent = `${translateSourceType(source.source_type)} · ${translateReliability(source.reliability)} · ${translateFreshnessStatus(source.freshness)} · 发布时间：${safeText(source.published_at, "待刷新")}`;
          usedFor.textContent = `用于模块：${Array.isArray(source.used_for) ? source.used_for.join("、") : "待标注"}`;
          article.append(title, meta, usedFor);

          if (source.url && source.url !== "needs_refresh") {
            const link = document.createElement("a");
            link.href = source.url;
            link.target = "_blank";
            link.rel = "noreferrer";
            link.textContent = "打开来源";
            article.appendChild(link);
          } else {
            article.appendChild(createParagraph("URL 需要刷新后补齐。", "source-empty"));
          }

          return article;
        }),
      );
    }
  }

  if (missingList) {
    missingList.replaceChildren(
      ...(missingSources.length > 0 ? missingSources : ["最新官方披露、新闻和市场数据仍需要刷新。"]).map((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = translateMissingSource(item);
        return listItem;
      }),
    );
  }
}

function renderResearchPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return;
  }

  renderEntity(payload);
  renderOverview(payload);
  renderBusinessModel(payload);
  renderRiskList(payload);
  renderFreshness(payload);
  renderSourceAudit(payload);
}

async function loadSampleResearchPayload() {
  try {
    const response = await fetch("/docs/nvidia-research-output-example.json");
    if (!response.ok) {
      return;
    }

    const payload = await response.json();
    renderResearchPayload(payload);
  } catch {
    // 保留静态 HTML 兜底。
  }
}

function setResearchStatus(text, tone = "info") {
  researchStatus.textContent = text;
  researchStatus.classList.toggle("is-warning", tone === "warning");
  researchStatus.classList.toggle("is-error", tone === "error");
}

function addMessage(text, role) {
  const message = document.createElement("article");
  message.className = `message message--${role}`;

  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.appendChild(paragraph);

  if (role === "ai") {
    const note = document.createElement("span");
    note.textContent = "基于 Zhipu GLM（默认 glm-4-flash）与公开信息生成，不保证完全准确或最新，不构成投资建议。";
    message.appendChild(note);
  }

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

function isBlockedQuestion(question) {
  return blockedPatterns.some((pattern) => question.includes(pattern));
}

function getAnswer(question) {
  if (isBlockedQuestion(question)) {
    return "本产品不提供任何买卖建议或交易策略设计，我们可以一起从业务、行业、风险等角度理解这家公司。";
  }

  const normalizedQuestion = question.toLowerCase();
  const matched = answers.find((answer) =>
    answer.keywords.some((keyword) => normalizedQuestion.includes(keyword.toLowerCase())),
  );

  if (matched) {
    return matched.text;
  }

  return "这个问题可以从页面里的业务结构、历史表现、未来驱动和风险清单四个角度拆开看。当前前端已预留 AI 接口位置，后续接入后可以基于更完整的档案和新闻摘要生成细化回答。";
}

async function requestAgentAnswer(question) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      currentEntity: "NVIDIA 英伟达",
    }),
  });

  if (!response.ok) {
    throw new Error("agent_request_failed");
  }

  const payload = await response.json();
  return payload.answer;
}

async function requestResearch(query) {
  const response = await fetch("/api/research", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
    }),
  });

  if (!response.ok) {
    throw new Error("research_request_failed");
  }

  return response.json();
}

function describeResearchResult(query, result) {
  const displayName = result.payload?.entity?.display_name || "当前示例";
  const isDemoFallback = result.source === "missing_api_key" && displayName === "NVIDIA 英伟达";

  if (isDemoFallback && !isNvidiaQuery(query)) {
    return {
      tone: "warning",
      text: `已收到“${query}”的研究请求。当前未配置模型 key，页面暂时展示 NVIDIA 英伟达演示兜底内容，不代表已经完成对“${query}”的研究。`,
    };
  }

  if (isDemoFallback) {
    return {
      tone: "warning",
      text: `已加载 ${displayName} 演示兜底内容。当前未配置模型 key，财务数据、新闻和近期事件仍需要接入可信数据源后刷新。`,
    };
  }

  if (result.source === "zhipu_timeout") {
    return {
      tone: "warning",
      text: `“${query}”的完整研究生成时间较长，本次请求已超时。API key 已生效，后续需要把完整研究改成异步任务或缩短研究 prompt。`,
    };
  }

  if (result.source && result.source !== "zhipu") {
    return {
      tone: "warning",
      text: `“${query}”的研究请求已发送，但模型返回异常：${result.source}。当前仍保留页面默认示例内容。`,
    };
  }

  return {
    tone: "info",
    text: `已生成“${query}”的研究结果：${displayName}。当前页面的数据驱动渲染会在后续步骤继续完善。`,
  };
}

function submitResearchSearch(query) {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    researchSearchInput.focus();
    return;
  }

  setResearchStatus(`正在研究“${trimmedQuery}”...`);

  requestResearch(trimmedQuery)
    .then((result) => {
      renderResearchPayload(result.payload);
      const status = describeResearchResult(trimmedQuery, result);
      setResearchStatus(status.text, status.tone);
    })
    .catch(() => {
      setResearchStatus(
        `“${trimmedQuery}”的研究请求暂时失败。请稍后重试，或先查看当前 NVIDIA 示例档案。`,
        "error",
      );
    });
}

function sendQuestion(question) {
  const trimmedQuestion = question.trim();

  if (!trimmedQuestion) {
    return;
  }

  addMessage(trimmedQuestion, "user");
  chatInput.value = "";

  requestAgentAnswer(trimmedQuestion)
    .then((answer) => {
      addMessage(answer || getAnswer(trimmedQuestion), "ai");
    })
    .catch(() => {
      window.setTimeout(() => {
        addMessage(getAnswer(trimmedQuestion), "ai");
      }, 180);
    });
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendQuestion(chatInput.value);
});

researchSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitResearchSearch(researchSearchInput.value);
});

searchExampleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    researchSearchInput.value = button.dataset.searchQuery;
    submitResearchSearch(button.dataset.searchQuery);
  });
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-question]");

  if (button) {
    sendQuestion(button.dataset.question);
  }
});

rangeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    rangeButtons.forEach((rangeButton) => rangeButton.classList.remove("is-active"));
    button.classList.add("is-active");
  });
});

window.finMindResearch = {
  renderResearchPayload,
  researchFields,
};

loadSampleResearchPayload();
