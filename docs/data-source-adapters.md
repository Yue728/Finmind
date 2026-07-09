# Fin mind 数据源适配器设计

## 当前小切片

第 8 步先落地统一数据源接口和 A 股数据源候选。默认不调用外部依赖；只有显式开启环境变量时才联网拉取。

- `backend/dataSources/index.js`：识别查询市场，生成数据源计划，并在启用时调用 provider。
- `scripts/cn_data_provider.py`：Python 桥接脚本，负责调用 AkShare 或 Baostock。
- 默认 `FIN_MIND_ENABLE_CN_DATA_SOURCES` 未开启，因此测试和本地 demo 不依赖网络、Python 包或外部 API。
- 已用 `600519.SH` 做过真实 provider 验证：Baostock 可以返回基础资料和最近交易日历史行情；AkShare 在当前网络环境访问 Eastmoney 上游时出现 SSL/连接异常，需要后续换网络或改 provider 接口继续排查。

## AkShare

定位：A 股行情、公司资料和补充市场数据候选源。

使用边界：

- 可以作为行情、历史价格、财务字段和市场资料的低成本补充。
- 必须记录 `provider`、抓取时间、接口说明和刷新状态。
- 不能替代官方公告、交易所披露和公司定期报告。

## Baostock

定位：A 股历史行情、证券基础资料和较稳定字段候选源。

使用边界：

- 适合补充历史行情和基础资料。
- 需要登录 session，provider 脚本调用结束后必须退出。
- 仍需要官方公告或监管披露交叉验证关键事实。

## 环境变量

```bash
FIN_MIND_ENABLE_CN_DATA_SOURCES=1
FIN_MIND_PYTHON=python3
```

开启后还需要在本地 Python 环境安装对应包：

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-data-sources.txt
```

当前验证版本记录在 `requirements-data-sources.txt`。

## 后续待做

- 为美股接入 SEC EDGAR 作为官方披露优先来源。
- 为 A 股补充交易所公告和巨潮资讯等官方/监管披露来源。
- 把 provider 返回结果写入缓存层，并记录原始来源文档和抽取证据片段。
- 将关键词检索升级为关键词 + 向量混合检索。
- 在前端搜索状态中展示外部数据源启用、不可用、空结果和过期状态。
