# 流程图快照 · v2.2.4（增量：流程细节对齐）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.4 |
| 日期 | 2026-12-15 |
| 来源 | git `c07b9f3`（skills/ui-prototype 原文） |
| 上一版 | [flow-v2.2.3.md](flow-v2.2.3.md) |
| 流程本体 | **主干步骤 / 闸门 / 产物 均不变**；本版 8 处细节对齐（新增 3 · 变化 5）+ 工程工具 |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 新增 | 内容 | 图里位置 |
|---|---|---|
| ✅ 新增 | `screenshots/` 纳入 orchestration.md §二 落盘结构（此前只有 lofi / reports / hifi，U6 截图归档在编排模式下无落点） | 3.6 落盘结构 |
| ✅ 新增 | orchestration.md §一·1 B0 后加注：「编排模式的口径先定闸门，对应单工序的框架确认（wireframe.md §0.5）」 | S3 节点 |
| ✅ 新增 | §4.2 加说明行：它是「核对结果处置分级」（小缺口/结构级/切片矛盾），与 readiness §三「待确认点分级 A/B/C」是两套东西 | S5 节点 |

| 变化 | 改前 | 改后 |
|---|---|---|
| 🔶 变化 | `workflow.md` §二 降级表单工序行只写「A 低保真 → D 高保真 → E 验收」 | 显式补「**先过框架确认闸门（§0.5 五问）→ 出结构×规范对照表（§1）→ 两关都过才画**」 |
| 🔶 变化 | `workflow.md` Step 1/3/6 三处「待确认要点」无分级口径 | 统一加「按 `readiness.md` §三 分 A/B/C」 |
| 🔶 变化 | `orchestration.md` §3.2 任务书交付「HTML 文件 + 渲染截图（**英文文件名**）+ 待确认要点」 | 「HTML 文件（`lofi-<页面名>.html`）+ 同名渲染截图（`screenshots/<页面名>.png`）+ 待确认要点（按 §三 分 A/B/C）」（对齐 wireframe §5.1） |
| 🔶 变化 | §4.2 标题「**分级处置**（不许一刀切重开）」 | 「**核对结果处置分级**（不许一刀切重开）」（消除与 A/B/C 撞词） |
| 🔶 变化 | `page-templates.md` 复杂表格四件套「sticky **首列**」 | 「sticky **行识别列组**（首列到能认出一行的名称列，同 list-ux-rules §4.4）」（消除与 §4.4 的实质矛盾） |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | 无 |

### 工程 / 发版流程（维护者流程）

| 类型 | 内容 |
|---|---|
| ✅ 新增 | `bin/cli.mjs mirror` 子命令：skills/ → .agents/skills/ui-prototype（整删重建；.claude 是 junction 自动跟随） |
| 🔶 变化 | 发版流程顺序修正：旧「check（含镜像断言）→ 镜像」自相矛盾 → 改为 **mirror → check → push** |
| 🔶 变化 | check 的镜像漂移提示改成「改完跑 node bin/cli.mjs mirror 同步」 |
| ✅ 新增 | `.gitattributes`（`* text=auto eol=lf`）：清掉 42 个「status 显示已修改、实际零内容差异」的假改动文件 |

## ② 图（本版变更点高亮）

主干全图**沿用** [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（步骤/闸门/产物未变）。
下图标出本版变化/新增的细节节点（绿=新增，黄=变化）：

```mermaid
flowchart TD
  subgraph CHG["v2.2.4 变更点（相对 v2.2.3）"]
    direction TB
    A1["🔶 变化 · workflow.md §二 单工序行<br/>显式补：框架确认闸门 → 对照表 → 才画"]
    A2["🔶 变化 · workflow.md Step 1 / 3 / 6<br/>待确认要点统一加：按 readiness.md §三 分 A/B/C"]
    A3["✅ 新增 · orchestration.md §二 落盘结构<br/>补 screenshots/ 目录"]
    A4["🔶 变化 · orchestration.md §3.2 任务书交付<br/>lofi-页面.html + screenshots/同名.png + 分级待确认要点"]
    A5["🔶 变化 · orchestration.md §4.2 改名<br/>分级处置 → 核对结果处置分级"]
    A6["✅ 新增 · orchestration.md §一·1<br/>B0 注明：对应单工序框架确认（wireframe §0.5）"]
    A7["🔶 变化 · page-templates.md 复杂表格<br/>sticky 首列 → sticky 行识别列组（同 §4.4）"]
    A8["✅ 新增 · 发版工具<br/>bin/cli.mjs mirror 命令 · 流程改 mirror→check→push · .gitattributes"]
  end
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#6d4c00
  class A3,A6,A8 added
  class A1,A2,A4,A5,A7 changed
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 变更点 | 权威文件 | 条款 / 位置 |
|---|---|---|
| 单工序行补两道闸门 | `references/workflow.md` | §二 降级表首行 |
| Step 1/3/6 待确认要点带分级 | `references/workflow.md` | §一 Step 1 / Step 3 / Step 6 |
| 落盘结构补 `screenshots/` | `references/orchestration.md` | §二 落盘位置约定 |
| 任务书交付口径 | `references/orchestration.md` | §3.2 任务书格式 |
| 4.2 改名 + 说明行 | `references/orchestration.md` | §4.2 核对结果处置分级 |
| B0 对应框架确认 | `references/orchestration.md` | §一·1 全局规则片优先 |
| sticky 行识别列组 | `references/page-templates.md` | 复杂表格四件套行（对照 `list-ux-rules.md` §4.4） |
| mirror 命令 / check 提示 | `bin/cli.mjs` | mirror 段；check 镜像断言提示 |
| 发版流程顺序 | `skills/ui-prototype/CHANGELOG.md` | 头部「发版流程」行 |
| `.gitattributes` 锁 LF | 仓库根 `.gitattributes` | `* text=auto eol=lf` |
