# 工作流程图 · 版本留存索引

> 从 **v2.2.3**（上一个流程变更版本）起维护：每个发版版本必有一份快照文件 `flow-v<版本>.md`，
> 已发布快照**只读不改**，新版本另建文件。
> 更早的历史（v1.0.0 ~ v2.2.2）不回填，如需追溯看 `skills/ui-prototype/CHANGELOG.md`。

## 一、索引（最新在上）

| 版本 | 日期 | 类型 | 一句话增量 | 快照 |
|---|---|---|---|---|
| [v2.2.8](flow-v2.2.8.md) | 2026-12-16 | 流程变更 | **新增「状态派生」**：基础原型确认后逐页派生六类状态（数据缺失/超长/加载失败/数量边界/校验受限/徽标反馈）→ 状态派生页（Step 7 / 单工序 A+） | [flow-v2.2.8.md](flow-v2.2.8.md) |
| [v2.2.7](flow-v2.2.7.md) | 2026-12-16 | 维护机制 | 流程本体无变化（沿用 v2.2.4 图）；接通自动预检：GitHub Actions `.github/workflows/check.yml` + 本地 pre-push hook | [flow-v2.2.7.md](flow-v2.2.7.md) |
| [v2.2.6](flow-v2.2.6.md) | 2026-12-15 | 维护机制 | 流程本体无变化（沿用 v2.2.4 图）；留存加固：skill 文本指纹锁 + HTML 版本断言 + CI 文件备妥（待启用） | [flow-v2.2.6.md](flow-v2.2.6.md) |
| [v2.2.5](flow-v2.2.5.md) | 2026-12-15 | 维护机制 | 流程本体无变化（沿用 v2.2.4 图）；建立流程图留存：docs/flow 快照 + check 断言 + README 流程图 + git tag | [flow-v2.2.5.md](flow-v2.2.5.md) |
| [v2.2.4](flow-v2.2.4.md) | 2026-12-15 | 流程细节对齐 | 新增 screenshots/ 落盘目录；单工序降级行补两道闸门；待确认要点三处标注 A/B/C；任务书交付口径对齐 §5.1；4.2 改名「核对结果处置分级」；B0 注明对应框架确认 | [flow-v2.2.4.md](flow-v2.2.4.md) |
| [v2.2.3](flow-v2.2.3.md) | 2026-12-15 | 基线 | 流程图留存起点：8 步编排 + 单工序双闸门（框架确认五问 + 结构×规范对照表）+ 待确认点 A/B/C + 冻结列组 + 命名归档 现状全图 | [flow-v2.2.3.md](flow-v2.2.3.md) |

## 二、快照文件怎么写

每份 `flow-v<版本>.md` 固定四段：

| 段 | 内容 |
|---|---|
| ⓪ 元信息 | 版本 / 日期 / 来源（git commit）/ 上一版 / 快照性质（基线、增量、或「流程无变化，沿用」）/ **skill 文本指纹**（sha256 前 12 位，`node bin/cli.mjs fingerprint` 可查；**最新版本必须有这行**） |
| ① 本版增量 | 三列表：**新增 / 变化 / 移除**，写到条目级；流程没变就一行「流程本体无变化，图沿用 flow-v<上一版>.md」 |
| ② 图 | 主干总图 + 每步细节（Mermaid；图上本版新增节点绿、变化节点黄、移除节点灰虚线） |
| ③ 细节表 | 每个图节点 → 权威文件 + 条款号（防图与 references 漂移） |

## 三、维护规则（发版必做，check 强制）

1. 改完 skill → 新建 `docs/flow/flow-v<新版本>.md`（元信息表填 `| skill 文本指纹（除 CHANGELOG） | <12位> |`，值跑 `node bin/cli.mjs fingerprint` 拿）；
2. 本文件索引表**顶部加一行**（版本、日期、类型、一句话增量、链接）；
3. `README.md` 的「工作流程图」节：更新 Mermaid 总图 + `当前流程图快照：v<版本>` 标注；`flow-current.html` 同步改「当前快照 v<版本>」；
4. 跑 `node bin/cli.mjs check`（会断言下列条，漏了直接失败）：
   - 索引表版本 ∈ CHANGELOG 版本列表；
   - 索引表最小版本（基线 v2.2.3）起，CHANGELOG **每个**版本都必须在索引表里有行、且有对应快照文件；
   - 索引表第一行 = CHANGELOG 顶部版本 = `README.md` 标注的版本；
   - `flow-current.html` 存在且含「当前快照 v<最新版本>」；
   - **文本指纹锁**：最新版本快照元信息表里的指纹 = 磁盘上 `skills/ui-prototype/`（除 CHANGELOG.md）的当前指纹；不等 → 说明改了 skill 没升版/没写新快照。
5. push 后 GitHub Actions（`.github/workflows/check.yml`）自动再跑一遍 check，红叉即在远端拦下。
6. 本地兜底：`.githooks/pre-push`（每台克隆一次 `git config core.hooksPath .githooks`，本仓库已配）—— `git push` 前自动跑 `check`，失败直接拦下；与 CI 可并存。

> 「细枝末节都算」所以不用再判断「这版算不算流程变更」：**每版都要有快照**，没变就写一行沿用。
> 指纹只算 skill 运行文本（不含 `CHANGELOG.md`）：本轮只改工具/文档而不动 skill 文本时，指纹不变、无需改旧快照。

## 四、可视化增强版

`flow-current.html`：当前快照的 HTML 全展开版（自包含、无外链、可打印），
用于 Mermaid 在 GitHub 上不好读的细枝末节；每版发版时同步重画。
