# 流程图快照 · v2.2.7（流程无变化 · CI 与本地预检启用）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v2.2.7 |
| 日期 | 2026-12-16 |
| 来源 | 本轮提交（本文件随提交写入） |
| 上一版 | [flow-v2.2.6.md](flow-v2.2.6.md) |
| skill 文本指纹（除 CHANGELOG） | 37b761369b72 |
| 流程本体 | **无变化** —— 8 步编排 / 单工序双闸门 / 工序地图 全部沿用 v2.2.3 主干图（经 v2.2.4 8 处细节对齐） |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 类型 | 内容 |
|---|---|
| — | **无变化**：skills/ui-prototype 文本未改（指纹与 v2.2.4/v2.2.5/v2.2.6 相同：37b761369b72） |

### 工程 / 维护流程

| 类型 | 内容 |
|---|---|
| ✅ 新增 | **GitHub Actions 启用**：`docs/ci/check.yml` 移入 `.github/workflows/check.yml`（push main / pull_request / workflow_dispatch 自动跑 `node bin/cli.mjs check`）。先决：gh token 加 `workflow` scope（设备码授权） |
| ✅ 新增 | **本地 pre-push hook**：`.githooks/pre-push`（`git config core.hooksPath .githooks`，本仓库已配）—— `git push` 前自动跑 `check`，失败阻止推送；与 CI 并存 |

| 移除 | 内容 |
|---|---|
| ➖ 移除 | `docs/ci/` 备件目录（文件已移到 `.github/workflows/`） |

## ② 图

**流程本体无变化** → 图沿用 [flow-v2.2.3.md](flow-v2.2.3.md) §2.1（含 v2.2.4 改动）。
本版把维护流程里「自动跑 check」两道闸门接通（本地 pre-push + 远端 Actions）：

```mermaid
flowchart LR
  M1["改 skills/ui-prototype/"] --> G0{"check 指纹锁<br/>磁盘指纹 = 最新快照记录？"}
  G0 -- "不等（改了没升版/没写快照）" --> X0["❌ check 失败<br/>提示：升版 + 新建 flow-v新版本.md<br/>元信息表填当前指纹"]
  G0 -- "相等" --> M2["写本版快照<br/>元信息表：skill 文本指纹 = node bin/cli.mjs fingerprint"]
  M2 --> G1{"check 索引 / 快照 / 版本断言"}
  G1 -- "漏行/漏文件/版本不一致" --> X1["❌ check 失败"]
  G1 -- "过" --> G2{"check HTML 断言<br/>flow-current.html 含「当前快照 v最新版本」？"}
  G2 -- "否" --> X2["❌ check 失败"]
  G2 -- "是" --> M3["commit + tag v新版本"]
  M3 --> M4["git push<br/>本地 pre-push hook 自动跑 check"]
  M4 --> M5["GitHub Actions 自动再跑 check<br/>.github/workflows/check.yml"]
  classDef g fill:#eef0ff,stroke:#4f46e5,color:#1f2430
  classDef bad fill:#fdecea,stroke:#c62828,color:#7f1d1d
  class G0,G1,G2 g
  class X0,X1,X2 bad
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 指纹计算 / 指纹锁断言 / 版本断言 / HTML 断言 | `bin/cli.mjs` | `skillFingerprint()`；`check` 分支各断言段 |
| 本地 pre-push hook | `.githooks/pre-push` | `git config core.hooksPath .githooks` 启用；跑 `node bin/cli.mjs check`，失败 exit 1 |
| CI 自动跑 check | `.github/workflows/check.yml` | `on: push(main) / pull_request / workflow_dispatch`；ubuntu-latest + node 20；跑 `node bin/cli.mjs check` |
| 快照元信息填指纹 | `docs/flow/README.md` | §二 元信息行 / §三 第 1、4 条 |
| 发版流程 | `skills/ui-prototype/CHANGELOG.md` | 头部「发版流程」行 |
