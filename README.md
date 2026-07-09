# Fin mind

Fin mind 是我在做个人投研时逐步研发的一款中文 AI 投资研究助手。当前版本先聚焦单个公司：NVIDIA 英伟达。

它的目标不是给买卖建议，而是把公司资料、财报信息、产业链线索和风险因素整理成更容易阅读和追问的研究工作台，帮助用户用白话理解一家公司的业务、产业链位置、财务线索、股价波动、近期事件和风险边界。

![Fin mind 首页预览](docs/images/fin-mind-home.jpg)

## 在线 Demo

Render 部署地址：

[https://finmind-dbg3.onrender.com](https://finmind-dbg3.onrender.com)

首次打开可能会因为 Render 免费实例冷启动而等待一小段时间。

## 迭代说明

### v0.1 第一版：NVIDIA 单公司研究页

当前公开版本是 Fin mind 的第一版，重点是验证产品方向和核心研究工作流：

- 以 NVIDIA 英伟达为默认研究对象，完成单公司研究页的基础体验。
- 建立公司概览、业务模式、风险清单、数据时效性、来源审计和 AI 追问助手等核心模块。
- 支持接入本地下载好的财报数据库，用于辅助资料检索和分析。
- 完成第一版金融合规边界：不提供买卖建议、目标价、止损止盈或短期涨跌预测。
- 已部署 Render 在线 Demo，并将项目过程文档整理到 GitHub。

后续每次重要更新都会继续记录在这个板块下，包括外部数据接入、更多公司覆盖、来源冲突处理、合规审计和研究体验优化。

## 当前状态

- 默认展示 NVIDIA 英伟达研究页。
- 已支持接入本地下载好的财报数据库，用于辅助公司资料检索和分析。
- 正在开发外部数据接入，包括官方披露、市场数据、新闻和其他可验证来源。
- 支持后端 AI 追问，可接入智谱 chat completions API。
- 无 API key 时会使用本地兜底回答，方便演示和开发。
- 已有后端安全护栏，拦截买卖建议、目标价、止损止盈和短期预测类问题。
- 页面已开始从结构化 payload 渲染公司概览、业务卡片、风险卡片、数据时效性和来源审计。
- 当前公开版本仍以结构样例和本地资料流程为主；外部实时数据接入完成前，页面会明确标记数据时效性。

## 为什么这是一个 vibe coding 项目

这个仓库不只展示最终代码，也保留了 AI 协作开发过程：

- `PRD.md`：产品需求文档。
- `memory-bank/design-document.md`：产品设计文档。
- `memory-bank/tech-stack.md`：技术栈选择。
- `memory-bank/implementation-plan.md`：分步实施计划。
- `memory-bank/progress.md`：实际完成进度。
- `memory-bank/architecture.md`：项目结构和架构说明。
- `memory-bank/data-source-policy.md`：数据来源、可信度和时效性规则。

这些文件是项目的一部分，用来让后续 AI developer 能接着上下文继续推进。

## 功能边界

Fin mind 可以：

- 解释公司做什么。
- 拆解业务和产业链位置。
- 用通俗语言解释金融术语。
- 帮用户理解风险、反证信号和数据时效性。
- 做研究框架和情景分析。

Fin mind 不会：

- 推荐买入、卖出、持有、加仓、减仓或做空。
- 输出目标价。
- 设计止损止盈。
- 预测短期涨跌。
- 提供个性化投资建议。

## 本地运行

需要 Node.js 20 或以上版本。

```bash
npm start
```

打开：

```text
http://127.0.0.1:4173
```

如果想启用模型回答，在项目根目录创建 `.env`：

```bash
ZHIPU_API_KEY=replace_with_your_zhipu_api_key
ZHIPU_MODEL=glm-4-flash
ZHIPU_BASE_URL=https://open.bigmodel.cn/api/paas/v4/chat/completions
PORT=4173
```

不要提交 `.env`。真实 API key 只能留在本地或部署平台的环境变量里。

## 测试

```bash
npm test
```

语法检查：

```bash
npm run check
```

当前测试覆盖：

- 交易建议类问题的后端安全护栏。
- 无 API key 时 `/api/chat` 的本地兜底。
- 无 API key 时 `/api/research` 的 NVIDIA 示例 payload。
- API 请求校验。
- 静态路由 404 行为。

## 项目结构

```text
backend/                 Node 后端和 agent 编排
docs/                    研究 SOP、schema 和 NVIDIA 示例 payload
memory-bank/             vibe coding 项目记忆
tests/                   Node 内置测试
index.html               主页面
styles.css               页面样式
script.js                前端交互和 payload 渲染
PRD.md                   产品需求文档
AGENTS.md / CLAUDE.md    AI developer 工作规则
```

## 部署建议

这个项目目前包含 Node 后端，因此更适合部署到 Render、Railway、Fly.io 这类可以运行后端服务的平台。

GitHub Pages 只适合纯静态版本，无法安全保存 API key，也不能运行 `/api/chat` 和 `/api/research`。

## 公开前注意事项

- 确认 `.env` 没有被提交。
- 确认 git 历史里没有真实 API key。
- 在部署平台里用环境变量配置 `ZHIPU_API_KEY`。
- 如果公开展示，请明确说明当前数据是结构样例，不是实时金融数据。

## License

当前还没有选择开源许可证。公开仓库后，除非另行添加许可证，默认保留全部权利。
