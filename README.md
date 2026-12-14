# ui-prototype skill 工程

UI 原型设计指导 skill 的开发仓。用 node 脚本一键安装到 agent 的技能目录（如 pi 的 `~/.pi/agent/skills/`）。

主流程：用户提供需求分片（PRD workspace 原子切片）→ 8 步编排（就绪判定 → 缺口沟通 → 分组排序 → ≤4 agent 并行画低保真 → 逐片核对 → 用户审核 → 定稿 → 高保真双验收）。

## 目录结构

```
原型设计/
├── package.json              # npm 包形态（npx ui-prototype-my install 即装）
├── bin/
│   └── cli.mjs               # CLI：uip check / status / install / rollback
├── skills/
│   └── ui-prototype/         # skill 本体（自包含，安装单位，唯一编辑点）
│       ├── SKILL.md          # 操作手册（主流程图 + 工序地图 / 五层地图 / 硬规则 / 命令）
│       ├── references/       # 流程层：workflow(8步编排) readiness(就绪标准) orchestration(分组派发核对)
│       │                     # 工序层：wireframe / spec-breakdown / list-ux-rules / page-templates / linear-tokens / acceptance / accept-snippets
│       ├── templates/        # batch-plan(待办清单) lofi-report(核对报告) REQ 模板 + 线框母版
│       ├── assets/           # tokens-mother.js（tokens 母本快照）
│       ├── scripts/          # check-style.mjs + check-specs.mjs（机械检查）
│       └── CHANGELOG.md      # 版本记录（仅开发仓，不进安装目录）
├── examples/                 # skill 方法论的落地实例（不随 skill 安装）
│   ├── prototype-ui5/        # 模式 D 高保真实例（Vite + React + antd 6）
│   └── list-page/            # 列表页全链路首例：模式 A 线框 + B 拆解 45 REQ specs + 原型 demo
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

## 安装 / 同步

本 skill 遵循 Agent Skills 标准（自包含文件夹 + SKILL.md），三通道安装，按普适度排序：

**通道 1：clone + 拷贝（任何 agent 通用，pi 用这条）**

```bash
git clone <仓库地址>
cp -r 原型设计/skills/ui-prototype  ~/.pi/agent/skills/ui-prototype     # pi
# Claude Code 则拷到 ~/.claude/skills/ui-prototype，其余 agent 同理
```

**通道 2：skills.sh 安装器（推 GitHub 后，面向 Claude Code/Cursor/Codex 等主流 agent）**

```bash
npx skills add <owner>/<repo>       # 自动扫描仓库内 SKILL.md，识别 agent 类型安装
```

**通道 3：Claude Code 插件市场（面向 Claude Code 用户）**

```
/plugin marketplace add <owner>/<repo>
/plugin install <插件名>
```

**本仓开发者（本地同步，免手动拷贝）**：

```bash
npm link                 # 一次，之后任意目录可用 uip 命令（符号链接，改代码实时生效）
node bin/cli.mjs check     # 静态自检（文件齐全/无外部依赖/版本一致）
node bin/cli.mjs install   # 备份目标旧版 → 镜像安装到 pi（默认目标）
node bin/cli.mjs status    # 对比安装源 vs 目标，列出差异文件
node bin/cli.mjs rollback  # 回滚目标到最近一次备份
```

标准流程：改本地 → `check` → `install` → pi 新会话实测（说「按这批分片做原型」触发）→ 满意收工 / 不满意 `rollback`。

版本号双处同步：`skills/ui-prototype/CHANGELOG.md` 顶部（skill 版本）与 `package.json` 的 `version`，check 会校验一致。

## 触发方式

装好后，在 pi 会话里提到「原型 / 风格档 / tokens / 列表页 / 详情页 / 线框 / 拆解需求 / 验收报告」等关键词即触发 `ui-prototype` 技能。
