---
name: ui-prototype
description: UI 原型工程方法论与 tokens 体系。用户提供需求分片/REQ 切片清单时，按 8 步主流程编排做原型（就绪判定→分组→多agent派发低保真→逐片核对→用户审核→状态派生→定稿→高保真）；做页面 demo/原型（列表页/详情页）、多风格档对比（Linear/Stripe/Notion/antd）、复刻某产品设计风格、维护 tokens.js 风格体系、页面验收与截图验证时使用。画低保真线框图/原型草图/页面布局示意时使用；按 PRD 模块 10《交互实体清单》逐行覆盖页面、弹窗、提示层、侧滑抽屉与多步弹窗流程时使用；基础原型确认后派生各状态页（数据缺失、数据超长、加载失败、数量边界、校验失败、确认反馈等状态变体）时使用；用户说「检查这个页面是否符合规则」「按规范验收」「对照 REQ 打勾」时使用。涉及原型、风格档、tokens、设计规范、Linear 风格、复刻、列表页、详情页、线框、低保真、弹窗、提示层、抽屉、交互实体清单、状态派生、空态、超长态、规则验收、验收报告、分片、批次派发时使用。
---

# UI 原型工程 · 操作手册

**本 skill 自包含**：所有规范/参数/模板/脚本均内嵌在 skill 目录内（references/ + templates/ + scripts/），不依赖外部路径。

参考工程（仅 provenance，非依赖）：本仓 `examples/prototype-ui5`（Vite + React + antd 6 单主库，模式 D 高保真实例），母本 tokens 快照收在 `assets/tokens-mother.js`——新工程复制它起步，演进后的活源码以目标项目 tokens.js 为准。
全链路实例：本仓 `examples/list-page`（线框 + 45 REQ specs + 原型 demo，列表页首例；拆解方法已迁至 prd-workspace skill）——新项目参照它的 spec 粒度与线框标注法。

模式 C 的规则源默认用 `references/list-ux-rules.md`（ToB SaaS 通用交互规范）；项目自有规范可替换，规则源必须含强制级别语义。

## 〇·序、主流程与工序地图

### 主流程（默认，输入 = 原子切片清单）

用户提供一批需求分片（PRD workspace 原子切片 REQ-*.md）时，走 **8 步编排主流程**——权威定义见 `references/workflow.md`：

```
Step 0 接收切片+交互实体清单 → 1 就绪判定(readiness.md) → 2 缺口沟通循环(不达标时)
→ 3 分组排序+待办清单(orchestration.md，交互实体分配到批) → 4 派发低保真(≤4 agent, wireframe.md)
→ 5 汇总核对(先实体销项 0 漏再逐片核) → 6 用户审核 → 7 状态派生+定稿(按实体逐行；口径变更回灌规则源)
→ 8 高保真+双验收（①低保真逐标注 diff：画布每个标注/控件在高保真 DOM 中找到实体落点，缺一不算完成——禁止「凭理解重写」把控件降级成文字说明；②Step-5 最小验收含交互断言）
```

每步有闸门，未过闸门不进下一步。**拆解不归本 skill**：无切片输入时不拆解，本 skill 只消费。

**找切片纪律**：切片只认两个来源——① 用户显式给出的切片目录；② PRD 工作区对应迭代目录内的 `specs/`（`requirements/PRD-YYYY-NNN-*/specs/`，能力五固定产出位置）。只查这两处；**找不到时不全工作区扫 `REQ-*`**——REQ-* 命名撞车（HB需求库/需求池等旧体系同名文件），扫出的干扰项只会污染判断。

**无切片的两分支判定**（读 PRD 文件当前字段判，不凭记忆）：

| 判据 | 含义 | 动作 |
|---|---|---|
| PRD 状态 = 已发布（基线）**且** 预计功能点 > 5（L2 阈值） | 该拆但没拆 | 一句话引导跑 prd-workspace 能力五 |
| 未基线 / 功能点 ≤ 5 / L1 等级 | 能力五本来就不会产出切片，引导 = 死路 | **不引导**，走单工序模式：输入 = PRD 模块 10《交互实体清单》（页面 / 弹窗 / 提示层 / 侧滑抽屉；无表或漏列先补表，不凭正文猜）→ 过交互实体清单闸门（`wireframe.md` §0.6）→ A 低保真（逐实体出画布）→ 用户确认基础原型 → A+ 状态派生（`wireframe.md` §6，按实体逐行）→ D 高保真；交付《交互实体销项表》回挂模块 10 清单，随 PRD 一同评审（能力五第 6 条允许） |

单工序默认落位：PRD 工作区 `prototype/`（自包含，不碰代码仓其他目录），落位需用户确认。

**进模式 A 之前先过「交互实体清单」闸门**（`references/wireframe.md` §0.6）：PRD 模块 10 必须有一张《交互实体清单》（编号 / 类型 / 名称 / 原型文件 / 状态；触发入口取对应实体小节），四类实体全列：**页面、弹窗、提示层（PRD 也写「弹层」：小弹层/浮层/轻提示）、侧滑抽屉**。逐行过：状态「待核对」按「待补」处理，全部进入本次画布任务并写清 `文件#画布N`；「无原型（原因）」写清原因并经用户确认；缺表/正文提到对象但清单漏列 → 不退让、不猜，回 prd-workspace 在模块 10 补表。弹窗必须有自己画布（标题/内容/底栏禁用可用态/关闭入口），多步弹窗流程按步骤画；**「标注里提编号」不算已画**。这张表同时是 Step 5 与交付的《交互实体销项表》（`templates/entity-checklist-template.md`），逐行销项 0 漏才算交付。

**进模式 A 之前先过「框架确认」闸门**（`references/wireframe.md` §0.5）：一次问完五项——① 一级菜单与本期做哪几个 ② 有无子菜单 ③ 顶栏元素 ④ 导航能否收起 ⑤ 表格是否横向滚动、固定列范围。框架确认通过后再出结构清单，系统框架线框作为第一个交付物。单工序没有 B0 公共底座批次兜框架口径，不过闸门 = 拿页面线框试罐框架（实测两轮后补菜单与固定列）。

**状态派生（基础原型确认后，进高保真前必过）**（`references/wireframe.md` §6）：基础原型（低保真）经用户确认后，按交互实体逐行（页面 / 弹窗 / 提示层 / 抽屉各一节）按六类状态出《状态清单》（数据缺失 / 数据超长 / 加载与失败 / 数量边界 / 校验与受限 / 徽标与反馈；适用项画、不适用写理由；弹窗/抽屉的特殊态不得跳过）→ 画状态派生页 `lofi-<实体或页面>-states.html` + 同名截图（只换状态不改结构）→ 用户确认后再定稿 / 进高保真。编排模式即 Step 7，单工序即 A+。**按需查看、不平铺**（`list-ux-rules.md` §1 第 6 条）：清单一行一条，要细节再展开；状态页用状态入口切换，一次只显示用户当前关注的一个状态。

### 工序地图（单工序直接触发时用）

| 模式 | 触发词 | 手册 | 产物 |
|---|---|---|---|
| **A 低保真线框** | 画线框图 / 低保真 / 原型草图 / 布局示意 / 弹窗 / 提示层 / 抽屉 | `references/wireframe.md` | 灰度 HTML 线框（页面 + 弹窗/提示层/抽屉，逐实体） + 规范条款标注 + 截图 + 《交互实体销项表》 |
| **A+ 状态派生** | 基础原型确认后 / 补状态页 / 缺失 超长 等状态 | `references/wireframe.md` §6 | 《状态清单》+ `lofi-<页面>-states.html` + 同名截图 |
| **C 规则验收** | 检查这个页面是否符合规则 / 按 spec 逐条打勾 | `references/spec-acceptance.md` §2-§4 | 《规则符合性验收报告》（逐条 Pass/Fail + 证据） |
| **D 高保真实现** | 做页面 / 原型工程 / 复刻风格 | 本文 §〇-§七（五层地图往下读） | 原型工程 |
| **E UI 验收** | 验收原型 / 对齐检查 / 像素 diff | `references/acceptance.md` | 《UI 验收报告》（功能/几何/像素级） |

模式 C 与 E 分工：C 管交互规则与文案的行为符合性（BDD 断言），E 管视觉/几何/像素——高保真交付双跑。

**切片来源与拆解边界**：切片（REQ-*.md 三段式）一律由 prd-workspace skill 能力五产出。用户说「拆解需求 / 出验收点 / 生成 specs」时：**不自行拆解**，指引用户先跑 prd-workspace 拆解（有 AC/BR 追溯与覆盖率门禁），拿到切片后回本 skill 消费。

## 〇、五层地图（需求对号入座，规范逐层落位）

一张页面 = 五层各司其职。接到需求先判断属于哪层，再查对应规范：

| 层 | 是什么 | 本 skill 落位 | 覆盖 |
|---|---|---|---|
| ① 内容层 | 信息本身：字段/文案/mock 数据 | `references/page-templates.md` 各骨架的字段清单 + 数据分离原则 | ✅ |
| ② 结构层 | 语义+布局：分栏/优先级/导航层级 | `references/page-templates.md` 三类骨架 + 框架布局 | ✅ |
| ③ 样式层 | Design Tokens：颜色/字排印/间距/圆角/阴影 | SKINS 体系 + `linear-tokens.md` 五档参数表 + `assets/tokens-mother.js` 快照 + check-style.mjs | ✅✅ 最深 |
| ④ 组件层 | 行为（antd 内置）+ 形态（SKINS 第 4 层差异） | SKINS 第 4 层 + 组件选型按 antd 默认；形态/结构创新（玻璃拟态/Bento）= 层 3/4 备选 | ✅ 创新备选 |
| ⑤ 体验层 | UX：反馈及时/步数最少/容错——贯穿②③④ | `page-templates.md` 尾部「UX 规范」节 + `list-ux-rules.md` 交互行为规则（空值/空态/批量/确认/文案口径） | ✅ |

「好看是纪律，丑是失序」：纪律的代码化 = check-style.mjs；「新颖靠形态冒险+结构重组」：属创新范畴，默认不启用（保持克制的五档基线），需新风格时走新档位 checklist。

## 一、核心体系：单主库 + 风格档（四层差异）

**不引入多 UI 库对比**（MUI/Mantine/HeroUI 已清理）——一个 antd 主库 + `SKINS` 风格档，档间差异覆盖**四层**才有可感知区别：

| 层 | 字段 | 说明 |
|---|---|---|
| 1 色彩 | `ui.*` 全套 + antd token 色系 | 底色阶梯/边框/文字阶/渐变 |
| 2 字排印 | `typo: { ls, titleW, strongW, bodyW, lh }` | 可变字重 510/590/680、正负字距、行高 |
| 3 密度 | `densityTweak: { controlHeight, tableFontSize, cellPad, cardPadding, blockGap }` | 控件高/表格字号/单元格内边距/卡片内边距/块间距 |
| 4 组件形态 | antd `components.{Card,Table,Tabs,Tag,Button,Statistic}` | 圆角/阴影/边框透明度/按钮形态（如胶囊 999px） |

只换第 1 层 = 用户看不出区别（实测结论：简单页面撑不起差异，要拿复杂业务页——表格+徽标+进度条+树+消息流——验证档间差异）。

## 二、tokens.js 结构速查

```js
SKINS[key] = { key, label, dark, desc, typo, densityTweak, antd: {algorithm, token, components}, ui }
SKIN_ORDER = ['linear', 'linearLight', 'stripe', 'notion', 'classic']   // 顶栏渲染顺序
```

- `ui` 固定 32 字段（pageBg/pageText/headerBg/headerBorder/headerTitle/headerDim/headerChipBg/headerChipFg/headerChipActiveBg/headerChipActiveFg/headerPageActiveBg/headerPageActiveFg/footerBg/footerFg/footerStrong/avatarRing/coverHeroFg/coverPlaceholder/gridTileBg/videoBadgeBg/videoBadgeFg/gradHero/gradCover1/gradCover2/panelBg/panelBorder/dashBorder/primaryText/primaryLight/primaryBorder/textSecondary/textMuted）——**新增档位必须齐 32 字段**
- `SEMANTIC` = `{ success|warning|danger|info: { base, bg } }`（无 main/light/chip 键，别编造）
- `makeStatusSet(dark)` 生成各档状态徽标色；`DENSITY = { content, ops }` 两套密度（内容页松/运营页紧：容器 1100 vs 1440、圆角 16 vs 8、控件 36 vs 32）
- 工程约束导出：`EASING`（4 条缓动）、`DURATION`（0.1s/0.25s）、`LAYER`（z-index 8 层预分配）、`SURFACE`（dark/light 四级表面阶梯）
- App.jsx 路由：hash 直达（`#<skin>/<page>`）+ **hashchange 监听** + body 背景跟随 skinKey 的 useEffect

## 三、五档风格参数（详表见 references/linear-tokens.md）

| 档 | 关键特征 |
|---|---|
| Linear Dark | `#010102` 近黑微蓝底 · 面板 #0f1011 · 紫只 CTA/焦点/链接 · 轻字重 590/510 · 主按钮胶囊 9999px · 阴影极淡 9% alpha |
| Linear Light | 白底灰面板 #f7f8fa · 细边框 #e9eaee · 同款轻字重排印（亮色下才可感知与 Stripe 的差异） |
| Stripe Light | 强字重对比 700/600 · 紧凑（控件 32/圆角 4）· 冷灰文字阶 · 超浅阴影 —— **用户拍板最佳基准，勿动** |
| Notion Warm | 暖灰阶 · 标题 680/强调 600 · 行高 1.65 · 卡片 20 · 控件 32 |
| antd 经典 | 对照基线 · 现代化：圆角 8/10 + 卡片轻阴影 + 柔边框 #eef0f3 |

## 四、页面骨架（详版见 references/page-templates.md）

- **列表页**：左分组统计（200px）+ 右侧[筛选一行 → Tab 统计 → 工具条 → 紧凑表格 → 分页]；状态四色徽标 + 进度条 + 等宽 ID + 行内操作≤3
- **社媒详情页**：封面横幅(16:6)+头像叠加+名称/简介/统计 → Tab → 左信息栏 + 右内容卡流
- **任务详情页（ARTEX 型）**：顶栏[返回+标题+ID 徽标+状态徽标+操作] → 10 Tab → 左会话树(分组+状态点+等宽编号+token 统计) + 右消息流(AI 卡+工具折叠块+用户气泡) + 底部 @引用输入框

## 五、硬规则（违反必返工，全部实测踩过）

0. **写前必读**：新建页面前先 read 一个同类页面文件（抄骨架）+ 对应 references 骨架模板；勿凭想象从零写
1. **flex 子项默认 `min-width:auto` 不收缩**：`nowrap + ellipsis` 的 flex 子项必须加 `minWidth: 0`，否则长文本撑爆页面（397px 溢出实案）；`flex:1` 的侧栏/内容列同样要 `minWidth: 0`
2. **antd Table 列宽总和 > 容器不压缩**：压列宽（合计 ≤1100）+ `scroll={{ x: 1060 }}` 转表格内横滚，页面永不撑爆
3. **用任何 SKINS/UI/SEMANTIC/DENSITY 字段前先 grep tokens.js 实存**——`.chip`/`.groupActiveBg`/`SEMANTIC.error.main`/`UI.dangerText` 四连编造教训；同理列名/表结构禁凭记忆默写
4. **改文件前先 grep/read 核对真实文本再拼 oldText**（edit 失配即整批回滚）
5. **新页面完成的最小验收**（顺序固定）：
   - `npx vite build` → **`node scripts/check-style.mjs` 必须全过**（裸颜色/裸 z-index/裸时长/缺 scroll.x 机械拦截）
   - devtools **显式 reload**（同 document hash 导航不触发 reload，「改了没生效」多为假象）→ console 无报错 → 截图肉眼复核 → 1280 视口逐页零溢出断言（现成脚本见 references/accept-snippets.md）
   - **交互断言（2026-12-18 事故后固化）**：页面里每个可点元素（`<a>`/`<button>`/下载链接/弹窗触发器）必须逐个**点击并断言真实效果**——下载类监听 download 事件确认真实文件落地（文件名 + 可被 Excel 打开），弹窗类断言 DOM 出现，提示类断言文案。**`msg.success()` 假实现 = 缺陷，不是完成**；截图是静态手段，验不了交互，不许以截图代替点击
   - **口径落点三选一（反方向闸门）**：原型覆盖到的每条 BR / 字段口径，必须有明确归属——**做成控件 / 做成页面提示 / 留给结果呈现**，三选一写进交付说明；口径在 PRD 里存在但原型三处都没承载 = 遗漏（模板 10 列、BR-311 勾选顺序两案）
6. 探活 curl 必带 `--noproxy "*"`；preview 端口占用按 PID 清理不按名杀
7. 完整验收走 `references/acceptance.md`（功能/几何/像素三级强度 + 报告模板 + DIFF 归因纪律）
8. **批量操作三段式**（list-ux-rules.md §8，与 PRD 规范包 V1.12 同口径）：选择确认卡（M = 0 拦截、用户点「继续」才进下一步）→ 业务配置（只对可操作项，提交前显条数 + 参数）→ 结果白盒卡（操作对象明细 + 参数 + 逐项结果；异步显「已提交」+ 批次号 + 查询入口）。只弹 toast / 只给条数 / 静默跳过不可操作项 = 返工；验收按 acceptance.md §2「批量操作三段式验收」逐项断言。

## 六、风格合规的机械保障（分层，简单先行）

- **层1 已落**：本 skill 写前必读 + 自检清单（上面硬规则 0/5）
- **层2 已落**：合规检查脚本在本 skill `scripts/check-style.mjs`——**复制到目标项目 `scripts/` 下执行** `node scripts/check-style.mjs`；裸颜色(hex/rgb)/裸 z-index/裸动效时长/表格缺 scroll.x/nowrap 缺 minWidth，违规定位到文件:行；豁免用行尾 `// token-ok`
- **层3 备选（复杂，待频繁出问题再上）**：骨架组件化（布局封进 PageShell/StatusTag/ToolCallBlock，页面只填数据）
- **层4 备选**：黄金截图基准（每档×每类页面留基准图，验收做像素 diff）

## 七、常用命令

```bash
cd examples/prototype-ui5 && npx vite build  # 构建（grep "built" 确认）
nohup npx vite preview --port 8798 > _tmp/preview.log 2>&1 &
curl --noproxy "*" -s -o /dev/null -w "%{http_code}" http://localhost:8798/
```

调试浏览器：devtools MCP 连共享 Chrome（9222），resize 到 1280×900 测溢出；scrapling session 截 fullPage 图（DPR 2，2560 物理像素=1280 CSS）。
