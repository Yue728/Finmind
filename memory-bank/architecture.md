# Fin mind 架构说明

## 概览

Fin mind 当前是一个轻依赖的本地 Web 应用：

- 静态前端文件当前渲染 NVIDIA 示例，用于服务更广泛的搜索优先研究产品。
- Node HTTP server 负责提供前端文件并暴露 API endpoint。
- 后端在已配置时可以调用 Zhipu；没有 API key 时使用本地兜底行为。
- 本地 Markdown 和 JSON 文件作为第一版研究语料库和 demo fallback。
- 数据接入方向采用本地文件、搜索和金融 API 组合，具体来源规则见 `memory-bank/data-source-policy.md`。

## 根目录文件

- `PRD.md`：产品需求文档。定义产品愿景、目标用户、范围、安全边界和待确认问题。
- `README.md`：面向 GitHub 公开展示的入口文档，说明产品定位、运行方式、测试、部署建议和 vibe coding 过程。
- `package.json`：项目元数据和 npm 脚本入口，提供 `start`、`test` 和 `check`。
- `requirements-data-sources.txt`：可选 Python 金融数据源依赖版本记录。当前用于 AkShare/Baostock provider 验证，不影响默认 Node 测试。
- `AGENTS.md`：给 Codex 和其他在本仓库工作的 coding agent 的指令。
- `CLAUDE.md`：给 Claude 风格 coding agent 的指令。
- `.env.example`：模型集成所需环境变量示例。
- `.gitignore`：避免本地系统文件、密钥和依赖目录进入 git。
- `assets/nvidia-logo.svg`：透明 NVIDIA 风格公司标识资产。当前页面为避免资源加载和缓存问题，在右侧研究看板中使用内联 SVG 版本；该文件保留作备用资产。
- `index.html`：主静态前端页面。当前提供搜索优先入口，并在关键展示区域提供 `data-research-field` 锚点，用于接收结构化研究 payload 渲染。
- `styles.css`：布局、卡片、图表、聊天面板、响应式行为和免责声明的视觉样式。
- `script.js`：前端行为，包括聊天提交、搜索提交、结构化研究 payload 渲染、数据新鲜度和来源审计渲染、本地兜底回答、问题拦截兜底和时间范围 tab UI。
- `tests/backend.test.js`：后端冒烟测试，覆盖安全护栏和无 API key 时的 API 兜底行为。

## 后端

- `backend/server.js`：创建 HTTP server，提供静态文件，暴露 `POST /api/chat` 和 `POST /api/research`，并处理 JSON 响应。
- `backend/server.js` 同时负责 API 请求体校验：无效 JSON 返回 `400 invalid_json`，缺少 `question` 返回 `400 missing_question`，缺少 `query` 返回 `400 missing_query`。
- `backend/config.js`：集中管理根目录、端口、Zhipu 模型、API key 和 base URL 配置。优先读取进程环境变量；没有进程环境变量时，会读取项目根目录 `.env`。测试可通过 `FIN_MIND_SKIP_DOTENV=1` 跳过 `.env`。
- `backend/agent.js`：编排聊天回答和研究生成。在模型调用前执行后端交易建议安全护栏。
- `backend/prompts.js`：定义投资安全规则，并构建聊天和研究 agent 的消息。
- `backend/retrieval.js`：从 docs 和示例 JSON 构建本地文本语料库，进行词法打分，并格式化检索上下文。
- `backend/safety.js`：后端权威安全护栏模块，集中维护交易建议类问题识别和拒答响应。
- `backend/dataSources/index.js`：统一数据源接口的第一版骨架。当前可识别 A 股查询，生成 AkShare/Baostock 候选 provider 计划，并在显式启用时通过 Python 桥接脚本拉取外部数据。
- `backend/zhipuClient.js`：调用兼容 Zhipu 的 chat completions endpoint。没有 API key、API 报错或请求超时时返回结构化失败，超时错误为 `zhipu_timeout`。
- `scripts/cn_data_provider.py`：A 股数据源 Python 桥接脚本。当前预留 AkShare 和 Baostock 调用，默认不运行；开启后需要本地 Python 环境安装 `requirements-data-sources.txt` 中的对应包。

## 测试

- `tests/backend.test.js`：使用 Node 内置 `node:test` 和 `assert`。当前测试不依赖外部 API，不配置 `ZHIPU_API_KEY` 即可运行，覆盖 API 成功兜底、请求校验和未知路由。
- 推荐命令：`node --test tests/backend.test.js`。

## 文档

- `docs/agent-runtime.md`：说明后端研究 agent 如何在产品中使用，以及如何本地运行。
- `docs/agent-research-sop.md`：公司、行业和投资主题分析的内部研究标准。
- `docs/research-output-schema.json`：前端可消费研究输出的目标结构。
- `docs/nvidia-research-output-example.json`：研究 payload 示例和本地 demo fallback payload。它不能被展示成无关用户查询的答案。
- `docs/data-source-adapters.md`：第一版数据源适配器设计，记录 AkShare/Baostock 的定位、边界、环境变量和后续待做。
- `docs/github-publish-checklist.md`：公开到 GitHub 前的安全检查、展示检查、推送步骤和部署建议。

## 项目记忆

- `memory-bank/design-document.md`：由 PRD 和当前实现推导出的产品设计文档。
- `memory-bank/tech-stack.md`：当前和推荐的技术栈。
- `memory-bank/implementation-plan.md`：给未来 AI 开发者的分步实施计划。
- `memory-bank/data-source-policy.md`：数据来源、可信度、时效性、数据库和检索策略。
- `memory-bank/progress.md`：已完成工作和当前项目状态的持续记录。
- `memory-bank/architecture.md`：本文档。解释每个项目文件的作用和主要架构决策。

## 请求流程

### 静态页面

1. 浏览器请求 `/`。
2. `backend/server.js` 提供 `index.html`。
3. 浏览器加载 `styles.css` 和 `script.js`。
4. `script.js` 读取 `docs/nvidia-research-output-example.json`，用样例 payload 渲染首屏公司信息、概览、业务卡片、风险卡片、数据新鲜度和来源审计。

### 聊天

1. 用户在聊天面板提交问题。
2. `script.js` 发送 `POST /api/chat`。
3. `backend/server.js` 解析 JSON 并调用 `answerChat`。
4. `backend/agent.js` 拦截交易建议类问题，或检索上下文。
5. `backend/prompts.js` 构建模型消息。
6. 如果已配置，`backend/zhipuClient.js` 调用 Zhipu。
7. 后端返回模型回答或兜底回答。
8. 前端展示回答和免责声明。

### 研究

1. 调用方发送 `POST /api/research`。
2. `backend/agent.js` 读取研究 SOP 和 schema。
3. 本地检索提供相关上下文。
4. `backend/dataSources/index.js` 为查询生成外部数据源计划；A 股查询会列出 AkShare 和 Baostock 候选源。
5. 默认不调用外部数据源。只有设置 `FIN_MIND_ENABLE_CN_DATA_SOURCES=1` 后，后端才会通过 `scripts/cn_data_provider.py` 拉取 AkShare/Baostock 数据并加入研究上下文。
6. 如果已配置，调用 Zhipu。
7. 如果不可用，则仅以 demo fallback 形式返回 NVIDIA 示例 payload。
8. 前端收到 `payload` 后，会尝试更新公司信息、概览、业务卡片、风险卡片、数据时效性和来源审计；缺失字段保留页面静态兜底内容。

## 关键架构约束

- API key 绝不能暴露在前端文件里。
- 后端安全护栏是权威层。
- 前端兜底安全能力只用于 API 不可用时的用户体验，不能替代后端安全层。
- 当前金融数据不能被视为新鲜数据，除非接入经过验证的数据源。
- AkShare 和 Baostock 当前定位为 A 股市场与基础数据补充源，不替代官方披露、监管文件或交易所公告。
- 外部数据源默认关闭；开启后 provider 返回内容必须保留来源、抓取时间和新鲜度说明。
- 当前真实验证中 Baostock 可返回 `600519.SH` 的基础资料和最近交易日历史行情；AkShare 在当前网络环境访问 Eastmoney 上游时失败，必须作为 provider 不可用状态处理，不能静默编造。
- 研究结果必须记录来源、可信度和时效性；来源默认按模块折叠展示。
- 资料不足时应提示缺少资料，并引导用户提供资料继续研究，不能编造事实。
- 当前静态页面应逐步演进为搜索优先的结构化 payload 渲染，支持公司、行业和主题。
- 第 6 步已完成第一批结构化渲染切片；后续模块应继续复用 `data-research-field` 或更明确的组件锚点，避免把展示内容写死在页面里。
- 当前阶段用户要求先收紧到 NVIDIA 单公司优化；第 7 步已完成 NVIDIA 页面的来源可见性和数据时效性提示，但尚未接入真实外部刷新。
