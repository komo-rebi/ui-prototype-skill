# ui-prototype skill · CHANGELOG

> 本地开发版（唯一编辑点）：`Desktop/原型设计/skills/ui-prototype/`
> 全局安装版（部署产物）：`~/.pi/agent/skills/ui-prototype/`
> 发版流程：改 skills/ui-prototype/（唯一编辑点）→ 写本版流程图快照 `docs/flow/flow-<版本>.md`（元信息表填 `skill 文本指纹`，值跑 `node bin/cli.mjs fingerprint`）+ 索引 `docs/flow/README.md` 顶部加一行 + README 流程图版本标注 + `flow-current.html` 标胶囊（check 断言，漏写必失败）→ `node bin/cli.mjs mirror`（镜像到 .agents/；.claude 是它的 junction）→ `node bin/cli.mjs check`（含镜像一致性 + 文本指纹锁，**必须先镜像才能过**）→ `push` + `git tag v<版本>`（本地 `.githooks/pre-push` 与 GitHub Actions `.github/workflows/check.yml` 自动再跑 check）→ pi 新会话实测 → 满意收工 / `rollback`

## v2.2.14（2026-12-18）
- **批量操作三段式对齐 PRD 规范包 V1.12**（用户要求：批量操作不能后台黑盒，必须回显已选 + 逐项可操作性，全不能操作在第一步拦截，最后一步让用户知道操作了哪些数据）：ui-prototype §8 原有三步框架已覆盖 80%，本版补 4 个差量，两边同一口径。
  - ① 选择确认卡：补 **M = 0 拦截态**（不出「继续」钮、列出全部原因、只能返回调整勾选）；**用户点「继续」才进 ②，不自动跳转**；已选明细可展开；不可操作项默认剔除。
  - ② 业务配置：只针对可执行的 M 个；提交前显「将对 M 项执行〈动作〉」+ 参数回显；危险动作按 §6.1 分级在此加确认（原「③ 确认执行」并入）。
  - ③ 结果白盒卡：补 **必须列出本批操作对象明细 + 本次配置参数，不只给条数**；异步显「已提交」+ 批次号 + 进度 / 结果查询入口；静默跳过不可操作项 = 缺陷。
  - acceptance.md §2 新增「批量操作三段式验收」（拦截态 / 提交摘要 / 结果卡明细行数 = 实际执行数）；entity-checklist 模板：批量向导 = 一个「弹窗（多步向导）」实体含三步画布；SKILL §五 硬规则第 8 条。
- 流程本体无变化（规则细化，不新增 Step）。

## v2.2.13（2026-12-18）
- **新增高保真验收三道闸（2026-12-18 PersonaOps PRD-2026-003 评审事故后固化）**：4 个评审问题同源——高保真阶段验收手段全是静态的（build/console/截图/零溢出），假实现可存活到用户手里、画布控件可被「凭理解重写」降级、PRD 口径可三处都未承载（实案：「下载导入模板」按钮只 `msgApi.success('已下载…')` 无真实下载；范围筛选/空闲层实时计数/预估条三个画布控件被降级成一段 Alert；模板 10 列与 BR-311 勾选顺序白纸黑字写在 PRD 里原型没承载）
- **① 低保真逐标注 diff（正向闸门）**：SKILL.md Step 8 定义——画布每个标注/控件在高保真 DOM 中找到实体落点，**缺一不算完成**，禁止「凭理解重写」把控件降级成文字说明；新模板 `templates/hifi-annotation-checklist-template.md`（画布标注 → 高保真 DOM 落点 → Pass/Fail 销项表，含口径核验栏）
- **② 交互断言（Step-5 最小验收新增）**：每个可点元素逐个点击断言真实效果——下载类监听 download 事件确认真实文件落地（文件名 + 可被 Excel 打开）、弹窗类断言 DOM 出现、提示类断言文案；**`msg.success()` 假实现 = 缺陷，不是完成**；截图是静态手段验不了交互，不许以截图代替点击；`acceptance.md` §2 新增交互断言操作规程（可点元素销项清单 / 四类真实效果判定 / 假实现判定标准，V1 → V1.2）；`accept-snippets.md` 新增 §7 下载断言模板（Python Playwright `expect_download` + CDP `setDownloadBehavior` 变体）
- **③ 口径落点三选一（反方向闸门）**：原型覆盖到的每条 BR / 字段口径必须有明确归属——做成控件 / 做成页面提示 / 留给结果呈现，三选一写进交付说明；口径在 PRD 里存在但三处都没承载 = 遗漏（模板 10 列、BR-311 勾选顺序两案）；SKILL.md 最小验收清单新增两条，与新模板口径核验栏同源
- 文档：新增 `docs/flow/flow-v2.2.13.md` + 索引加行 + README / HTML 标注 v2.2.13；流程本体变化：Step 8 双验收定义扩展为三道闸；指纹 → 492ec76f97be

## v2.2.12（2026-12-17）
- **新增「细节形态拍板卡」闸门（防 AI 越权定稿产品决策细节）**：`readiness.md` §三新增拍板卡条（优先于 A）——筛选字段清单/控件类型/用户可见文案措辞/默认值四类是产品决策，规范条款只约束形态与行为，原文未明确的一律列拍板卡（项目\|推荐\|备选\|依据）交用户，不得按 A 自主定稿，未答复画占位标〈待拍板〉（实案：筛选区 3 项+下拉框+技术词 placeholder AI 自主定稿 → 口径不符四载体全返工）
- **编排接入**：`workflow.md` Step 3 产物加《细节形态拍板卡》+ 闸门加「拍板卡逐项有结论，未答复项不进 Step 4」；`orchestration.md` §3.2 任务书禁止事项加⑦；单工序 `wireframe.md` §0.5 加第 4 项（拍板卡随框架确认同轮交）
- **用户可见文案禁技术词**：`list-ux-rules.md` §10.1 明确黑名单（匹配方式/索引/ID 结构/协议名/接口字段名）；`spec-acceptance.md` §3 验收红线加对应 Fail 项
- **口径变更扫非画布区 + 废止词表**：`wireframe.md` §3 加第 5 条——同步检查必须含图例/角标/版本说明头/页脚注释，旧口径关键词登记 `reports/deprecated-words.md` 供终扫 grep（实案：图例 10 残留已废止「列设置」说明）
- **动态数据相对断言**：`acceptance.md` §2 禁写死绝对行数（实案：写死 00773=7 行被前置用例改数据后随机挂）；`accept-snippets.md` 新增 §6 相对断言两测法片段
- 文档：新增 `docs/flow/flow-v2.2.12.md` + 索引加行 + README / HTML 标注 v2.2.12；流程本体变化：Step 3 产物与闸门扩展（拍板卡）；指纹 → 4f7a7642eda3

## v2.2.11（2026-12-16）
- **新增「交互实体清单」闸门（防弹窗/提示层/抽屉漏画）**：PRD 模块 10 的《交互实体清单》（编号 / 类型 / 名称 / 触发入口 / 原型文件 / 状态）成为低保真硬输入与销项表——四类实体：页面 / 弹窗 / 提示层 / 侧滑抽屉。`wireframe.md` 新增 §0.6：无表/漏列先回上游补表不猜；逐行落到 `文件#画布N`；弹窗需含标题/内容/底栏禁用可用态/关闭入口，多步弹窗按步骤画；「标注里提到编号」不算已画；「无原型+原因」原因须经用户确认
- **结构与交付按实体**：`wireframe.md` §1 按实体各出结构清单；§5.1 三件套 → 四件套（新增《交互实体销项表》，模板 `templates/entity-checklist-template.md`）；§6 状态派生按实体逐行（弹窗/抽屉特殊态不得跳过）
- **编排与就绪接入**：`workflow.md` Step 0/1/3/4/5/6/7 + 降级表 + 纪律 6；`readiness.md` 维度 A / §二 验证项 / 报告 / 纪律 4；`orchestration.md` §一·7 / 公共资产 / 任务书 / 回收机械检查 / 核对第一步 / 结构级定义；`batch-plan-template.md` / `lofi-report-template.md` 加实体销项；`SKILL.md` description / 流程图 / 单工序入口 / 闸门段 / 工序地图同步；`bin/cli.mjs` check 断言新模板
- 文档：新增 `docs/flow/flow-v2.2.11.md` + 索引加行 + README / HTML 标注 v2.2.11；流程本体新增 Step 0/1 交互实体清单闸门，Step 5 先实体销项；指纹 → 1528d87182b5

## v2.2.10（2026-12-16）
- `list-ux-rules.md` §4.4 冻结列措辞改硬：去掉「通常 1~3 列」，明确**不写死列数**（按能认出一行为准；只冻系统 ID = 返工点）；列组范围**必须经用户确认**并写进结构清单
- 维护：`.github/workflows/check.yml` 升级 `actions/checkout@v5`、`actions/setup-node@v5`、node 20 → 22（消除 Node.js 20 deprecated 警告）
- 文档：新增 `docs/flow/flow-v2.2.10.md` + 索引加行 + README / HTML 标注 v2.2.10；流程本体无变化；指纹 → c77fc110d77f

## v2.2.9（2026-12-16）
- **状态派生补设计原则「按需查看，不平铺」**：`wireframe.md` §6 新增原则块——《状态清单》一行一条（不铺开触发条件 / 条款，用户点名再展开）；状态派生页改「状态入口切换」，一次只显示当前选中的一个状态（默认正常态 / 首个适用），不并排或纵向堆叠所有状态；截图记默认视图（含状态入口），用户点名状态再补截并加状态后缀（`-empty` / `-overlong`）
- `list-ux-rules.md` §1 新增第 6 条「按需呈现（渐进披露）」：默认只展示当前焦点信息，说明 / 原因 / 全文走 hover 或点击展开，不同时把多种状态摊在一屏
- `workflow.md` Step 7 动作、`SKILL.md` 状态派生段同步按需口径
- 文档：新增 `docs/flow/flow-v2.2.9.md` + 索引加行 + README / HTML 标注 v2.2.9；流程本体无变化；指纹 → 2e642435eeba

## v2.2.8（2026-12-16）
- **新增流程「状态派生」（基础原型确认后、定稿/高保真之前）**：`wireframe.md` 新增 §6——按 §6.1 六类状态逐页出《状态清单》（数据缺失 / 数据超长 / 加载与失败 / 数量边界 / 校验与受限 / 徽标与反馈；适用画、不适用写理由）→ 画状态派生页 `lofi-<页面>-states.html` + 同名截图（沿用已确认骨架，只换状态不改结构）→ 用户确认；有切片时先取切片 §2 异常边界 + §3 Then，再按六类补全缺项
- **编排接入**：`workflow.md` Step 6 闸门标注「= 基础原型确认」，Step 7 改为「状态派生 + 低保真定稿」（状态清单 / 状态页 / 定稿 三闸门）；降级表单工序行补 A+ 状态派生，用户已有线框行补「未确认先确认并补 §6」
- **单工序 / 工序地图**：`SKILL.md` 主流程图、无切片分支、工序地图（新增 A+ 状态派生行）、description（触发词加状态派生 / 空态 / 超长态）同步；新增「状态派生」段
- 文档：新增 `docs/flow/flow-v2.2.8.md`（本版流程变更图）+ 索引加行 + README 总图 / HTML 快照更新到 v2.2.8；流程本体自 v2.2.4 首次变化；skill 文本指纹 → 5d05c25848f6

## v2.2.7（2026-12-16）
- **GitHub Actions 启用**：`docs/ci/check.yml` 移入 `.github/workflows/check.yml`，push main / PR / 手动触发自动跑 `node bin/cli.mjs check`（补「没人手动跑 check」的缺口）。先决：gh token 加 `workflow` scope（设备码授权 `https://github.com/login/device`）
- **本地 pre-push hook**：`.githooks/pre-push`（`git config core.hooksPath .githooks`，本仓库已配）—— `git push` 前自动跑 `check`，失败阻止推送；与 CI 并存
- 本轮未动 skill 运行文本，流程本体同 v2.2.4（指纹仍 37b761369b72）

## v2.2.6（2026-12-15）
- **流程图留存加固：防「改了没升版」**（本轮不改 skill 运行文本，流程本体无变化）：`check` 新增 **skill 文本指纹锁** —— 指纹 = `skills/ui-prototype/`（除 `CHANGELOG.md`）全部文件排序拼接的 sha256 前 12 位；最新版本快照元信息表必须写 `skill 文本指纹` 行，磁盘指纹 ≠ 记录 → check 失败并提示走发版流程（升版 + 新建快照 + 索引/README/HTML 同步）。新增 `node bin/cli.mjs fingerprint` 打印当前指纹
- **HTML 版版本断言**：`check` 断言 `docs/flow/flow-current.html` 含「当前快照 v<最新版本>」（此前只查文件存在，HTML 里的版本胶囊手写漏改不拦）
- **GitHub Actions（v2.2.7 已启用）**：workflow 文件现位于 `.github/workflows/check.yml`，push main / PR 自动跑 `node bin/cli.mjs check`（补「没人手动跑 check」的缺口）。启用：`gh auth refresh -s workflow`（浏览器确认一次）→ `mkdir -p .github/workflows && git mv docs/ci/check.yml .github/workflows/check.yml` → 提交推送（本机 token 缺 `workflow` scope 时 GitHub 直接拒收 `.github/workflows/` 路径）
- `docs/flow/README.md` §二 元信息必填项加「skill 文本指纹」、§三 维护规则补三条（指纹锁 / HTML 标注 / CI）

## v2.2.5（2026-12-15）
- **流程图版本留存机制**（本轮只动仓库文档与工具，不改 skill 运行流程）：新增 `docs/flow/` —— 索引 `README.md`（时间线：版本/日期/类型/一句话增量/快照）+ 每版一份 `flow-v<版本>.md` 快照（⓪元信息 / ①本版增量 新增·变化·移除三列 / ②图 / ③细节表），起点基线 = `flow-v2.2.3.md`（8 步编排 + 单工序双闸门 + A/B/C + 冻结列 + 命名归档 现状全图，细枝末节全展开），v2.2.4 快照记本版 8 处细节对齐的增量（新增 3 · 变化 5），更早（v1.0.0~v2.2.2）不回填
- **README 加「工作流程图」节**：内嵌当前 Mermaid 总图（入口判定 / 8 步带闸门 / 单工序双闸门 / 工序地图）+ `当前流程图快照：v<版本>` 标注 + 指向 `docs/flow/` 与 HTML 增强版 `docs/flow/flow-current.html`（自包含、可打印、细枝末节全展开）
- **`check` 加流程图断言**：索引版本 ∈ CHANGELOG；起点（v2.2.3）起 CHANGELOG **每个**版本必须有索引行 + 快照文件（没变就写一行沿用）；索引第一行 = CHANGELOG 顶部版本 = README 标注版本；须有 flow-current.html —— 漏写快照直接 check 失败
- **发版流程加「写本版快照」一步**（在 mirror 之前）；git tag 从 v2.2.3 起打：`v2.2.4` / `v2.2.5`（v2.2.3 一并补）

## v2.2.4（2026-12-15）
- **规则文本对齐（改本次新规则带出的 3 处矛盾/缺口）**：`page-templates.md` 复杂表格四件套「sticky 首列」→「sticky 行识别列组（首列到能认出一行的名称列）」，与 list-ux-rules §4.4 一致；`orchestration.md` §二 落盘结构补 `screenshots/` 目录（之前只有 lofi/reports/hifi，U6 的截图归档在编排模式下无处落）；`workflow.md` 降级表单工序行补上框架确认闸门与对照表两步（只读 workflow.md 不再漏闸门）
- **待确认口径对齐**：`workflow.md` Step 1/3/6 三处「待确认要点」统一加「按 readiness.md §三 分 A/B/C」；`orchestration.md` §3.2 任务书交付行从「英文文件名」改为与 wireframe.md §5.1 同一口径（`lofi-<页面名>.html` + 同名 `screenshots/<页面名>.png` + 分级待确认要点）
- **消除撞词**：`orchestration.md` §4.2 「分级处置」改名「**核对结果**处置分级（不许一刀切重开）」并加一行说明：它是核对结果（小缺口/结构级/切片矛盾）的修法，与 readiness.md §三「待确认点分级 A/B/C」是两套东西；§一·1 的 B0 「最先确认口径」标注「对应单工序的框架确认（wireframe.md §0.5）」
- **发版流程修正**：旧写法「`check`（含镜像断言）→ 镜像」自相矛盾（镜像一漂就必失败），改为「**mirror → check → push**」；`bin/cli.mjs` 新增 `mirror` 子命令（skills/ → .agents/，.claude 是 junction 自动跟随），check 的漂移提示也改成「改完跑 mirror」（上一版就是漏了镜像步骤导致发出去的包与仓库不一致）
- **`.gitattributes` 锁 LF**（`* text=auto eol=lf`）：之前 `core.autocrlf=true` 下 42 个文件在 git status 里永远显示已修改、实际零内容差异，靠 numstat 才能把真改动挑出来提交（噪声掩盖真改动）

## v2.2.3（2026-12-15）
- **U1 开画前出「结构 × 规范」对照表**（真实案例回灌：首版线框画完 2 分钟才拿 list-ux-rules 对照，查出 11 个待确认点后重画两轮）。wireframe.md §0 第 1 条改为两层基准——项目自有规范（有则优先）+ `references/list-ux-rules.md`（始终适用）；§1 结构清单表加「规范条款」列，并新增「规范补全项」（编号「补 N」，一行一条款）；**对照表出齐之前不写一行 HTML**
- **U2 待确认点分 A/B/C 三级**：readiness.md 新增 §三 分级表（原 §三/§四 顺延为 §四/§五）——A 规范已定 PRD 未写 = 不问，B 两边冲突 = PRD 优先知会，C 两边都没定 = 开画前单独一轮问。结构级优先于 A（如超管加归属列，§4.7 有条款但改列集合仍归 C）；并补一个漏判（回放验证时发现）：PRD 有、规范无条款的不算分歧，不进差异知会（首例 README 就把「登录页不做记住我」当冲突列，规范侧只能写「—」）。wireframe.md §5.2 同步交付清单写法；判定记号与纪律 2 收紧为「A 级不许交用户拍板、C 级不许拖到交付时才问」
- **U3 单工序加「框架确认」闸门**：SKILL.md §〇 单工序分支增加入模式 A 前的五问闸门（一级菜单与本期范围 / 子菜单 / 顶栏元素 / 导航可否收起 / 表格横滚与固定列范围）；wireframe.md 新增 §0.5 框架确认（五问粒度表 + 系统框架作为第一个交付物 + 与 C 级合并同一轮）。单工序没有 B0 公共底座批次兜框架口径，这是首例两轮之后才补菜单结构与固定列的直接原因
- **U4 冻结列条款写清楚冻到哪**：list-ux-rules.md §4.4 由「主列与操作列冻结」改为「左侧冻结行识别列组（首列到能认出一行的名称列，通常 1~3 列）+ 右侧冻结操作列 + 中间横向滚动」，列组范围进结构清单并经用户确认（首例单冻系统账号 ID 认不出一行，用户最终定到「用户名」）
- **U6 线框与截图命名、归档写死**：wireframe.md §5.1 交付三件套——`lofi-<页面>.html` + 同名 `.png`，放 `prototype/` 与 `prototype/screenshots/`，中文页面名只进 README 对照表；截图必须主动归档（工具默认落在自己目录，不挪即等于没交付）

## v2.2.2（2026-12-14）
- **标注悬浮说明**：页内编号圆标 hover 弹出该编号的图例文案（条款号 + 规则）。实现固定为「文案只写在图例一处，`<script>` 按编号自动读取填 `data-tip`」，禁止页内手写文案（两处写=漂移源）。图例圆标不加 tip
- 右侧 1/3 画布内的圆标弹层自动向左展开（`.tip-left`），避免弹层溢出画布右边界被裁——实测列头 8/9/10 与分页 12 全在右侧，不处理必踩
- wireframe.md §3 新增第 4 条规则；自检清单加「每个页内圆标 hover 都能弹出对应图例文案」（弹不出=编号与图例对不上）
- 模板 wireframe-list.html 内置 CSS + 10 行脚本，原样复制禁改值；浏览器实测 13/13 圆标全部匹配、图例零误加

## v2.2.1（2026-12-14）
- **无切片两分支判定**（真实案例回灌）：无切片不再默认引导跑能力五。读 PRD 当前状态/等级/功能点数判分支——已基线且功能点 > 5 = 该拆没拆 → 引导；未基线 / ≤ 5 / L1 = 本来不拆 → 直接单工序（输入 PRD 模块 10 页面清单，A → D），线框回挂模块 10 随 PRD 评审。默认落位 PRD 工作区 `prototype/`（用户确认）
- **找切片纪律**：切片只认用户显式目录与迭代目录 `specs/` 两处来源；禁止全工作区扫 `REQ-*`（命名撞车，旧体系同名文件冒充切片污染判断）
- 修正 v2.2.0 后的目录漂移：v2.2.0 收尾改动误改在 .agents/ 产物目录（.claude/ 是它的 junction），未进唯一编辑点 skills/；本版同步回正，并把 `uip install` 路径的缺失一并补齐
- `uip check` 新增镜像一致性断言：skills/ 与 .agents/ 内容漂移（去 CR 比）即失败并点名文件，防再次改错目录
- CHANGELOG 头部发版命令修正为 `node bin/cli.mjs check`

## v2.2.0（2026-12-14）
- **拆解能力移除**：模式 B（拆解）整段删除，spec-breakdown.md 重构为 **spec-acceptance.md**（纯切片消费 + 规则验收）；templates/REQ-template.md 删除
- 拆解唯一权威归 prd-workspace skill 能力五（AC/BR 追溯 + 覆盖率门禁）；无切片输入时**不兑底**，引导用户先跑 prd-workspace 拆解
- SKILL.md description 触发词移除「需求拆解/验收点」；工序地图删 B 行；workflow.md 降级表、orchestration.md 引用、cli.mjs check 清单同步
- 单向依赖落定：ui-prototype 只消费切片与验收，不再保留拆解副本，无需防漂移同步

## v2.1.1（2026-12-14）
- **拆解主从引用落定**：spec-breakdown.md 头部声明主从关系——拆解权威在 prd-workspace skill 能力五（AC/BR 追溯 + 覆盖率门禁），有 requirements/ 切片时模式 B 不启用；REQ-template.md 标注与 slice-template v1.0 结构同构
- 两份拆解规范防漂移纪律入档：任一演进需同步另一份

## v2.1.0（2026-12-14）
- **安装形态升级为 npm 包**（对齐 prd-workspace-my）：package.json + bin/cli.mjs（命令名 uip）；skills/sync-skill.mjs 移入 bin/ 并扩展
- 支持 npx ui-prototype-my install / npm i -g + uip 命令；--target pi|claude 切换目标 agent，--dir 自定义目录
- 保留并增强原有能力：check 前置自检（新增 package.json 与 CHANGELOG 版本一致性校验）、镜像安装 + 自动备份 + rollback
- files 白名单：仅 bin/ + skills/ui-prototype/ + README.md 入包，examples/ provenance/ 不随包发布

## v2.0.0（2026-12-14）
- **流程重构：从模式合集到全流程编排引擎**。新增 references/workflow.md（8 步主流程：接收切片→就绪判定→缺口沟通→分组排序→派发低保真→汇总核对→用户审核→定稿→高保真双验收，每步带闸门）
- 新增 references/readiness.md：原型就绪标准 v1（六维检查单 A-F + 低保真/高保真验证项区分表 + 判定报告格式）
- 新增 references/orchestration.md：分组排序规则（全局片→B0底座/页面聚合/跨页依赖/单批≤12片）、多 agent 派发纪律（公共资产包先行/任务书格式/并发≤4）、汇总核对分级处置（直修/重开/切片矛盾回 Step 2）
- **职责边界变化：拆解归上游 PRD workspace**，模式 B 降级为兑底（有切片输入时跳过）；spec-breakdown.md 头部同步
- SKILL.md 入口重构：工作流地图 → 主流程图 + 工序地图双层；description 增加分片/批次派发触发词
- wireframe.md 新增「分片输入模式」节（编排派发场景）；新增 templates/batch-plan-template.md、lofi-report-template.md

## v1.4.0（2026-12-14）
- 收编 ToB SaaS 通用交互规范 → references/list-ux-rules.md（体验层规则源：空值/空态/筛选/排序/分页/批量/动作五步/文案口径），模式 B/C 拆解验收默认用它
- 列表页全链路实例收进 examples/list-page/（模式 A 线框 + 45 REQ specs + 原型 demo），工程自闭环，provenance 不再指向仓外目录
- SKILL.md：工作流地图挂规则源说明；五层地图⑤体验层挂 list-ux-rules.md；sync-skill check 清单同步扩充

## v1.3.0（2026-12-14）
- 收编模式 A/B/C：SKILL.md 新增「工作流地图」（A 线框 → B 拆解 → D 高保真 → C 规则验收 + E UI 验收）；新增 references/wireframe.md、references/spec-breakdown.md、scripts/check-specs.mjs、templates/REQ-template.md、templates/wireframe-list.html
- 工程化整理：skill 本体与示例（examples/prototype-ui5）、收编母本（provenance/）分层；全部 provenance 路径修正到新仓结构（旧 Desktop\主页详情页\ 路径失效）
- 从全局安装版回灌 12-14 直接新增的模式 A/B/C 能力，本地重新成为唯一编辑点

## v1.2.1（2026-12-10）
- 结构校准到官方标准（agentskills.io + anthropics/skills ★206k）：tokens-mother.js 从 references/ 移到 assets/（官方语义：references=按需读的文档，assets=被复制使用的模板/数据）；push 时排除 CHANGELOG.md（开发仓元数据不进安装目录）；目录名/frontmatter/一层引用链/渐进披露均符合官方规范

## v1.2.0（2026-12-10）
- 自包含化：收编《验收流程.md》→ references/acceptance.md、tokens.js 快照 → tokens-mother.js、check-style.mjs → scripts/；全部外部路径引用降级为 provenance（非依赖）
- SKILL.md 新增「五层地图」节（①内容②结构③样式④组件⑤体验，需求对号入座）
- page-templates.md 新增内容层规范（数据分离原则）与 UX 规范 8 原则表；补收六类查询条件框/重置自动查询/批量生命周期

## v1.1.0（2026-12-10）
- 机械保障层：新增 scripts/check-style.mjs（裸颜色/裸 z-index/裸时长/表格缺 scroll.x/nowrap 缺 minWidth，行尾 // token-ok 豁免）
- SKILL.md 新增硬规则 0「写前必读」与最小验收顺序（build → check-style → reload → console → 截图 → 溢出断言）
- 新增 references/accept-snippets.md（五段现成断言脚本）

## v1.0.0（2026-12-10）
- skill 初建：SKILL.md 主入口（单主库+SKINS 风格档四层差异体系）+ references/linear-tokens.md（Linear 官方实测值 + 五档参数对照表）+ references/page-templates.md（列表页/社媒详情页/ARTEX 任务详情页三类骨架）
