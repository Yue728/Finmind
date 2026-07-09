# Fin mind 进度记录

## 2026-07-08

### 建立 Memory Bank 前已完成

- 在 `index.html` 中构建了面向更广泛 Fin mind 研究产品的静态 NVIDIA 示例。
- 在 `styles.css` 中添加页面样式。
- 在 `script.js` 中添加前端聊天交互、预设问题、交易建议类关键词兜底拦截，以及 `/api/chat` 集成。
- 在 `backend/server.js` 中添加 Node 后端。
- 在 `backend/agent.js` 中添加后端聊天和研究编排。
- 在 `backend/retrieval.js` 中添加本地检索。
- 在 `backend/prompts.js` 中添加提示词构建和投资安全边界。
- 在 `backend/zhipuClient.js` 中添加可选 Zhipu chat completions 集成。
- 在 `backend/config.js` 中添加环境配置。
- 在 `docs/` 下添加内部研究 SOP、运行说明、输出 schema 和 NVIDIA 示例 payload。

### 项目记忆建立

- 创建 `PRD.md`。
- 创建 `memory-bank/design-document.md`。
- 创建 `memory-bank/tech-stack.md`。
- 创建 `memory-bank/implementation-plan.md`。
- 创建 `memory-bank/progress.md`。
- 创建 `memory-bank/architecture.md`。
- 创建 `AGENTS.md` 和 `CLAUDE.md`，为未来 agent 添加工作指令。
- 添加 `.gitignore`，排除本地文件和密钥文件。

### 当前状态

项目已有可工作的 NVIDIA 示例和后端基础，但还没有自动化测试，也还没有真正的搜索优先 UI。产品方向是面向科技题材下优质公司、行业、主题和产业链环节的多对象搜索研究，市场范围可覆盖美股、A 股和港股。

### 数据策略澄清

- 明确第一阶段采用本地文件 + 搜索 + 金融 API 的组合。
- 明确美股优先接 SEC EDGAR，公司官网和 Yahoo Finance 可作为补充。
- 明确新闻需要白名单和可信度，来源默认按模块折叠展示。
- 明确数据时效性：股价需要当天或最近交易日并保留 3 到 5 年历史，新闻 14 天，财报最近两个季度，年报最新财年，行业数据一年。
- 明确资料不足时给出提示并引导用户提供资料，可以做情景分析但不能给投资动作。

下一步实施应执行 `memory-bank/implementation-plan.md` 的第 2 步：在改变产品行为前添加后端冒烟测试。

### 第 2 步：后端冒烟测试

- 新增 `tests/backend.test.js`。
- 使用 Node 内置 `node:test` 和 `assert`，未引入额外依赖。
- 覆盖交易建议类问题的后端安全护栏。
- 覆盖未配置 `ZHIPU_API_KEY` 时 `/api/chat` 的本地兜底回答。
- 覆盖未配置 `ZHIPU_API_KEY` 时 `/api/research` 返回 NVIDIA 示例兜底 payload。
- 验证命令：`node --test tests/backend.test.js`。
- 当前环境默认 shell 未暴露 `node`，已使用 Codex 内置 Node 验证通过：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：3 个测试全部通过。

### 第 3 步：API 错误处理和请求校验

- 在 `backend/server.js` 中为 JSON 解析失败添加 `400 invalid_json`。
- 为 `/api/chat` 缺少 `question` 添加 `400 missing_question`。
- 为 `/api/research` 缺少 `query` 添加 `400 missing_query`。
- 保持成功响应结构不变，前端现有调用仍兼容。
- 保持未知静态路由的 `404 Not found` 行为。
- 在 `tests/backend.test.js` 中新增无效 JSON、缺少 question、缺少 query 和未知路由测试。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：7 个测试全部通过。
- 页面加载检查：临时启动 server 请求 `/`，返回 `200` 且包含 HTML。

### 第 4 步：集中安全护栏逻辑

- 新增 `backend/safety.js`，集中维护交易建议类问题识别和拒答响应。
- `backend/agent.js` 改为调用 `backend/safety.js`，后端继续作为权威安全层。
- `script.js` 保留前端关键词兜底，但添加注释说明它只用于 API 不可用时的用户体验。
- 在 `tests/backend.test.js` 中新增代表性交易建议问题识别测试。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：8 个测试全部通过。
- UI 行为模拟：通过 `/api/chat` 测试 3 个交易建议类问题，均返回 `safety_guardrail`；测试 1 个正常研究问题，仍返回可用回答。

### 配置修正：读取 `.env`

- 发现当前 shell 环境没有 `ZHIPU_API_KEY`，项目根目录也没有 `.env`，所以页面会显示未配置模型 key。
- 更新 `backend/config.js`，支持从项目根目录 `.env` 读取 `ZHIPU_API_KEY`、`ZHIPU_MODEL`、`ZHIPU_BASE_URL` 和 `PORT`。
- 保持启动命令中的环境变量优先级高于 `.env`。
- 已将用户提供的 API key 写入本地 `.env`，该文件被 `.gitignore` 排除，不会提交。
- `/api/chat` 已验证返回 `source: "zhipu"`，确认后端正在使用模型 API。
- `/api/research` 当前 prompt 较重，完整研究生成可能超过 45 秒；为 `backend/zhipuClient.js` 增加超时保护，避免前端无限停留在加载状态。
- 自动测试通过 `FIN_MIND_SKIP_DOTENV=1` 跳过 `.env`，确保无 key 兜底测试不受本地密钥影响。

### 第 5 步：搜索优先入口

- 在首页 hero 区新增搜索框和示例搜索按钮，支持用户输入公司、行业或主题。
- 前端搜索请求已接入 `POST /api/research`。
- 搜索状态会区分已配置模型、未配置模型、模型异常和完整研究超时。
- 当缺少模型 key 且用户搜索非 NVIDIA 对象时，页面会明确提示当前仍只是 NVIDIA 演示兜底内容，避免把示例误当成真实研究结果。
- 已验证 `/api/chat` 在本地 `.env` 配置后返回 `source: "zhipu"`。
- 已发现完整 `/api/research` prompt 较重，后续需要改为异步任务、分模块生成或缩短 prompt。

### 第 6 步：结构化 payload 驱动首批模块

- 在 `index.html` 中为公司卡片、公司 hero、公司概览、业务列表和风险列表添加 `data-research-field` 渲染锚点。
- 在 `script.js` 中新增结构化研究 payload 渲染函数。
- 页面加载时会读取 `docs/nvidia-research-output-example.json`，并用样例 payload 渲染公司信息、公司概览、业务卡片和风险卡片。
- 搜索接口返回 `payload` 时，前端会尝试用该 payload 更新页面；字段缺失时保留原静态 HTML 作为兜底。
- 将问题按钮改成事件委托，支持动态生成的“问 AI”和“深入理解”按钮。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js`。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：JS 语法检查通过，8 个后端测试全部通过。
- 浏览器验证：刷新 `http://127.0.0.1:4174/` 后，页面显示 `NVIDIA 英伟达`，业务列表由 payload 渲染为 3 张卡片，风险列表由 payload 渲染为 4 张卡片，动态追问按钮正常生成。

### 第 7 步：NVIDIA 单公司页的数据时效性与来源可见性

- 根据当前产品优先级，暂时不扩展其他行业或公司，先优化 NVIDIA 单公司研究页。
- 在 `index.html` 中新增“数据时效性与来源”模块。
- 在概览、业务和风险模块下新增轻量模块审计提示，展示置信度原因和关联来源。
- 在 `script.js` 中新增数据新鲜度、来源审计、来源类型、可信度、缺失资料的中文渲染逻辑。
- 前端现在会读取 `payload.meta.data_freshness` 和 `payload.source_audit`，显示整体数据状态、截至日期、来源列表、来源可信度和待补资料。
- 当前不会联网刷新数据；页面明确标记 NVIDIA 示例需要刷新，避免把结构样例误读成实时研究。
- 在 `styles.css` 中新增来源审计和新鲜度卡片样式，并为移动端改成单列布局。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js`。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：JS 语法检查通过，8 个后端测试全部通过。
- 浏览器验证：刷新 `http://127.0.0.1:4174/` 后，来源审计模块显示 3 张新鲜度卡片、2 个来源、5 个待补资料项；页面无控制台错误或警告。

### GitHub 展示准备

- 新增 `README.md`，面向公开展示说明产品定位、vibe coding 过程、本地运行、测试、部署建议和安全边界。
- 新增 `package.json`，提供 `npm start`、`npm test` 和 `npm run check` 脚本，方便其他人复现。
- 新增 `docs/github-publish-checklist.md`，记录公开前安全检查、展示检查、推送方式和在线 Demo 选择。
- 验证 `package.json` 可以被 Node 正常读取。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js`。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：JS 语法检查通过，8 个后端测试全部通过。
- 安全检查：`.env` 仍被 git 忽略；可公开文件和 git 历史中未发现用户提供的真实 API key。
- 当前 GitHub 插件未在可安装列表中出现，后续可通过 GitHub 网页或 GitHub CLI 创建远端仓库并推送。

### 第 8 步小切片：AkShare / Baostock 数据源接入骨架

- 根据用户提出的“考虑接入数据源 AkShare 和 Baostock”，先实现统一数据源接口的最小后端切片。
- 新增 `backend/dataSources/index.js`，支持识别 A 股代码，生成 AkShare 和 Baostock 候选 provider 计划。
- 新增 `scripts/cn_data_provider.py`，作为 Node 后端到 Python 金融数据包的桥接脚本。
- 新增 `docs/data-source-adapters.md`，记录 AkShare/Baostock 的定位、使用边界、环境变量和后续待做。
- 更新 `backend/agent.js`，让 `/api/research` 返回 `data_sources` 诊断信息，并在未来开启外部源时把 provider 结果加入研究上下文。
- 更新 `.env.example`，新增 `FIN_MIND_ENABLE_CN_DATA_SOURCES` 和 `FIN_MIND_PYTHON`。
- 默认不安装依赖、不调用网络、不拉取真实行情，避免测试和 demo 依赖外部状态。
- 产品边界保持不变：AkShare/Baostock 只作为 A 股市场数据和基础资料补充，不能替代官方公告、监管文件或交易所披露。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：10 个后端测试全部通过。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js`。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check backend/dataSources/index.js`。
- 验证命令：`python3 -m py_compile scripts/cn_data_provider.py`。
- 验证结果：JS 和 Python 语法检查均通过。

下一步应由用户确认是否开启真实 AkShare/Baostock 本地依赖安装与联网验证；确认前不要继续扩大第 8 步范围。

### 第 8 步小切片：真实 AkShare / Baostock 依赖与 provider 验证

- 用户确认继续下一步后，在项目内创建 `.venv` 并安装可选数据源依赖。
- 新增 `requirements-data-sources.txt`，记录当前验证版本：`akshare==1.18.64`、`baostock==0.9.2`。
- 更新 `.gitignore`，显式忽略 `.venv/`。
- 加固 `backend/dataSources/index.js` 的 provider 输出解析，允许第三方库在 stdout/stderr 中混入登录日志。
- 将 provider 默认超时从 15 秒放宽到 30 秒，避免 Baostock 在完整研究编排中偶发超时。
- `scripts/cn_data_provider.py` 尝试把 Baostock 登录/登出日志导向 stderr；Node 层仍以最后一行 JSON 为准做容错。
- 真实联网验证 `600519.SH`：
  - Baostock 成功返回 `sh.600519` 的基础资料，名称为“贵州茅台”，并返回最近交易日历史行情。
  - AkShare 安装成功，但访问 Eastmoney 上游时出现 SSL/连接异常；系统会把它记录为 provider 失败，而不是编造数据。
- 完整 `runResearch({ query: "研究一下 600519.SH" })` 验证：
  - 无 `ZHIPU_API_KEY` 时仍返回 NVIDIA demo fallback，保持现有兜底行为。
  - `used_context` 第一项已包含 `baostock_snapshot`，证明启用数据源时 Baostock 真实结果进入研究上下文。
  - `data_sources.diagnostics` 同时记录 AkShare 失败和 Baostock 成功。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js`。
- 验证结果：11 个后端测试全部通过。
- 验证命令：`/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check backend/dataSources/index.js`。
- 验证命令：`.venv/bin/python -m py_compile scripts/cn_data_provider.py`。
- 验证结果：JS 和 Python 语法检查均通过。

下一步建议：不要继续扩大免费聚合源范围，优先为 A 股补官方公告/交易所披露 provider，或为美股接 SEC EDGAR，确保高可信来源优先级落地。

## 2026-07-09

### 前端界面优化：研究工作台视觉整理

- 根据用户“优化前端界面”的要求，在不推进新数据源能力、不改变后端研究逻辑的前提下，完成一轮 UI 优化。
- 将页面品牌从 `AI Invest Insight` 调整为 `Fin mind`，标题和动态 document title 同步更新。
- 优化顶部栏，新增轻量页面导航：档案、来源、追问。
- 重做首屏信息层级：
  - 将 hero 主文案改为“研究 NVIDIA，不急着下结论”。
  - 新增当前研究状态 meta 行，强调默认示例、结构化档案和来源需刷新。
  - 新增“检查来源时效”入口，强化证据意识。
  - 将右侧视觉从单一公司卡片升级为研究看板，展示业务理解、风险框架和证据状态。
- 统一 `styles.css` 设计 token、边框、圆角、按钮、卡片、审计提示和聊天面板样式，让页面更像研究工作台而不是营销页或交易终端。
- 优化桌面和移动端响应式行为：
  - 桌面端保留双栏研究内容 + 右侧 AI 助手。
  - 中小屏取消粘性研究导航和粘性聊天栏，避免遮挡与布局挤压。
  - 移动端搜索、聊天表单、模块卡片改为单列布局。
- 产品安全边界保持不变：页面继续保留“不构成投资建议”提示，未新增买卖建议、目标价、止损止盈或短期预测功能。

验证：

- `node --check script.js` 通过。
- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js` 通过，11 个测试全部成功。
- 本地服务验证：
  - 4174 端口已被占用，因此使用 `PORT=4180` 启动验证服务。
  - 首次沙箱内监听端口遇到 `EPERM`，经授权后成功启动。
  - 沙箱内访问本地端口受限，授权后 `curl http://127.0.0.1:4180/` 返回 `200 OK`，并确认 HTML 包含 `Fin mind`、`研究 NVIDIA，不急着下结论`、`research-board`、`检查来源时效` 和 `assistant` 等新界面结构。
  - `/api/chat` 返回 `source: "zhipu"` 且有回答内容。
  - `/api/research` 返回 `source: "zhipu_timeout"`，仍带有 `NVIDIA 英伟达` payload 和 data freshness；这符合此前已知的完整研究 prompt 较重问题，不是本次 UI 改动引入。
- 浏览器自动化说明：
  - Browser 插件控制接口本轮不可用。
  - Playwright 包可用，但内置 Chromium 未安装；尝试使用系统 Chrome headless 时被当前环境中止。
  - 使用桌面 Chrome 工具时，输入 localhost URL 被系统/输入工具改写，未能稳定打开本地页面；因此本轮以本地 HTTP、API 和测试验证为准。

### 前端界面微调：logo、助手标注和液态玻璃效果

- 根据用户反馈继续优化右侧界面和 AI 助手区域。
- 新增 `assets/nvidia-logo.svg`，用透明 NVIDIA 风格公司标识替代原来的 `N英` / 字母占位符。
- 调整 `script.js` 的公司 logo 渲染逻辑：
  - NVIDIA / NVDA / 英伟达 payload 保留透明 logo。
  - 其他研究对象仍可回退为两字母占位。
- 将“问问 AI 助手”改名为“灵犀研究员”，让助手称呼更轻、更有陪伴感。
- 将助手说明升级为醒目标注：
  - 明确“仅供学习研究，不提供买卖建议”。
  - 标明回答基于公开资料、本地检索上下文与 Zhipu GLM（默认 `glm-4-flash`）。
  - 每条 AI 回答下方的小注也同步标明模型来源与非投资建议边界。
- 将聊天发送按钮改为蓝绿渐变，并添加轻量箭头图形和 hover/active 状态。
- 为右侧研究看板、公司卡片、助手面板、消息气泡和输入区加入克制的液态玻璃效果；保持内容可读性优先，不引入营销式装饰。

验证：

- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js` 通过。
- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js` 通过，11 个测试全部成功。

### 前端界面修正：内联 logo、蛋糕层级和全局玻璃

- 根据用户反馈继续修正视觉问题。
- 将右侧公司 logo 从外链 `<img>` 改为内联 SVG，避免静态资源路径、缓存或 MIME 导致 logo 不显示；其他研究对象仍保留文字 fallback。
- 重做“五层蛋糕”模块：
  - 不再使用五个完全一样的矩形。
  - 改为由窄到宽的阶梯式色块。
  - 用绿色到蓝色渐变高亮 `算力芯片层 · NVIDIA`，明确当前公司所处位置。
  - 移动端自动改为全宽纵向层级，避免文字挤压。
- 扩大全局液态玻璃效果：
  - 顶栏、搜索输入、入口卡片、公司 hero、研究导航、章节卡片和右侧聊天面板都使用半透明背景、模糊和高光边框。
  - 图表容器、业务卡、指标卡、术语卡、风险卡、来源卡和新闻卡也统一为玻璃表面。
  - 保持文字对比度和“不构成投资建议”提示可读性优先。

验证：

- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js` 通过。
- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js` 通过，11 个测试全部成功。

### 前端界面修正：FinSmart 与公司 logo 显示

- 根据用户截图反馈，将右侧聊天助手标题从“灵犀研究员”调整为 `FinSmart`。
- 修正公司 logo 未显示的问题：
  - 为初始 NVIDIA 公司标识添加 `company-logo--with-image` 状态。
  - 改用 CSS 状态类控制 SVG logo 与文字 fallback 的显示，避免 `.company-logo__fallback { display: inline-flex; }` 覆盖 `[hidden]` 导致 `N英` fallback 仍然露出。
  - 更新 `assets/nvidia-logo.svg` 为更宽的透明矢量 NVIDIA 标识，保持深色公司卡片背景一致。

验证：

- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check script.js` 通过。
- `/Users/yue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/backend.test.js` 通过，11 个测试全部成功。
