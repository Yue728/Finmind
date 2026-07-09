# GitHub 发布清单

这份清单用于把 Fin mind 整理成可以公开展示的 vibe coding 项目。

## 1. 公开前安全检查

- 确认 `.env` 存在于 `.gitignore`。
- 确认真实 API key 没有出现在任何可公开文件里。
- 确认 git 历史里没有提交过真实 API key。
- 确认 README 里只使用占位符，例如 `replace_with_your_zhipu_api_key`。
- 如果曾经误提交过密钥，先撤销或轮换密钥，再清理 git 历史。

建议命令：

```bash
git status --short
git grep -n "ZHIPU_API_KEY="
git log -p --all -- .env .env.example
```

## 2. 展示内容检查

- `README.md` 能说明产品是什么、怎么运行、为什么是 vibe coding 项目。
- `memory-bank/` 保留完整协作过程。
- `memory-bank/progress.md` 记录到当前步骤。
- `memory-bank/architecture.md` 能解释主要文件作用。
- 页面明确说明当前 NVIDIA 数据是结构样例，不能当成实时数据。
- AI 助手不会输出买卖建议、目标价、止损止盈或短期预测。

## 3. 本地验证

```bash
npm run check
npm test
npm start
```

然后打开：

```text
http://127.0.0.1:4173
```

需要确认：

- 首页能加载。
- NVIDIA 页面能看到业务、风险、来源审计和数据时效性。
- 聊天面板能追问。
- 交易建议类问题会被拒绝并引导回研究框架。

## 4. GitHub 仓库建议

建议仓库名：

```text
fin-mind
```

建议仓库描述：

```text
中文 AI 投资研究助手原型，用 vibe coding 方式构建，当前聚焦 NVIDIA 单公司研究页。
```

建议 Topics：

```text
ai, finance, research, nvidia, vibe-coding, nodejs, chinese
```

如果只是展示作品集，可以先用 public repo。如果还想继续快速迭代，也可以先 private，整理稳定后再公开。

## 5. 推送方式

如果使用 GitHub 网页：

1. 在 GitHub 创建空仓库 `fin-mind`。
2. 不要勾选自动生成 README，因为本项目已经有 README。
3. 复制 GitHub 提供的 remote URL。
4. 本地执行：

```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

如果使用 GitHub CLI：

```bash
gh repo create fin-mind --private --source=. --remote=origin --push
```

确认安全后再改成 public。

## 6. 在线 Demo 选择

当前项目有 Node 后端，优先考虑：

- Render。
- Railway。
- Fly.io。

部署时设置：

```text
Start command: npm start
Environment variables:
  ZHIPU_API_KEY
  ZHIPU_MODEL
  ZHIPU_BASE_URL
  PORT
```

GitHub Pages 暂不适合当前版本，因为它不能运行后端，也不能安全保存 API key。

## 7. 下一步展示增强

- 补一张首页截图放到 README。
- 补一段 30 到 60 秒的产品演示视频。
- 写一篇项目说明：如何用 vibe coding 从 PRD 推进到可运行原型。
- 接入真实 NVIDIA 官方披露和市场数据前，继续保留“结构样例，需要刷新”的提示。
