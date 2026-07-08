const messages = document.querySelector("#messages");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const questionButtons = document.querySelectorAll("[data-question]");
const rangeButtons = document.querySelectorAll(".range-tabs button");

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

function addMessage(text, role) {
  const message = document.createElement("article");
  message.className = `message message--${role}`;

  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.appendChild(paragraph);

  if (role === "ai") {
    const note = document.createElement("span");
    note.textContent = "回答基于公开信息，不保证完全准确或最新，不构成投资建议。";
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

questionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    sendQuestion(button.dataset.question);
  });
});

rangeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    rangeButtons.forEach((rangeButton) => rangeButton.classList.remove("is-active"));
    button.classList.add("is-active");
  });
});
