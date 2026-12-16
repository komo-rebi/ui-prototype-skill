# 流程图快照 · v2.2.10（流程无变化 · 冻结列口径改硬 + CI 升级）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.10 |
| 日期 | 2026-12-16 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.9.md](flow-v2.2.9.md) |
| skill 文本指纹（除 CHANGELOG） | c77fc110d77f |
| 流程本体 | **无变化** —— 8 步编排 / 单工序双闸门 / 状态派生（Step 7 / A+）全部沿用 [flow-v2.2.8.md](flow-v2.2.8.md)；本版只收紧冻结列措辞并升级 CI 运行环境 |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| 🔶 变化 | **冻结列口径改硬**（`list-ux-rules.md` §4.4）：去掉「通常 1~3 列」，改为**不写死列数**（按能认出一行为准；只冻系统 ID 认不出一行 = 返工点）；列组范围**必须经用户确认**并写进结构清单（wireframe.md §0.5 第 5 问 / §1 列表区行） |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | 「通常 1~3 列」的软措辞 |

### 工程 / 维护流程

| 类型 | 内容 |
|---|---|
| 🔶 变化 | `.github/workflows/check.yml`：`actions/checkout@v4 → @v5`、`actions/setup-node@v4 → @v5`、node `20 → 22`（消除 Node.js 20 deprecated 警告） |

## ② 图

**流程本体无变化** → 8 步编排 / 单工序双闸门沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 细节对齐），状态派生沿用 [flow-v2.2.8.md](flow-v2.2.8.md) §2.2 与 [flow-v2.2.9.md](flow-v2.2.9.md) §②。
本版仅将「冻结列范围」从经验值改为确认项，并升级 CI：

```mermaid
flowchart LR
  A["wireframe.md §0.5 第 5 问<br/>表格是否横滚 / 固定列范围"] --> B["用户确认冻结列组"]
  B --> C["结构清单 §1 列表区行<br/>标「经用户确认」"]
  C --> D["左侧冻结「行识别列组」：从首列到名称列<br/>不写死列数，能认出一行为准"]
  D --> E{"只冻结系统 ID？"}
  E -- "是" --> X["返工点：认不出一行"]
  E -- "否" --> F["右侧冻结「操作列」；中间列横向滚动"]
  G["CI：.github/workflows/check.yml"] --> H["actions/checkout@v5<br/>actions/setup-node@v5 · node 22"]
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#5d4037
  class B,D,H changed
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 框架确认第 5 问（横滚 + 固定列范围） | `references/wireframe.md` | §0.5 框架确认 |
| 冻结列定义 / 不写死列数 / 必须用户确认 | `references/list-ux-rules.md` | §4.4 表头与列定义·冻结列 |
| 列组范围写入结构清单 | `references/wireframe.md` | §1 结构清单 · 列表区行；§0.5 交付物第 2 条 |
| CI 运行环境 | `.github/workflows/check.yml` | `jobs.preflight.steps`（checkout@v5 / setup-node@v5 / node 22） |
