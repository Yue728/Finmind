# Fin mind Agent 运行说明

本文件说明后端研究 agent 在产品里怎么使用。

## 1. 核心原则

智谱 API 只能在后端调用，不能放到浏览器前端。

原因：

- 前端代码对用户可见，API Key 会泄露。
- 研究和追问都需要统一安全边界，避免输出买卖建议。
- 后端可以先做检索召回，再把召回内容交给模型，减少瞎编。

## 2. 两类请求

### 2.1 完整研究

当用户输入“研究一下英伟达”“帮我看看 AI 芯片行业”时，调用：

```http
POST /api/research
Content-Type: application/json

{
  "query": "研究一下英伟达"
}
```

后端流程：

```text
用户输入
  ↓
识别研究对象
  ↓
检索召回资料
  ↓
按 SOP 分模块分析
  ↓
生成前端可消费 payload
```

### 2.2 页面追问

当用户点击深入按钮或在对话框继续问，比如“数据中心业务为什么重要？”时，调用：

```http
POST /api/chat
Content-Type: application/json

{
  "question": "数据中心业务为什么重要？",
  "currentEntity": "NVIDIA 英伟达"
}
```

后端流程：

```text
用户追问
  ↓
从当前研究档案和本地知识库检索相关片段
  ↓
把召回内容放进提示词
  ↓
智谱生成白话回答
  ↓
如果资料不足，明确说资料不足
```

## 3. 本地启动

不要把真实 API Key 写进代码或前端。

推荐启动方式：

```bash
ZHIPU_API_KEY="你的智谱 API Key" \
ZHIPU_MODEL="glm-4-flash" \
node backend/server.js
```

也可以在项目根目录创建 `.env` 文件：

```bash
ZHIPU_API_KEY="你的智谱 API Key"
ZHIPU_MODEL="glm-4-flash"
ZHIPU_BASE_URL="https://open.bigmodel.cn/api/paas/v4/chat/completions"
PORT=4173
```

`.env` 已加入 `.gitignore`，不要提交真实 API Key。

然后访问：

```text
http://127.0.0.1:4173
```

如果不配置 `ZHIPU_API_KEY`，后端会返回本地兜底回答，方便开发调试。

## 4. 当前实现

当前后端包含：

- `backend/server.js`：HTTP server，提供静态页面和 API。
- `backend/agent.js`：研究和追问编排。
- `backend/retrieval.js`：本地检索召回。
- `backend/prompts.js`：Research Agent 和 Chat Agent 提示词。
- `backend/zhipuClient.js`：智谱兼容 chat completions 调用。
- `docs/agent-research-sop.md`：研究 SOP。
- `docs/research-output-schema.json`：前端 payload schema。

## 5. 防止瞎编的机制

1. 先检索，再回答。
2. 提示词要求只基于召回内容回答。
3. 资料不足时必须说不足。
4. 禁止买卖建议、目标价、止损止盈和短期预测。
5. 每个完整研究结果保留 `source_audit`。

## 6. 后续升级方向

当前检索召回先用本地档案和 SOP。下一步可以接入：

- SEC filings / 公司公告。
- 财报电话会 transcript。
- 新闻搜索。
- 市场价格和估值数据。
- 行业报告和竞争对手资料。

接入外部资料后，仍然保持同一个输出 schema，前端不需要改结构。
