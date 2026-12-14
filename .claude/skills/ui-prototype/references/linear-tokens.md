# Linear 风格 Token 速查（官方实测 + 五档参数）——本文件自包含

> 来源（仅 provenance 存档，非依赖）：linear.app/code 页面 270 个 CSS 变量实测（2026-01）+ VoltAgent/awesome-design-md 的 DESIGN.md；原始调研存档 本仓 `provenance/linear/Linear风格设计参考资料.md`（丢失不影响本文件使用）。

## Linear 官方值（照抄级）

### 色彩
```css
--color-bg-marketing: #010102;   /* 营销底色：近黑微蓝，禁用纯黑 #000 */
--color-bg-panel: #0f1011;       /* 面板 */
--color-indigo: #5e6ad2;         /* 品牌紫：只用于品牌标/主 CTA/焦点环/链接（营销页稀缺使用） */
--color-bg-level-0..3: #fff → #f8f8f8 → #f4f4f4 → #f0f0f0;  /* 产品内四级表面阶梯 */
--color-text-primary: #282a30;   /* 浅色模式正文 */
--color-line-primary: #d4d4d6;   /* 分隔线 */
--color-green: #27a644;          /* 唯一语义色（营销页约束；产品内可用红黄） */
```
层级表达：**四级表面阶梯 + 1px hairline 边框**，几乎不用阴影。

### 排印
- 字体 Inter Variable（免费）；字重 **510 / 590 / 680**（非标准 500/600/700）
- 标题字距 ≈ 字号的 **-1%**（44px → -0.44px）；eyebrow 反用 +0.4px 正字距
- display 字重 600 配 body 400，**拒绝 700+ display**
- mono 替代：Berkeley Mono 不公开 → JetBrains Mono / Geist Mono / ui-monospace

### 形态
- 圆角刻度 4/6/8/12/16/24/32 + `--radius-rounded: 9999px`
- **新版主按钮 = 胶囊（9999px）+ 0 16px padding**（DESIGN.md 老版 8px 已过时——设计系统在演化，以最新实测为准）
- 阴影极淡多层：`tiny 0 1px 1px #00000017 / low 0 1px 4px -1px #00000017 / medium 0 3px 12px #00000017 / high 0 7px 24px #0000000f`

### 工程约束
- 缓动 16 条（in/out/in-out × quad~expo/circ），最常用 `out-quart cubic-bezier(.165,.84,.44,1)`、`out-expo (.19,1,.22,1)`；时长两档 0.1s / 0.25s
- z-index 分层：footer 50 / header 100 / overlay 500 / popover 600 / command-menu 650 / dialog 700 / toasts 800 / tooltip 1100 / context-menu 1200
- 布局：内容页 max-width 1024、首页 1344+48、prose 624；断点 1440/1280/1024/768/480；触控目标 ≥44px

### Do & Don't（营销页）
- ✅ 底色 #010102 起步；display 600/body 400；激进负字距；层级靠阶梯+hairline；每区块以产品截图为主角
- ❌ 浅色营销页；第二彩色强调色；氛围渐变/spotlight 卡；CTA 胶囊（老版规范，新版已改）；展示截图堆多种亮色
- ⚠️ **营销页约束 ≠ 产品 UI 约束**：产品内选中态/链接/进度条用品牌色是 Linear 产品自身行为，不受「稀缺使用」限制

### 官方主题色 JSON（画 mockup 用）
`linear/linear-vscode-theme` → linear-midnight.json：bg #111212 / sidebar #09090a / fg #e2e3e5 / button #5e69d1 / link #6f7ffe / widget.border #323336

## 五档 SKINS 关键参数表（tokens.js 实存值）

| 参数 | Linear Dark | Linear Light | Stripe Light | Notion Warm | antd 经典 |
|---|---|---|---|---|---|
| pageBg | #010102 | #ffffff | #f6f8fa | #ffffff | #f5f6f8 |
| panelBg | #0f1011 | #ffffff | #ffffff | #ffffff | #ffffff |
| 主色 | #5e6ad2 | #5e6ad2 | #5469d4 | #2383e2 | #3b82f6 |
| 边框 | rgba(255,255,255,.07) | #e9eaee | #e3e8ee | #e9e7e4 | #eef0f3(柔) |
| 正文字 | #f7f8f8 | #282a30 | #1a2c44 | #191918 | #111827 |
| typo ls | -0.011em | -0.011em | -0.01em | 0 | 0 |
| titleW / strongW | 590/510 | 590/510 | 700/600 | 680/600 | 700/600 |
| lh | 1.6 | 1.6 | 1.55 | 1.65 | 1.7 |
| controlHeight | 36 | 36 | 32 | 32 | 36 |
| borderRadius | 6/8 | 6/8 | 4/8 | 6/8 | 8/10(现代化) |
| Table cellPad | 12/12 | 12/12 | 10/12@13px | 11/12 | 默认 |
| Card padding | 20 | 20 | 24 | 20 | 24 |
| Card 阴影 | 9% alpha | none | none | none | 0 1px 3px rgba(16,24,40,.07) |
| Button | 默认底#1c1c1f+胶囊 | 默认底#f4f5f7+胶囊 | radius4+primaryShadow | 底#f1f0ee 无边框 | primaryShadow 蓝晕 |
| densityTweak | — | — | control32/table13/cellPad10 | card20/gap16/cellPad11 | — |

> 新增档位 checklist：key/label/dark/desc 齐 → typo + densityTweak → antd.algorithm+token+components（Button/Table/Tabs/Tag/Card/Statistic 全配）→ ui 32 字段 → SKIN_ORDER 登记 → build + 截图验证四层差异肉眼可见。
