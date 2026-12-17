# 流程图快照 · v2.2.12（新增「细节形态拍板卡」闸门）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.12 |
| 日期 | 2026-12-17 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.11.md](flow-v2.2.11.md) |
| skill 文本指纹（除 CHANGELOG） | 4f7a7642eda3 |
| 流程本体 | **有变化** —— Step 3 产物加《细节形态拍板卡》、闸门加「拍板卡逐项有结论，未答复项不进 Step 4」；单工序 §0.5 框架确认加第 4 项（拍板卡同轮交）；验收侧新增「用户可见文案无技术词」Fail 项与「口径变更扫非画布区 + 废止词表」；断言纪律新增动态数据相对断言 |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| 🟢 新增 | **细节形态拍板卡**（`readiness.md` §三新增拍板卡条，优先于 A）：筛选字段清单（筛哪几项、控件——下拉/输入/日期）、用户可见文案措辞、默认值 = 产品决策，规范条款只约束形态与行为；原文未明确的一律列拍板卡（项目 \| 推荐 \| 备选 \| 依据）交用户，不得按 A 自主定稿，未答复画占位标〈待拍板〉（实案：筛选区 3 项+下拉框+技术词 placeholder AI 自主定稿进 AC/lofi/hifi/specs，用户口径 4 项+撤下拉+去技术词 → AC 删号四载体全返工） |
| 🔶 变化 | `workflow.md` Step 3：产物加《细节形态拍板卡》；闸门加「拍板卡逐项有结论」；未答复项不进 Step 4（「按推荐先画」须画占位标〈待拍板〉并在交付清单注明） |
| 🔶 变化 | `orchestration.md` §3.2 任务书禁止事项加⑦：原文未写且拍板卡未定的细节形态只画占位，禁止自主定稿上画布 |
| 🔶 变化 | `wireframe.md` §0.5 加第 4 项：单工序拍板卡随框架确认同轮交（无 Step 3 编排清单兜底） |
| 🟢 新增 | **用户可见文案禁技术词**（`list-ux-rules.md` §10.1）：placeholder/提示/报错/列名/空态禁匹配方式（「子串匹配」）/索引/ID 结构/协议名/接口字段名；`spec-acceptance.md` §3 红线加对应 Fail 项 |
| 🟢 新增 | **口径变更扫非画布区**（`wireframe.md` §3 第 5 条）：同步检查必含图例/角标标注/版本说明头/页脚注释；旧口径关键词登记废止词表 `reports/deprecated-words.md`，终扫按词表 grep，命中即残留（实案：图例 10 残留已废止「列设置」说明） |
| 🟢 新增 | **动态数据相对断言**（`acceptance.md` §2 + `accept-snippets.md` §6 两测法片段）：会被前置用例改写的数据断关系不写死数（交集 ≤ 全集、筛选后 < 筛选前、chip 存在与否）；「=7 行」类绝对断言禁直接落，确需写死先跑探针实测并注明时间（实案：写死 00773=7 行被前置用例改 lastActiveAt 后随机挂） |

## ② 图

主流程总图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 细节对齐）、交互实体闸门 [flow-v2.2.11.md](flow-v2.2.11.md) §②、状态派生 [flow-v2.2.8.md](flow-v2.2.8.md) §2.2 / [flow-v2.2.9.md](flow-v2.2.9.md) §②；本版增量如下：

```mermaid
flowchart TD
  S1["Step 1 就绪判定"] --> S3["Step 3 分组排序<br/>待办清单 + 《细节形态拍板卡》<br/>（v2.2.12 新增产物）"]
  S3 --> GP{"拍板卡逐项有结论？<br/>（v2.2.12 新增闸门）"}
  GP -- "有未答复项" --> HOLD["不进 Step 4<br/>用户说「按推荐先画」→ 占位〈待拍板〉"]
  GP -- "全部有结论" --> S4["Step 4 派发低保真<br/>任务书禁止事项⑦：未拍板细节只画占位"]
  S4 --> S5["Step 5 汇总核对"] --> S8["Step 8 高保真 + 双验收"]
  S8 --> AC["模式 C 规则验收<br/>新增 Fail 项：用户文案无技术词<br/>口径变更扫图例/角标/页脚 + 废止词表<br/>断言：动态数据用相对断言"]
  SGL["单工序"] --> GF["框架确认 §0.5<br/>+ 第 4 项：拍板卡同轮交"]
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  class S3,GP,HOLD,AC,GF added
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 拍板卡判定（产品决策四类、优先于 A、格式） | `skills/ui-prototype/references/readiness.md` | §三「产品决策细节必须过拍板卡」条 |
| Step 3 产物与闸门 | `skills/ui-prototype/references/workflow.md` | Step 3 |
| 任务书禁止事项⑦ | `skills/ui-prototype/references/orchestration.md` | §3.2 |
| 单工序拍板卡同轮交 | `skills/ui-prototype/references/wireframe.md` | §0.5 第 4 项 |
| 用户文案禁技术词（黑名单口径） | `skills/ui-prototype/references/list-ux-rules.md` | §10.1；Fail 项在 `spec-acceptance.md` §3 |
| 非画布区扫描 + 废止词表 | `skills/ui-prototype/references/wireframe.md` | §3 第 5 条 |
| 动态数据相对断言 | `skills/ui-prototype/references/acceptance.md` | §2 第 4 条；片段 `accept-snippets.md` §6 |
