# AI 日报

一个面向中文开发者与 AI 从业者的每日资讯站。每天从 GitHub 和官方资讯源采集 AI 热点、Agent 技术、开源项目与工具更新，通过确定性规则完成分类、评分、去重和发布前校验。

## 内容原则

- 不调用大模型，不生成或改写摘要。
- 保留原始标题、简介和来源链接。
- 用中文分类与可解释信号说明上榜原因。
- 自动检查重复、字段完整性、来源、日期和最低内容数量。

## 数据源

GitHub 搜索覆盖 `ai-agent`、`llm-agent`、`generative-ai`、`model-context-protocol` 与 `rag`。同时关注 OpenAI Agents、LangGraph、AutoGen、CrewAI、LlamaIndex、MCP Servers、browser-use 与 OpenHands 等项目。

官方来源包括 OpenAI News、Google DeepMind Blog 与 Hugging Face Blog。

## 本地运行

```powershell
npm ci
npm run dev
```

打开开发服务器显示的本地地址。

## 每日生成

```powershell
node scripts/collect-news.mjs
npm test
```

GitHub Actions 每天北京时间 08:00 自动运行。校验失败时不会覆盖上一期日报。

## 远程数据

部署后可设置 `AI_DAILY_DATA_BASE_URL`，指向公开仓库的 raw 内容根地址。未设置时，网站使用构建时随附的已验证日报数据。

## GitHub Pages 镜像

仓库通过 GitHub Actions 自动生成纯静态镜像，地址为：https://wangchong201-source.github.io/ai-daily/ 。每次日报任务成功后会自动重新发布。
