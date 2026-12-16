# 流程图快照 · v2.2.11（新增「交互实体清单」闸门）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.11 |
| 日期 | 2026-12-16 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.10.md](flow-v2.2.10.md) |
| skill 文本指纹（除 CHANGELOG） | 1528d87182b5 |
| 流程本体 | **有变化** —— Step 0 接收《交互实体清单》建底表；Step 1 维度 A 校验清单；Step 3 实体分配到批；Step 4 任务书带实体；Step 5 先实体销项 0 漏再逐片核对；Step 7 状态派生按实体逐行；单工序画前新增「交互实体清单」闸门（wireframe.md §0.6） |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| 🟢 新增 | **交互实体清单闸门**（`wireframe.md` §0.6）：PRD 模块 10《交互实体清单》（编号/类型/名称/触发入口/原型文件/状态）四类实体——页面 / 弹窗 / 提示层 / 侧滑抽屉；无表/漏列退回上游补表、不猜；逐行落到 `文件#画布N`；弹窗/抽屉/提示层最小画布要求；多步弹窗流程按步骤画；「标注里提编号」不算已画；「无原型+原因」原因须经用户确认 |
| 🟢 新增 | 模板 `templates/entity-checklist-template.md`《交互实体销项表》（Step 0 建底表 → Step 3 分派 → Step 4 回执 → Step 5 销项 → Step 7 回挂 PRD 模块 10） |
| 🔶 变化 | `wireframe.md` §1 按实体各出结构清单；§5.1 交付三件套 → 四件套（加销项表，弹窗/提示层/抽屉可独立文件或 `lofi-<页面>.html#画布N`）；§6 状态派生按实体逐行（弹窗/抽屉/提示层特殊态进清单） |
| 🔶 变化 | `workflow.md`：Step 0/1/3/4/5/6/7、降级表两行、纪律 6（实体清单是输入与销项同一张表）；`readiness.md`：维度 A + §二 两条验证项 + 报告 + 纪律 4；`orchestration.md`：§一·7 实体唯一分配 + 公共资产「交互实体底表」+ 任务书字段/禁止事项/交付 + 机械检查 + §4.1 第一步先销项 + §4.2 结构级含整个实体缺失 + §4.3 纪律 |
| 🔶 变化 | `SKILL.md`：description 触发词、主流程图、无切片单工序输入（改为交互实体清单）、新增闸门段、状态派生按实体、工序地图 A 产物；`bin/cli.mjs` check 断言 `templates/entity-checklist-template.md` |
| ➖ 移除 | 「输入 = PRD 模块 10 页面清单」的单页面口径（改为交互实体清单，页面只是其中一类） |

## ② 图

主流程总图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 细节对齐）与状态派生 [flow-v2.2.8.md](flow-v2.2.8.md) §2.2 / [flow-v2.2.9.md](flow-v2.2.9.md) §②；本版增量如下：

```mermaid
flowchart TD
  PRD["PRD 模块 10《交互实体清单》<br/>编号 / 类型 / 名称 / 触发入口 / 原型文件 / 状态<br/>四类：页面 · 弹窗 · 提示层 · 侧滑抽屉"] --> S0["Step 0 接收清点<br/>建《交互实体销项表》底表"]
  S0 --> G0{"清单存在且完整？<br/>正文提到对象但清单漏列 = 缺"}
  G0 -- "缺表 / 漏列" --> BACK["阻断：回 prd-workspace 模块 10 补表<br/>（单工序由用户补）不凭正文猜"]
  G0 -- "完整" --> S1["Step 1 就绪判定<br/>readiness.md 维度 A 校验清单"]
  S1 --> S3["Step 3 分组排序<br/>每个非「无原型+原因」实体 → 唯一批次"]
  S3 --> S4["Step 4 派发低保真<br/>任务书带本批实体，逐实体出画布"]
  S4 --> S5["Step 5 汇总核对<br/>先逐行销项 0 漏，再逐片核对"]
  S5 -- "漏任一实体 = 结构级" --> S4
  S5 -- "全绿" --> S6["Step 6 用户审核<br/>交付含《交互实体销项表》"]
  S6 --> S7["Step 7 状态派生<br/>按实体逐行（页面/弹窗/提示层/抽屉）"]
  S7 --> S8["Step 8 高保真 + 双验收"]
  SGL["单工序（无切片）"] --> G0
  G0 -- "完整" --> GF["框架确认（§0.5）<br/>→ 结构×规范对照表（§1，按实体出表）"]
  GF --> WA["A 低保真（逐实体画）<br/>交付四件套：HTML + 截图 + 销项表 + 待确认要点"]
  WA --> WST["A+ 状态派生（按实体）"] --> WD["D 高保真"] --> WE["E UI 验收"]
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#5d4037
  class PRD,S0,G0,S5,S7,WA,GF added
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| PRD 模块 10《交互实体清单》定义与四类实体 | `skills/ui-prototype/references/wireframe.md` | §0.6 交互实体清单 |
| 画前闸门：无表/漏列阻断、最小画布要求、多步流程、无原型+原因 | `skills/ui-prototype/references/wireframe.md` | §0.6；`SKILL.md` §〇「交互实体清单」闸门段 |
| 写前必读取清单 | `skills/ui-prototype/references/wireframe.md` | §0 写前必读第 1 条 |
| 按实体出结构清单 | `skills/ui-prototype/references/wireframe.md` | §1 首段 |
| 交付四件套 + 命名 | `skills/ui-prototype/references/wireframe.md` | §5.1；模板 `templates/entity-checklist-template.md` |
| 状态派生按实体逐行 | `skills/ui-prototype/references/wireframe.md` | §6 两段交付第 1 条；`workflow.md` Step 7 |
| Step 0 建底表 / 无清单阻断 | `skills/ui-prototype/references/workflow.md` | Step 0；`orchestration.md` §3.1 |
| Step 1 维度 A + 验证项 + 报告 + 纪律 | `skills/ui-prototype/references/readiness.md` | §一 A；§二；§四；§五·4 |
| Step 3 实体唯一分配 / 待办清单 | `skills/ui-prototype/references/orchestration.md` | §一·6、·7；`templates/batch-plan-template.md` |
| Step 4 任务书 + 回收机械检查 | `skills/ui-prototype/references/orchestration.md` | §3.2、§3.3 |
| Step 5 先销项 + 结构级 + 报告模板 | `skills/ui-prototype/references/orchestration.md` | §4.1、§4.2、§4.3；`templates/lofi-report-template.md` |
| 单工序 / 降级表两行 / 纪律 6 | `skills/ui-prototype/references/workflow.md` | §二 降级表；§三·6；`SKILL.md` §〇 |
| 模板文件断言 | `bin/cli.mjs` | `check` 必含文件清单 |
