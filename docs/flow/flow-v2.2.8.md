# 流程图快照 · v2.2.8（流程变更：新增「状态派生」）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.8 |
| 日期 | 2026-12-16 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.7.md](flow-v2.2.7.md) |
| skill 文本指纹（除 CHANGELOG） | 5d05c25848f6 |
| 流程本体 | **变化**：基础原型确认后新增「**状态派生**」工序（编排 Step 7 / 单工序 A+）；其余沿用 v2.2.3 主干 + v2.2.4 细节对齐 |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| ✅ 新增 | **状态派生工序**（`wireframe.md` §6）：基础原型经用户确认后、定稿 / 高保真之前，逐页按 §6.1 六类状态出《状态清单》（数据缺失 / 数据超长 / 加载与失败 / 数量边界 / 校验与受限 / 徽标与反馈；适用项画、不适用写理由）→ 画状态派生页 `lofi-<页面>-states.html` + 同名截图（只换状态不改结构）→ 用户确认 |
| ✅ 新增 | 有切片时：状态清单先取切片 §2 异常与边界 + §3 Then 的状态要求，再按六类补全缺项；两侧冲突按 §5.2 分 B/C |
| 🔶 变化 | `workflow.md` Step 6 闸门标注「= 基础原型确认（Step 7 状态派生的前提）」；Step 7 改名「状态派生 + 低保真定稿」，新增三段闸门（状态清单 / 状态页 / 定稿）；降级表单工序行补 A+ 状态派生；用户已有线框行补「未确认先确认并补 §6」 |
| 🔶 变化 | `SKILL.md`：主流程图 Step 7 改「状态派生+定稿」；无切片分支补 A+；工序地图新增「A+ 状态派生」行；新增状态派生段；description 加状态派生 / 空态 / 超长态触发词 |
| 🔶 变化 | `wireframe.md` §5.1 补状态派生页命名与归档、§5.2 收尾句改为「先 §6 状态派生再高保真」 |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | 无 |

## ② 图

### 2.1 更新后的主干总图（绿=新增，黄=变化）

```mermaid
flowchart TD
  IN(["用户输入"]) --> Q0{"有切片吗？<br/>只认两处：显式目录 / PRD 迭代目录 specs/"}
  Q0 -- "有切片" --> S0
  Q0 -- "无切片" --> Q1{"读 PRD 状态 / 等级 / 功能点数<br/>（不扫全工作区 REQ-*）"}
  Q1 -- "已基线 且 功能点 > 5" --> UP["引导跑 prd-workspace 能力五<br/>（不自行拆解）"]
  Q1 -- "未基线 / ≤5 / L1" --> W0

  subgraph ORC["8 步编排主流程 — workflow.md"]
    S0["Step 0 接收清点<br/>产物：分片清单摘要"]
    S1["Step 1 就绪判定（readiness.md 六维 A-F）<br/>产物：《就绪判定报告》<br/>存疑 → §三 分 A/B/C 记入待确认要点"]
    S2["Step 2 缺口沟通循环<br/>缺什么+建议补法 · 复跑受影响片<br/>⚠ 不许 agent 自宣布就绪"]
    S3["Step 3 分组排序（orchestration.md §一）<br/>全局片 → B0 底座 · 页面聚合 · 并行 ≤4<br/>产物：《待办清单》+ 落盘位置"]
    S4["Step 4 派发低保真（orchestration.md §三 + wireframe.md）<br/>主 agent 先产公共资产包 → subagent ≤4 → 回收机械检查<br/>交付：lofi-页面.html + 同名 .png（screenshots/）+ 待确认要点"]
    S5["Step 5 汇总核对（orchestration.md §四）<br/>逐片×验证点 · §4.2 核对结果处置分级<br/>产物：《低保真核对报告》"]
    S6["Step 6 用户审核<br/>交付：线框清单 + 截图 + 核对报告 + 分级待确认要点<br/>闸门：用户认可改动 = 基础原型确认（状态派生前提）"]
    S7["Step 7 状态派生 + 低保真定稿（wireframe.md §6）<br/>逐页出《状态清单》六类 → 画 lofi-页面-states.html（只换状态不改结构）→ 用户确认<br/>口径变更 → 回灌 list-ux-rules.md / 切片"]
    S8["Step 8 高保真 + 双验收<br/>五层地图 + page-templates + linear-tokens + tokens-mother.js<br/>C spec-acceptance §2-4 + E acceptance.md 双 PASS → 交付"]
  end

  subgraph SGL["单工序（无切片）— PRD 模块 10 页面清单"]
    W0["落位确认：prototype/（用户确认）"]
    G1{"闸门一 · 框架确认（wireframe.md §0.5）<br/>五问：① 一级菜单与本期范围 ② 子菜单 ③ 顶栏元素 ④ 导航能否收起 ⑤ 表格横滚 + 固定列范围"}
    G2{"闸门二 · 结构×规范对照表（wireframe.md §1）<br/>两层基准：项目规范优先 + list-ux-rules.md 始终适用<br/>出齐前不写一行 HTML"}
    WA["A 低保真线框<br/>交付三件套：lofi-页面.html + 同名 .png + README 对照表"]
    WST["A+ 状态派生（wireframe.md §6）<br/>基础原型确认后：状态清单 + lofi-页面-states.html + 同名 .png"]
    WD["D 高保真（五层地图）"]
    WE["E UI 验收（acceptance.md）"]
  end

  subgraph MODES["工序地图（单工序直接触发）"]
    MA["A 低保真线框 · wireframe.md"]
    MSP["A+ 状态派生 · wireframe.md §6"]
    MC["C 规则验收 · spec-acceptance.md §2-§4"]
    MD["D 高保真实现 · 五层地图"]
    ME["E UI 验收 · acceptance.md"]
  end

  S0 --> S1
  S1 -- "全绿" --> S3
  S1 -- "有 ❌" --> S2
  S2 -- "用户确认就绪 → 复跑 Step 1" --> S1
  S3 -- "闸门：用户确认清单 + 落盘位置" --> S4
  S4 -- "闸门：全部批次完成 + 机械检查过" --> S5
  S5 -- "否：重派问题批次" --> S4
  S5 -- "报告全绿" --> S6
  S6 -- "闸门：用户认可改动" --> S7
  S7 -- "闸门：用户确认状态页 + 定稿" --> S8
  W0 --> G1 --> G2 --> WA --> WST --> WD --> WE

  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#6d4c00
  class S7,WST,MSP added
  class S6 changed
```

### 2.2 新增工序：状态派生（wireframe.md §6）

```mermaid
flowchart LR
  P["基础原型确认<br/>编排 Step 6 / 单工序 A 交付后用户确认"] --> C1["逐页按 §6.1 六类出《状态清单》<br/>数据缺失 / 数据超长 / 加载与失败 / 数量边界 / 校验与受限 / 徽标与反馈"]
  C1 --> C2["适用：写触发条件 + 预期表现<br/>不适用：写一句理由；未定口径按 §5.2 分 B/C"]
  C2 --> C3["画状态派生页 lofi-页面-states.html + 同名截图<br/>沿用已确认骨架，只换状态不改结构"]
  C3 --> G{"用户确认状态清单 + 状态页"}
  G -- "否" --> C3
  G -- "是" --> D["定稿 / Step 8 高保真<br/>双验收 C/E 覆盖已确认状态清单"]
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  class C1,C2,C3 added
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 状态派生六类清单 | `references/wireframe.md` | §6.1 状态清单（数据缺失 / 数据超长 / 加载与失败 / 数量边界 / 校验与受限 / 徽标与反馈） |
| 状态派生时机与纪律 | `references/wireframe.md` | §6 状态派生（只换状态不改结构；基础原型未确认不派生） |
| 状态派生页命名归档 | `references/wireframe.md` | §5.1 交付三件套备注、§6 两段交付 |
| Step 6 闸门 = 基础原型确认 | `references/workflow.md` | §一 Step 6 用户审核 |
| Step 7 状态派生 + 定稿 | `references/workflow.md` | §一 Step 7 状态派生 + 低保真定稿 |
| 单工序 A+ / 降级表 | `references/workflow.md` | §二 降级与半程触发（单工序行、已有线框行） |
| 主流程 / 工序地图 A+ / 触发词 | `SKILL.md` | §〇·序（主流程图、无切片分支、状态派生段、工序地图）；frontmatter description |
| 可裁剪与条款锚点 | `references/list-ux-rules.md` | §1 第 1-2 条、§4.3、§4.4、§4.6、§5、§6.1、§6.3、§6.4、§8、§10.2、§10.3 |
| 高保真双验收覆盖状态 | `skills/ui-prototype/references/wireframe.md` | §6 纪律（高保真实现与双验收覆盖已确认状态清单） |
