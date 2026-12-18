# 流程图快照 · v2.2.14（批量操作三段式对齐 PRD 规范包 V1.12）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.14 |
| 日期 | 2026-12-18 |
| 来源 | 用户对批量操作的设计要求（与 PRD 规范包 prd-workspace v0.5.14 / defaults V1.12 同一批拍板）：不能后台黑盒；回显已选 + 逐项「支持 / 不能操作的原因」；全不能操作在第一步拦截；最后一步让用户知道本次操作了哪些数据，同步显成功 / 失败、异步显「已提交」 |
| 上一版 | [flow-v2.2.13.md](flow-v2.2.13.md) |
| skill 文本指纹（除 CHANGELOG） | 2413d656c86c |
| 流程本体 | **无变化** —— 不新增 Step；list-ux-rules.md §8「批量操作框架」原有三步框架已覆盖约 80%，本版补 4 个差量并写成可断言的验收项 |

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| ✅ 新增 | **① 选择确认卡 M = 0 拦截态**：全部不可操作时不出「继续」钮、列出全部原因、只能返回调整勾选；**用户点「继续」才进 ②**，不自动跳转；已选明细可展开；不可操作项默认剔除 | `references/list-ux-rules.md` §8 三步框架 |
| 🔶 变化 | **② 业务配置**承接原「③ 确认执行」：只针对可执行的 M 个；提交前显「将对 M 项执行〈动作〉」+ 参数回显；危险动作按 §6.1 分级在此加确认 | 同上 |
| ✅ 新增 | **③ 结果白盒卡必须列出本批操作对象明细 + 本次配置参数**，不只给条数；异步显「已提交」+ 批次号 + 进度 / 结果查询入口；静默跳过不可操作项 = 缺陷 | 同上「结果白盒卡」 |
| ✅ 新增 | **批量操作三段式验收**：拦截态可复现 / 提交摘要 / 结果卡明细行数 = 实际执行数 + 参数一致 + 同步异步口径；只弹 toast、只给条数、静默跳过 = 假实现 | `references/acceptance.md` §2 |
| ✅ 新增 | 批量向导按一个「弹窗（多步向导）」实体登记，交付文件含三步画布，备注写「三步 + 拦截态」 | `templates/entity-checklist-template.md` |
| ✅ 新增 | 硬规则第 8 条（与 PRD 规范包 V1.12 同口径） | `SKILL.md` §五 |

## ② 图

```mermaid
flowchart LR
  L["列表页 批量模式<br/>勾选 X 条"] --> C1["① 选择确认卡<br/>已选明细可展开<br/>可执行 M / 不可操作 K 逐条原因"]
  C1 -->|M = 0| STOP["🛑 拦截在本卡<br/>无「继续」钮 · 列全部原因<br/>只能返回调整勾选"]
  C1 -->|M > 0 点「继续」| C2["② 业务配置<br/>只对可操作 M 个<br/>提交前显「将对 M 项执行」+ 参数<br/>危险动作加分级确认"]
  C2 --> C3["③ 结果白盒卡<br/>执行中进度 i/M → 逐项对象 + 参数 + 结果"]
  C3 --> S["同步：成功 n / 失败 m 逐条原因<br/>重试 / 导出 / 批次号"]
  C3 --> A["异步：「已提交」+ 批次号<br/>+ 进度 / 结果查询入口"]
  classDef stop fill:#ffebee,stroke:#c62828,color:#b71c1c
  classDef new fill:#fff3e0,stroke:#ef6c00,color:#e65100
  class STOP stop
  class C1,C2,C3 new
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 三步框架、M = 0 拦截、结果白盒卡内容 | `skills/ui-prototype/references/list-ux-rules.md` | §8 |
| 动作五步框架（单动作）与批量三步的关系 | `skills/ui-prototype/references/list-ux-rules.md` | §7「动作五步框架」 |
| 危险动作分级确认 | `skills/ui-prototype/references/list-ux-rules.md` | §6.1 |
| 验收断言项 | `skills/ui-prototype/references/acceptance.md` | §2「批量操作三段式验收」 |
| 实体登记方式 | `skills/ui-prototype/templates/entity-checklist-template.md` | 头部纪律块 |
| 硬规则 | `skills/ui-prototype/SKILL.md` | §五 第 8 条 |
| PRD 侧对应规则 | prd-workspace 规范包 `defaults.md` V1.12、`templates/globals/interaction-spec.md`「批量操作（三段式）」 | — |
