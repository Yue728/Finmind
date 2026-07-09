# AGENTS.md

## 写代码前必须阅读

重要提示：写任何代码前，必须阅读 `memory-bank/` 里的所有文件。

重要提示：写任何代码前，必须阅读 `memory-bank/architecture.md`。

重要提示：写任何代码前，必须阅读 `memory-bank/design-document.md`。

重要提示：每完成一个重大功能或里程碑后，必须更新 `memory-bank/progress.md`。

重要提示：每完成一个重大功能或架构变更后，必须更新 `memory-bank/architecture.md`。

## 产品安全规则

- Fin mind 是研究和学习助手，不是投资顾问。
- 不要添加买入、卖出、持有、加仓、减仓、做空、目标价、止损、止盈或短期预测功能。
- 如果数据过期或不足，必须清楚说明。
- API key 只能保存在后端。

## 开发流程

- 按照 `memory-bank/implementation-plan.md` 一次执行一个步骤。
- 在用户确认验证通过前，不要开始下一个实施步骤。
- 保持改动小而易审查。
- 行为变化时，添加或更新测试。
- 保留当前面向用户的安全提示。
