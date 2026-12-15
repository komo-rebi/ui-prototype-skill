# 流程图快照 · v2.2.3（基线）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.3（**流程图留存起点**，v1.0.0 ~ v2.2.2 不回填） |
| 日期 | 2026-12-15 |
| 来源 | git `20c6f7b`（skills/ui-prototype 原文） |
| 上一版 | 无（基线） |
| 流程本体 | 8 步编排（切片输入）+ 单工序双闸门（无切片输入）+ 工序地图 A/C/D/E |

## ① 本版增量（基线段）

这是流程图留存的**起点**，不记增量。此后每版记录三条：**新增 / 变化 / 移除**。

## ② 图

### 2.1 主干总图：入口判定 + 8 步编排 + 单工序 + 工序地图

```mermaid
flowchart TD
  IN(["用户输入"]) --> Q0{"有切片吗？<br/>只认两处：用户显式目录 / PRD 迭代目录 specs/"}
  Q0 -- "有切片" --> S0
  Q0 -- "无切片" --> Q1{"读 PRD 状态 / 等级 / 功能点数<br/>（不扫全工作区 REQ-*）"}
  Q1 -- "已基线 且 功能点 > 5" --> UP["引导跑 prd-workspace 能力五<br/>（不自行拆解）"]
  Q1 -- "未基线 / ≤5 / L1" --> W0

  subgraph ORC["8 步编排主流程 — workflow.md"]
    S0["<b>Step 0 接收清点</b><br/>ls 清点 · 按片 §1 识别全局规则片/页面归属 · 建任务索引<br/>产物：分片清单摘要"]
    S1["<b>Step 1 就绪判定</b> — readiness.md §一 六维 A-F<br/>逐片逐维过 · 产物：《就绪判定报告》<br/>⚠ 存疑不阻断 → §三 分 A/B/C 记入待确认要点"]
    S2["<b>Step 2 缺口沟通循环</b><br/>「缺什么 + 建议补法」逐条 · 用户补片/改片 → 复跑 Step 1（只复跑受影响片）<br/>⚠ 不许 agent 自行宣布就绪"]
    S3["<b>Step 3 分组排序</b> — orchestration.md §一 §二<br/>全局规则片 → B0 公共底座 · 页面聚合 · 跨页依赖定序 · 并行组 ≤4<br/>产物：《待办清单》（每批低保真可验证点 + 分级待确认要点）"]
    S4["<b>Step 4 派发低保真</b> — orchestration.md §三 + wireframe.md<br/>主 agent 先产公共资产包（导航壳 / 公共 CSS / mock / 目录骨架）→ subagent parallel ≤4<br/>交付：lofi-页面.html + 同名 .png + 待确认要点 · 回收机械检查"]
    S5["<b>Step 5 汇总核对</b> — orchestration.md §四 + lofi-report-template<br/>逐片 × 低保真可验证点 · 4.2 处置分级：直修 / 重开 / 切片矛盾回 Step 2<br/>产物：《低保真核对报告》"]
    S6["<b>Step 6 用户审核</b><br/>交付：线框清单 + 截图 + 核对报告 + 分级待确认要点<br/>意见结构化（片号/位置/意见/处置）→ 统一改动 → 复验"]
    S7["<b>Step 7 低保真定稿</b><br/>锁定线框版本 · 口径变更 → 回灌 list-ux-rules.md 或对应切片<br/>变更记录进 reports/"]
    S8["<b>Step 8 高保真 + 双验收</b><br/>五层地图 + page-templates + linear-tokens + tokens-mother.js<br/>风格档确认（默认 Stripe）→ tokens 落地 → check-style.mjs 拦截<br/>C spec-acceptance §2-4 + E acceptance.md 双 PASS → 交付"]
  end

  subgraph SGL["单工序模式（无切片）— 输入 = PRD 模块 10 页面清单"]
    W0["落位确认：PRD 工作区 prototype/（用户确认）"]
    G1{"<b>闸门一 · 框架确认</b> — wireframe.md §0.5<br/>五问：① 一级菜单与本期范围 ② 有无子菜单 ③ 顶栏元素 ④ 导航能否收起 ⑤ 表格横滚 + 固定列范围"}
    G2{"<b>闸门二 · 结构×规范对照表</b> — wireframe.md §1<br/>两层基准：项目规范优先 + list-ux-rules.md 始终适用<br/>列：结构块 | 规范条款 | 规范补全项<br/>出齐前不写一行 HTML"}
    WA["<b>A 低保真线框</b> — wireframe.md<br/>灰度 HTML + 标注编号 + 截图<br/>交付三件套：lofi-页面.html + 同名 .png（screenshots/）+ README 对照表<br/>待确认要点按 A/B/C 分级（§5.2）"]
    WD["<b>D 高保真实现</b> — SKILL.md 五层地图"]
    WE["<b>E UI 验收</b> — acceptance.md"]
  end

  subgraph MODES["工序地图（单工序直接触发）"]
    MA["<b>A 低保真线框</b><br/>wireframe.md<br/>灰度 HTML + 规范条款标注 + 截图"]
    MC["<b>C 规则验收</b><br/>spec-acceptance.md §2-§4<br/>《规则符合性验收报告》逐条 Pass/Fail"]
    MD["<b>D 高保真实现</b><br/>SKILL.md §〇-§七<br/>原型工程"]
    ME["<b>E UI 验收</b><br/>acceptance.md<br/>《UI 验收报告》功能/几何/像素"]
  end

  DONE(["交付"])

  S0 --> S1
  S1 -- "全绿" --> S3
  S1 -- "有 ❌" --> S2
  S2 -- "用户确认「就绪」→ 复跑 Step 1" --> S1
  S3 -- "闸门：用户确认清单 + 落盘位置" --> S4
  S4 -- "闸门：全部批次完成 + 机械检查过" --> S5
  S5 -- "否：重派问题批次" --> S4
  S5 -- "报告全绿" --> S6
  S6 -- "闸门：用户认可改动" --> S7
  S7 -- "闸门：用户确认定稿" --> S8

  W0 --> G1 --> G2 --> WA --> WD --> WE
  WA -. "回挂 PRD 模块 10「附原型链接：待补」" .-> RBP["PRD 随评审"]
```

## ③ 细节

### 3.1 入口判定（workflow.md §二 降级表首行）

| 判据 | 动作 |
|---|---|
| PRD 已基线（已发布）**且** 功能点 > 5 | 一句话引导跑 prd-workspace 能力五拆切片（不自行拆解） |
| 未基线 / 功能点 ≤ 5 / L1 | **不引导**，走单工序：PRD 模块 10 页面清单 → A → D → E |
| 已有线框只要高保真 | 从 Step 8 进，先补跑模式 C 验收基线 |
| 切片只有几片且单页面 | Step 3 可合并为单批次单 agent，其余闸门不减 |
| 中途给新切片 | 追加片走 Step 1 → 归入新批次或既有批次（挂载不冲突时） |

### 3.2 8 步各步

| 步 | 资产 | 产物 | 闸门（类型） |
|---|---|---|---|
| 0 接收清点 | 切片目录（只认两处：显式目录 / 迭代 `specs/`） | 分片清单摘要（N 片 = 页面片 X + 全局规则片 Y） | 无 |
| 1 就绪判定 | readiness.md §一 六维检查单 + §二 验证项区分表 | 《就绪判定报告》 | 全绿→3；有❌→2（主 agent 自检） |
| 2 缺口沟通循环 | 报告缺口清单 | 用户补/改片 | 用户明确确认「就绪」（用户确认，不许 agent 自宣布） |
| 3 分组排序 | orchestration.md §一 §二 + batch-plan-template | 《待办清单》+ 落盘位置 | 用户确认清单 + 落盘位置（用户确认） |
| 4 派发低保真 | orchestration.md §三 + wireframe.md | 低保真 HTML 批次 + 截图 + 待确认要点 | 全部批次完成 + 机械检查过（主 agent 自检） |
| 5 汇总核对 | orchestration.md §四 + lofi-report-template | 《低保真核对报告》 | 报告全绿（主 agent 自检） |
| 6 用户审核 | 线框清单 + 截图 + 核对报告 + 分级待确认要点 | 意见结构化清单 + 统一改动 | 用户认可改动结果（用户确认） |
| 7 低保真定稿 | — | 锁定的线框版本 + 口径变更回灌 | 用户确认定稿（用户确认） |
| 8 高保真 + 双验收 | 五层地图 + page-templates + linear-tokens + tokens-mother.js + C/E 验收手册 | 原型工程 + 《规则符合性验收报告》+《UI 验收报告》 | C + E 双 PASS（主 agent 自检）→ 交付 |

### 3.3 单工序双闸门（wireframe.md §0.5 / §1）

**闸门一 · 框架确认五问**（进入模式 A 之前，一次问完）

1. 一级菜单与本期做哪几个
2. 有无子菜单
3. 顶栏元素
4. 导航能否收起
5. 表格是否横向滚动、固定列范围

落地：系统框架线框是**第一个交付物**；固定列组写进结构清单「列表区」行；**与 C 级待确认点合并同一轮问**。

**闸门二 · 结构×规范对照表**（wireframe.md §1）

- 两层基准：项目自有规范（有则优先）+ `list-ux-rules.md`（始终适用）
- 列：结构块 | 规范条款 | 落位 | 备注
- 规范补全项（PRD 未写、规范有）：补 1 弹窗关闭（§11） / 补 2 成功提示（§10.2） / 补 3 两种空态（§1 第 2 条）
- **对照表出齐之前不写一行 HTML**

**交付三件套**（wireframe.md §5.1）

| 输入模式 | HTML | 截图 |
|---|---|---|
| 单工序 | `prototype/lofi-<页面>.html` | `prototype/screenshots/<同名>.png` |
| 分片输入 | `lofi/lofi-<页面>.html`（任务书指定） | 同级 `screenshots/<同名>.png` |

中文页面名只进 README 对照表；文件名只用英文；截图必须主动归档（不挪 = 没交付）。

### 3.4 待确认点分级 A / B / C（readiness.md §三）

| 级 | 判定 | 处理 |
|---|---|---|
| **A** | 规范已定、PRD 未写 | 不问，按规范画 |
| **B** | PRD 与规范冲突（两边都有条款） | PRD 优先，交付时知会 |
| **C** | 两边都没定 | 开画前单独一轮问（C 可合并不可拆分） |

三条判定纪律：结构级优先于 A；A 级不许交用户拍板；C 级不许拖到交付时才问。
「PRD 有、规范无」**不是分歧**（不进 B）。

### 3.5 冻结列（list-ux-rules.md §4.4）

- 左侧冻结**行识别列组**：从首列起到能认出一行的名称列为止（通常 1~3 列）
- 右侧冻结**操作列**
- 中间列横向滚动；列组范围在结构清单标出并经用户确认

### 3.6 编排模式落盘结构（orchestration.md §二）· v2.2.3 状态

```
原型工作区/<项目名>/
├── lofi/          # 低保真线框（每批次一个 HTML，命名 lofi-<页面名>.html）
├── reports/       # 就绪判定报告 / 待办清单 / 核对报告
└── hifi/          # 高保真工程（Step 8 初始化）
```

> 注意：v2.2.3 时这里**还没有 `screenshots/`**（v2.2.4 补，见 flow-v2.2.4.md）。

## ④ 细节表（图节点 → 权威文件 + 条款）

| 图节点 | 权威文件 | 条款 |
|---|---|---|
| 入口判定 / 降级表 | `references/workflow.md` | §二 降级与半程触发 |
| Step 0 / 1 / 2 | `references/workflow.md` | §一 Step 0-2；`readiness.md` §一 §五 |
| Step 3 | `references/orchestration.md` | §一 分组排序；§二 落盘位置 |
| Step 4 | `references/orchestration.md` | §三 派发纪律（3.1 公共资产包 / 3.2 任务书 / 3.3 回收） |
| Step 5 | `references/orchestration.md` | §四 汇总核对（4.1 / 4.2 处置分级 / 4.3 纪律） |
| Step 6 / 7 | `references/workflow.md` | §一 Step 6-7 |
| Step 8 | `SKILL.md` 五层地图 + `page-templates.md` + `linear-tokens.md`；`spec-acceptance.md` §2-4；`acceptance.md` | |
| 框架确认五问 | `references/wireframe.md` + `SKILL.md` §〇 单工序段 | §0.5 框架确认 |
| 结构×规范对照表 | `references/wireframe.md` | §1 结构清单提取 |
| 交付三件套 | `references/wireframe.md` | §5.1 交付三件套 |
| A/B/C 分级 | `references/readiness.md` | §三 待确认点分级（纪律 §五） |
| 冻结列组 | `references/list-ux-rules.md` | §4.4 表格滚动与冻结 |
| 工序地图 A/C/D/E | `SKILL.md` | §〇·序 工序地图 |
