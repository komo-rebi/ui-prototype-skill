# 流程图快照 · v2.2.6（流程无变化 · 留存机制加固）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.6 |
| 日期 | 2026-12-15 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.5.md](flow-v2.2.5.md) |
| skill 文本指纹（除 CHANGELOG） | 37b761369b72 |
| 流程本体 | **无变化** —— 8 步编排 / 单工序双闸门 / 工序地图 全部沿用 v2.2.3 主干图（经 v2.2.4 8 处细节对齐） |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| — | **无变化**：skills/ui-prototype 文本未改（指纹与 v2.2.4/v2.2.5 相同：37b761369b72） |

### 工程 / 维护流程

| 类型 | 内容 |
|---|---|
| ✅ 新增 | **文本指纹锁**（check）：`sha256(skills/ui-prototype 除 CHANGELOG.md 外全部文件排序拼接)` 前 12 位。最新快照元信息表必须写 `skill 文本指纹` 行；磁盘指纹 ≠ 记录 → check 失败并提示走发版流程 |
| ✅ 新增 | `node bin/cli.mjs fingerprint`：打印当前 skill 文本指纹（写新快照元信息表时填这个值） |
| ✅ 新增 | **HTML 版本断言**（check）：`docs/flow/flow-current.html` 必须含 `当前快照 v<最新版本>`（该字样是手写的，之前漏改不拦） |
| ✅ 新增 | **GitHub Actions（待启用）**：workflow 文件备在 `docs/ci/check.yml`，push main / PR 自动跑 `node bin/cli.mjs check`（补「没人手动跑 check」的缺口）。待 `gh auth refresh -s workflow` 后移到 `.github/workflows/check.yml` 启用 |
| 🔶 变化 | `docs/flow/README.md` §二 元信息必填项加「skill 文本指纹」；§三 维护规则补 3 条（指纹锁 / HTML 标注 / CI） |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | 无 |

## ② 图

**流程本体无变化** → 图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 改动）。
本版加固的是**留存机制**（维护者流程），在 v2.2.5 维护流程上加了三个闸门：

```mermaid
flowchart LR
  M1["改 skills/ui-prototype/"] --> G0{"check 指纹锁<br/>磁盘指纹 = 最新快照记录？"}
  G0 -- "不等（改了没升版/没写快照）" --> X0["❌ check 失败<br/>提示：升版 + 新建 flow-v新版本.md<br/>元信息表填当前指纹"]
  G0 -- "相等" --> M2["写本版快照<br/>元信息表：skill 文本指纹 = node bin/cli.mjs fingerprint"]
  M2 --> G1{"check 索引 / 快照 / 版本断言"}
  G1 -- "漏行/漏文件/版本不一致" --> X1["❌ check 失败"]
  G1 -- "过" --> G2{"check HTML 断言<br/>flow-current.html 含「当前快照 v最新版本」？"}
  G2 -- "否" --> X2["❌ check 失败"]
  G2 -- "是" --> M4["git push →（待启用）GitHub Actions 自动再跑 check"]
  M4 --> M6["commit + tag v新版本"]
  classDef g fill:#eef0ff,stroke:#4f46e5,color:#1f2430
  classDef bad fill:#fdecea,stroke:#c62828,color:#7f1d1d
  class G0,G1,G2 g
  class X0,X1,X2 bad
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 指纹计算 / 指纹锁断言 / fingerprint 命令 | `bin/cli.mjs` | `skillFingerprint()`；check 的「文本指纹锁」段；`fingerprint` 分支 |
| HTML 版本断言 | `bin/cli.mjs` | check 的「HTML 增强版必须同步」段 |
| CI 自动跑 check | `docs/ci/check.yml` | 待启用；启用后移到 `.github/workflows/check.yml`（push main / pull_request / workflow_dispatch） |
| 快照元信息填指纹 | `docs/flow/README.md` | §二 元信息行 / §三 第 5 条 |
| 发版流程写指纹 | `skills/ui-prototype/CHANGELOG.md` | 头部「发版流程」行 |
