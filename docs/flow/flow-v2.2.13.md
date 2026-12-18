# 流程图快照 · v2.2.13（高保真验收三道闸）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.13 |
| 日期 | 2026-12-18 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.12.md](flow-v2.2.12.md) |
| skill 文本指纹（除 CHANGELOG） | 492ec76f97be |
| 流程本体 | **有变化** —— Step 8「高保真+双验收」定义扩展为三道闸（①低保真逐标注 diff ②最小验收含交互断言 ③口径落点三选一）；验收侧新增交互断言操作规程与 download 断言脚本；新增《高保真逐标注核对表》模板 |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| 🟢 新增 | **三道闸之一·低保真逐标注 diff**（`SKILL.md` Step 8 定义）：画布每个标注/控件在高保真 DOM 中找到实体落点，**缺一不算完成**——禁止「凭理解重写」把控件降级成文字说明（实案：PersonaOps PRD-2026-003 高保真把画布上明摆着的范围筛选常驻一行/空闲层实时计数/预估条三个控件降级成一段 Alert）。新模板 `templates/hifi-annotation-checklist-template.md` 销项（画布标注 → 高保真 DOM 落点 → Pass/Fail） |
| 🟢 新增 | **三道闸之二·交互断言**（`SKILL.md` 最小验收清单 + `acceptance.md` §2 操作规程 + `accept-snippets.md` §7 脚本）：页面里每个可点元素（`<a>`/`<button>`/下载链接/弹窗触发器）必须逐个**点击并断言真实效果**——下载类监听 download 事件确认真实文件落地（文件名 + 可被 Excel 打开），弹窗类断言 DOM 出现，提示类断言文案。**`msg.success()` 假实现 = 缺陷，不是完成**；截图是静态手段，验不了交互，不许以截图代替点击（实案：「下载导入模板」按钮代码是 `msgApi.success('已下载…')` 假实现，无真实下载，截图验收发现不了） |
| 🟢 新增 | **三道闸之三·口径落点三选一（反方向闸门）**（`SKILL.md` 最小验收清单）：原型覆盖到的每条 BR / 字段口径必须有明确归属——**做成控件 / 做成页面提示 / 留给结果呈现**，三选一写进交付说明；口径在 PRD 里存在但原型三处都没承载 = 遗漏（实案：模板 10 列、BR-311「按用户勾选顺序」都白纸黑字写在 PRD 里，原型没承载） |
| 🟢 新增 | `templates/hifi-annotation-checklist-template.md`：高保真逐标注核对表（销项制，含口径核验栏） |

## ② 图

主流程总图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 细节对齐）、交互实体闸门 [flow-v2.2.11.md](flow-v2.2.11.md) §②、状态派生 [flow-v2.2.8.md](flow-v2.2.8.md) §2.2、拍板卡 [flow-v2.2.12.md](flow-v2.2.12.md) §②；本版增量集中在 Step 8：

```mermaid
flowchart TD
  S7["Step 7 状态派生 + 定稿"] --> S8["Step 8 高保真 + 双验收<br/>（v2.2.13 三道闸）"]
  S8 --> G1{"闸① 低保真逐标注 diff<br/>画布每个标注/控件在高保真 DOM<br/>找到实体落点？"}
  G1 -- "缺落点 / 降级成文字" --> R1["缺一不算完成<br/>禁止凭理解重写<br/>（hifi-annotation-checklist 销项）"]
  G1 -- "全部有落点" --> G2{"闸② 交互断言<br/>每个可点元素点击后<br/>有真实效果？"}
  G2 -- "只有 msg.success 无真实效果" --> R2["假实现 = 缺陷，不是完成<br/>（download 事件 / DOM / 文案断言）"]
  G2 -- "逐个点击全过" --> G3{"闸③ 口径落点三选一<br/>每条 BR / 字段口径<br/>控件 / 页面提示 / 结果呈现？"}
  G3 -- "三处都没承载" --> R3["= 遗漏<br/>（模板 10 列 / BR-311 勾选顺序两案）"]
  G3 -- "三选一写进交付说明" --> DONE["交付"]
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef fail fill:#ffebee,stroke:#c62828,color:#b71c1c
  class S8,G1,G2,G3 added
  class R1,R2,R3 fail
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| Step 8 三道闸定义 | `skills/ui-prototype/SKILL.md` | §〇 主流程图 Step 8 行 |
| 闸① 逐标注 diff 销项表 | `skills/ui-prototype/templates/hifi-annotation-checklist-template.md` | 全文；入口在 SKILL.md Step 8 |
| 闸② 交互断言操作规程（销项清单 / 四类真实效果 / 假实现判定） | `skills/ui-prototype/references/acceptance.md` | §2「交互断言操作规程（V1.2 新增）」 |
| 闸② 下载断言脚本（expect_download + CDP 变体） | `skills/ui-prototype/references/accept-snippets.md` | §7 |
| 闸② 最小验收两条（交互断言 + 口径落点三选一） | `skills/ui-prototype/SKILL.md` | §五 硬规则 5 末两条 |
