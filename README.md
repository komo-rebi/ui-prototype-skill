# ui-prototype skill 工程

[![skills.sh](https://skills.sh/b/komo-rebi/ui-prototype-skill)](https://skills.sh/komo-rebi/ui-prototype-skill)

UI 原型设计指导 skill 的开发仓。主流程：用户提供需求分片（PRD workspace 原子切片）→ 8 步编排（就绪判定 → 缺口沟通 → 分组排序 → ≤4 agent 并行画低保真 → 逐片核对 → 用户审核 → 状态派生 → 定稿 → 高保真双验收）。

## 工作流程图

**当前流程图快照：v2.2.14**（规则细化、流程本体无变化：批量操作三段式对齐 PRD 规范包 V1.12——选择确认卡 M = 0 拦截 / 业务配置 / 结果白盒卡列对象明细 + 参数，见 [`docs/flow/flow-v2.2.14.md`](docs/flow/flow-v2.2.14.md)；上一版 v2.2.13 流程本体变化：新增高保真验收三道闸——①低保真逐标注 diff：画布每个标注/控件在高保真 DOM 找到实体落点，缺一不算完成（`templates/hifi-annotation-checklist-template.md` 销项）②交互断言：每个可点元素逐个点击断言真实效果，`msg.success()` 假实现 = 缺陷（`acceptance.md` §2 规程 + `accept-snippets.md` §7 download 断言）③口径落点三选一：每条 BR/字段口径归属控件/页面提示/结果呈现，三处没承载 = 遗漏；v2.2.12 新增「细节形态拍板卡」闸门——筛选字段清单/控件类型/文案措辞/默认值四类产品决策原文未明确必列拍板卡交用户（`readiness.md` §三，优先于 A），Step 3 产物与闸门接入、未答复项不进 Step 4，单工序随框架确认同轮交（`wireframe.md` §0.5）；v2.2.11 新增「交互实体清单」闸门——PRD 模块 10《交互实体清单》（页面/弹窗/提示层/侧滑抽屉）作为低保真硬输入与销项表，Step 0 建底表、Step 1 校验、Step 3 分派、Step 4 逐实体画、Step 5 先销项 0 漏、Step 7 按实体派生，单工序画前新增闸门（`wireframe.md` §0.6）；v2.2.8 新增「状态派生」——六类状态页（编排 Step 7 / 单工序 A+）；v2.2.9 补按需查看、不平铺；v2.2.10 冻结列口径改硬 + CI 升级；其余同 v2.2.4 的 8 处细节对齐；基线图见 [`docs/flow/flow-v2.2.3.md`](docs/flow/flow-v2.2.3.md) §2.1，状态派生图见 [`docs/flow/flow-v2.2.8.md`](docs/flow/flow-v2.2.8.md)，本版增量见 [`docs/flow/flow-v2.2.13.md`](docs/flow/flow-v2.2.13.md)）)

```mermaid
flowchart TD
  IN(["用户输入"]) --> Q0{"有切片吗？<br/>只认两处：显式目录 / PRD 迭代目录 specs/"}
  Q0 -- "有切片" --> S0
  Q0 -- "无切片" --> Q1{"读 PRD 状态 / 等级 / 功能点数<br/>（不扫全工作区 REQ-*）"}
  Q1 -- "已基线 且 功能点 > 5" --> UP["引导跑 prd-workspace 能力五<br/>（不自行拆解）"]
  Q1 -- "未基线 / ≤5 / L1" --> W0

  subgraph ORC["8 步编排主流程 — workflow.md"]
    S0["Step 0 接收清点<br/>切片 + PRD 模块 10《交互实体清单》<br/>产物：分片摘要 + 交互实体销项底表"]
    S1["Step 1 就绪判定（readiness.md 六维 A-F）<br/>维度 A 校验《交互实体清单》完整<br/>产物：《就绪判定报告》<br/>存疑 → §三 分 A/B/C 记入待确认要点"]
    S2["Step 2 缺口沟通循环<br/>缺什么+建议补法 · 复跑受影响片<br/>⚠ 不许 agent 自宣布就绪"]
    S3["Step 3 分组排序（orchestration.md §一）<br/>全局片 → B0 底座 · 页面聚合 · 并行 ≤4<br/>每个非「无原型+原因」实体 → 唯一批次<br/>产物：《待办清单》+ 落盘位置"]
    S4["Step 4 派发低保真（orchestration.md §三 + wireframe.md）<br/>主 agent 先产公共资产包 → subagent ≤4（任务书带本批实体）→ 机械检查<br/>交付：逐实体画布 + lofi-页面.html + 同名 .png + 待确认要点"]
    S5["Step 5 汇总核对（orchestration.md §四）<br/>先逐行销项《交互实体销项表》0 漏，再逐片×验证点 · §4.2 处置分级<br/>产物：《低保真核对报告》"]
    S6["Step 6 用户审核<br/>交付：线框清单 + 截图 + 核对报告 + 销项表 + 分级待确认要点<br/>闸门：用户认可改动 = 基础原型确认（状态派生前提）"]
    S7["Step 7 状态派生 + 低保真定稿（wireframe.md §6）<br/>按实体逐行（页面/弹窗/提示层/抽屉）出《状态清单》→ 状态派生页（状态入口切换，一次一个状态，不平铺）→ 用户确认<br/>口径变更 → 回灌 list-ux-rules.md / 切片"]
    S8["Step 8 高保真 + 双验收<br/>三道闸（v2.2.13）：①低保真逐标注 diff 缺一不算完成<br/>②交互断言 msg.success 假实现=缺陷 ③口径落点三选一<br/>五层地图 + page-templates + linear-tokens + tokens-mother.js<br/>C spec-acceptance §2-4 + E acceptance.md 双 PASS → 交付"]
  end

  subgraph SGL["单工序（无切片）— PRD 模块 10《交互实体清单》"]
    W0["落位确认：prototype/（用户确认）"]
    G0{"闸门〇 · 交互实体清单（wireframe.md §0.6）<br/>清单齐（页面/弹窗/提示层/侧滑抽屉）· 逐行定待补/无原型+原因<br/>无表/漏列 → 回上游补表，不凭正文猜"}
    G1{"闸门一 · 框架确认（wireframe.md §0.5）<br/>五问：① 一级菜单与本期范围 ② 子菜单 ③ 顶栏元素 ④ 导航能否收起 ⑤ 表格横滚 + 固定列范围"}
    G2{"闸门二 · 结构×规范对照表（wireframe.md §1）<br/>按实体出表 · 两层基准：项目规范优先 + list-ux-rules.md 始终适用<br/>出齐前不写一行 HTML"}
    WA["A 低保真线框<br/>交付四件套：逐实体 HTML + 同名 .png + 《交互实体销项表》 + 待确认要点"]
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
  W0 --> G0 --> G1 --> G2 --> WA --> WST --> WD --> WE
  WA -. "回挂 PRD 模块 10《交互实体清单》与原型链接" .-> RBP["PRD 随评审"]
```

- 细枝末节版（每步闸门 / 产物 / 条款锚点 + 本版增量）：[`docs/flow/`](docs/flow/README.md)（索引：版本 / 日期 / 一句话增量 / 快照）
- 可视化增强版（HTML，自包含可打印）：[`docs/flow/flow-current.html`](docs/flow/flow-current.html)

发版规则：**每个版本必有一份 `docs/flow/flow-v<版本>.md` 快照**（流程没变就写一行沿用），索引顶部加一行，`check` 会断言：索引↔CHANGELOG↔package.json↔README‌ 版本一致；起点起每版必有快照；HTML 版含「当前快照 v<版本>」；**skill 文本指纹锁**（最新快照元信息记 `skill 文本指纹`，磁盘指纹≠记录 → 改了 skill 没升版/没写快照直接失败，当前值跑 `node bin/cli.mjs fingerprint`）。CI（GitHub Actions，`.github/workflows/check.yml`）在 push / PR 时自动跑 `check`；本机另有 `.githooks/pre-push`（`git config core.hooksPath .githooks`）在 `git push` 前自动跑 check。历史起点 = v2.2.3（更早不回填）。


## 快速开始（三通道安装，按普适度排序）

**① 一键安装到主流 agent（Claude Code / Cursor / Codex / Copilot / Windsurf / Gemini / Cline 等）**

```bash
npx skills add komo-rebi/ui-prototype-skill
# 自动扫描仓库内 SKILL.md，识别你装的 agent 类型安装
# 加 -y 免确认；加 -g 装为全局（任何项目可用，默认装到当前项目）
```

**② Claude Code 插件市场**

在 Claude Code 会话里执行：

```
/plugin marketplace add komo-rebi/ui-prototype-skill
```
然后选 `Browse and install plugins` → `ui-prototype` → Install。

**③ clone + 手动拷贝（任何 agent 通用，pi 等未接入安装器的 agent 用这条）**

```bash
git clone https://github.com/komo-rebi/ui-prototype-skill.git
cp -r ui-prototype-skill/skills/ui-prototype  ~/.pi/agent/skills/ui-prototype   # pi
# Claude Code 拷到 ~/.claude/skills/ui-prototype，其余 agent 同理（拷贝 skills/ui-prototype 整个目录即可）
```

装好后，在 agent 会话里说「按这批分片做原型」「做个列表页原型」「验收这个页面」等即触发。

## 目录结构

```
原型设计/
├── package.json              # 开发者本地工具（npm link 后用 uip 命令同步）
├── bin/
│   └── cli.mjs               # CLI：uip check / status / install / rollback
├── skills/
│   └── ui-prototype/         # skill 本体（自包含，安装单位，唯一编辑点）
│       ├── SKILL.md          # 操作手册（主流程图 + 工序地图 / 五层地图 / 硬规则 / 命令）
│       ├── references/       # 流程层：workflow(8步编排) readiness(就绪标准) orchestration(分组派发核对)
│       │                     # 工序层：wireframe / spec-acceptance / list-ux-rules / page-templates / linear-tokens / acceptance / accept-snippets
│       ├── templates/        # batch-plan(待办清单) lofi-report(核对报告) + 线框母版
│       ├── assets/           # tokens-mother.js（tokens 母本快照）
│       ├── scripts/          # check-style.mjs + check-specs.mjs（机械检查）
│       └── CHANGELOG.md      # 版本记录（仅开发仓，不进安装目录）
├── examples/                 # skill 方法论的落地实例（不随 skill 安装）
│   ├── prototype-ui5/        # 模式 D 高保真实例（Vite + React + antd 6）
│   └── list-page/            # 列表页全链路首例：模式 A 线框 + B 拆解 45 REQ specs + 原型 demo
├── docs/
│   └── flow/                 # 工作流程图版本留存（索引 README.md + 每版 flow-v<版本>.md + flow-current.html）
└── provenance/               # 收编母本/素材存档（skill 已内嵌副本，此处备源）
    ├── 验收流程.md
    ├── 列表页设计规范.md     # 旧版布局模板规范（page-templates.md 的母本）
    ├── 主页详情页设计规范.md
    ├── 框架布局设计规范-左侧导航.md
    └── linear/               # Linear 风格调研素材
```

职责边界：
- `skills/ui-prototype/`：**唯一编辑点**，自包含、零外部路径依赖，可整体复制到任何 agent 技能目录。ToB SaaS 通用交互规范已收编为 `references/list-ux-rules.md`（体验层规则源，模式 B/C 默认用它）
- `examples/`：落地实例——高保真工程 + 列表页全链路首例（spec 粒度与线框标注法的新项目参照）
- `provenance/`：references 的收编来源；以 skill 内嵌副本为准，演进后回灌此处

## 开发者本地同步（改 skill 后同步到本机 agent）

```bash
npm link                   # 一次，之后任意目录可用 uip 命令（符号链接，改代码实时生效）
node bin/cli.mjs check     # 静态自检（文件齐全/无外部依赖/版本一致）
node bin/cli.mjs install   # 备份目标旧版 → 镜像安装到 pi（默认目标，--target claude / --dir 可选）
node bin/cli.mjs status    # 对比安装源 vs 目标，列出差异文件
node bin/cli.mjs rollback  # 回滚目标到最近一次备份
```

标准流程：改本地 → `check` → `install` → pi 新会话实测（说「按这批分片做原型」触发）→ 满意收工 / 不满意 `rollback`。改完记得 commit + push 上游。

## 触发方式

装好后，在 agent 会话里提到「原型 / 风格档 / tokens / 列表页 / 详情页 / 线框 / 验收报告」等关键词即触发 `ui-prototype` 技能。需求拆解不归本 skill：说「拆解需求」请用 prd-workspace skill（能力五），拿到切片后回来做原型。

版本号双处同步：`skills/ui-prototype/CHANGELOG.md` 顶部（skill 版本）与 `package.json` 的 `version`，check 会校验一致。
