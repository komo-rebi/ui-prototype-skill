# 流程图快照 · v2.2.5（流程无变化 · 维护机制）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.5 |
| 日期 | 2026-12-15 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.4.md](flow-v2.2.4.md) |
| 流程本体 | **无变化** —— 8 步编排 / 单工序双闸门 / 工序地图全部沿用 v2.2.4，图见 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（经 v2.2.4 增量修改后同） |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| — | **无变化**：本版不改任何 skill 运行流程、闸门、产物 |

### 工程 / 维护流程

| 类型 | 内容 |
|---|---|
| ✅ 新增 | **流程图留存机制**：`docs/flow/` —— 索引 `README.md` + 每版快照 `flow-v<版本>.md`（起点 v2.2.3；结构：元信息 / ①本版增量 新增·变化·移除 / ②图 / ③细节表） |
| ✅ 新增 | `README.md` 加「工作流程图」节：当前 Mermaid 总图 + `当前流程图快照：v<版本>` 标注 + 指向 `docs/flow/` 与 HTML 增强版 `docs/flow/flow-current.html` |
| ✅ 新增 | HTML 版流程图 `docs/flow/flow-current.html`（自包含、无外链、可打印；细枝末节全展开） |
| ✅ 新增 | `check` 断言：索引版本 ∈ CHANGELOG；起点（v2.2.3）起 CHANGELOG 每版必有索引行与快照文件；索引第一行 = CHANGELOG 顶部 = README 标注版本 |
| 🔶 变化 | 发版流程加一步：改完 → 写本版快照 + 索引行 → mirror → check → push |
| ✅ 新增 | git tag 从 v2.2.3 起：`v2.2.3` / `v2.2.4` / `v2.2.5` |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | 无 |

## ② 图

**流程本体无变化** → 图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 的 8 处细节修改（新增 3 · 变化 5），见 [flow-v2.2.4.md](flow-v2.2.4.md) §2）。
本版新增的是**维护者流程**，不是 skill 运行流程：

```mermaid
flowchart LR
  M1["改 skills/ui-prototype/"] --> M2["写本版流程图快照<br/>docs/flow/flow-v新版本.md"]
  M2 --> M3["docs/flow/README.md 索引顶部加一行<br/>更新 README.md 流程图 + 版本标注"]
  M3 --> M4["node bin/cli.mjs mirror"]
  M4 --> M5["node bin/cli.mjs check<br/>（含流程图断言）"]
  M5 --> M6["commit + git tag v新版本 + push"]
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 流程图留存索引与规则 | `docs/flow/README.md` | §一 索引 / §三 维护规则 |
| README 工作流程图 | `README.md` | 「工作流程图」节 |
| 发版流程加「写快照」一步 | `skills/ui-prototype/CHANGELOG.md` | 头部「发版流程」行 |
| check 流程图断言 | `bin/cli.mjs` | check 段末（流程图留存断言） |
| HTML 增强版图 | `docs/flow/flow-current.html` | 全文 |
