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
