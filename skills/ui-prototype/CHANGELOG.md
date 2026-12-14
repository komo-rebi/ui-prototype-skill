# ui-prototype skill · CHANGELOG

> 本地开发版（唯一编辑点）：`Desktop/原型设计/skills/ui-prototype/`
> 全局安装版（部署产物）：`~/.pi/agent/skills/ui-prototype/`
> 发版流程：改 skills/ui-prototype/（唯一编辑点）→ `node bin/cli.mjs check`（含镜像一致性断言）→ 镜像到 .agents/（.claude 是它的 junction）→ `push` → pi 新会话实测 → 满意收工 / `rollback`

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
