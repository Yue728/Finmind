# Fin mind 技术栈

## 1. 当前技术栈

Fin mind 当前使用刻意保持简单的 Web 技术栈：

- 前端：静态 HTML、CSS 和原生 JavaScript。
- 后端：Node.js，使用内置 `http` 模块。
- Agent 提供方：Zhipu chat completions API，通过环境变量配置。
- 检索：当前为基于本地文件的词法检索，未来升级为关键词 + 向量混合检索。
- 数据文件：`docs/` 下的 Markdown 和 JSON。

这套技术栈简单、易检查，适合当前原型阶段。此时最大的未知数是产品行为，而不是框架复杂度。

## 2. 近期推荐技术栈

接下来几个实施步骤继续保留当前技术栈：

- 继续使用静态 HTML/CSS/JS，同时加入第一版搜索驱动研究流程。
- 后端继续使用 Node 内置能力，直到路由、中间件或部署需求足以证明需要 Express 或其他框架。
- 继续把本地 Markdown/JSON 研究材料作为第一版语料库。
- 数据接入方向采用本地文件 + 搜索 + 金融 API；具体来源和时效性规则见 `memory-bank/data-source-policy.md`。
- 继续使用环境变量配置模型。
- 当行为开始模块化后，使用 Node 内置 `node:test` 增加测试。

## 3. 为什么这套技术栈合适

- 启动成本低：当前应用不需要安装依赖。
- 本地审查容易：开发者可以很快读完整个系统。
- 足够覆盖当前需求：静态前端加两个 API endpoint，可以支撑当前原型和第一版搜索流程。
- 安全边界清晰：API key 留在服务端。
- 未来兼容：如果产品扩展，结构化 JSON payload 之后可以接入 React/Next.js 或服务端渲染前端。

## 4. 什么时候升级

只有出现明确需求时再升级：

- 当路由数量、校验、中间件或部署要求增长时，再加入 Express 或 Fastify。
- 当公司页面完全动态化、组件复用变得痛苦时，再加入前端框架。
- 当产品需要保存研究会话、用户、笔记或外部数据缓存时，再加入数据库。
- 当本地词法检索不够用时，按关键词 + 向量混合检索方向加入向量数据库或搜索服务。
- 当外部数据接入变成定时、多步骤流程时，再加入后台任务系统。

## 5. 环境变量

- `PORT`：本地服务器端口，默认 `4173`。
- `ZHIPU_API_KEY`：可选 Zhipu API key。
- `ZHIPU_MODEL`：可选模型名，默认 `glm-4-flash`。
- `ZHIPU_BASE_URL`：可选的兼容 chat completions endpoint。

后端优先读取启动命令里的环境变量；如果没有，会读取项目根目录 `.env`。`.env` 已加入 `.gitignore`，不要提交真实 API key。

## 6. 本地运行命令

```bash
node backend/server.js
```

然后打开：

```text
http://127.0.0.1:4173
```

启用 Zhipu 时：

```bash
ZHIPU_API_KEY="你的-api-key" ZHIPU_MODEL="glm-4-flash" node backend/server.js
```

## 7. 测试策略

近期测试重点：

- 后端对交易建议类问题的安全护栏。
- 未配置 API key 时 `/api/chat` 的兜底行为。
- `/api/research` 的兜底 payload 结构。
- 静态文件服务和路径穿越保护。
- UI 变化后，通过浏览器做前端冒烟测试。

在应用拥有足够多 JavaScript 逻辑、值得引入自动化浏览器测试前，视觉布局先用手动浏览器检查。
