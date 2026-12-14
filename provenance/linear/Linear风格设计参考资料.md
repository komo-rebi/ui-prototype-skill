# Linear 风格产品设计参考资料

> 调研时间：2026-01-13 · 来源：linear.app 官方页面实测 + GitHub 公开仓库
> 用途：参考 linear.app/code 页面风格做自家产品设计

---

## 一、官方一手资源（最可信）

| 资源 | 地址 | 内容 |
|---|---|---|
| Brand Guidelines | https://linear.app/brand | 品牌 logo/字体使用规范，品牌资产 zip 下载 |
| Linear Method | https://linear.app/method | 产品方法论（方向/优先级/issue 写法等 12 篇） |
| 官方 GitHub org | https://github.com/linear | SDK、插件、demo（含 claude-managed-agents-demo） |
| 官方 VSCode 主题 | https://github.com/linear/linear-vscode-theme | 产品 UI 配色的官方 JSON（dark/light/midnight） |

### 品牌约束要点（linear.app/brand 摘录）
- 品牌图形受知识产权保护：**不得改动、不得暗示背书关系、不得用于自己的产品名**
- 参考风格 OK，但不要直接复用他们的 logo/插画/产品截图

---

## 二、从 linear.app/code 页面实测的 CSS 变量（270 个，摘关键）

### 字体体系
```css
--font-regular: "Inter Variable", "SF Pro Display", -apple-system, BlinkMacSystemFont,
                "Segoe UI", Roboto, ..., sans-serif;
--font-monospace: "Berkeley Mono", ui-monospace, "SF Mono", "Menlo", monospace;
--font-serif-display: "Tiempos Headline", ui-serif, Georgia, ...;  /* 仅特殊场合 */

--font-weight-light: 300; --font-weight-normal: 400;
--font-weight-medium: 510; --font-weight-semibold: 590; --font-weight-bold: 680;
```
> 关键点：字重不是标准的 500/600/700，而是 **510/590/680**——可变字体的精细调校，比标准档更"轻"。Inter Variable 完全免费，可以照抄。

### 实测排版（/code 页 h1）
```
44px / weight 590 / letter-spacing -0.44px（≈ -1% 字号）/ line-height 1.0
```

### 圆角刻度
```css
--radius-4/6/8/12/16/24/32: 4px ~ 32px;  --radius-rounded: 9999px;
```
> 注意：/code 页主按钮实测是 **pill 形（9999px）+ 0 16px padding**，而 DESIGN.md 里记录的老版官网是 8px——说明 Linear 自己也在演化，新版官网主按钮已改用胶囊形。

### 阴影刻度（极淡，多层叠加）
```css
--shadow-tiny:   0px 1px 1px 0px #00000017;
--shadow-low:    0px 1px 4px -1px #00000017;
--shadow-medium: 0px 3px 12px #00000017;
--shadow-high:   0px 7px 24px #0000000f;
```

### 主按钮实测（/code 页 "Get started"）
```
bg: rgb(229,229,230)（近白） / radius: 9999px / padding: 0 16px / font: 15px
shadow: 五层极淡黑影叠出"浮起"感（0 8px 2px → 0 0 1px 递减）
```

### 布局体系
```css
--header-height: 72px;        /* 顶栏 */
--page-max-width: 1024px;     /* 内容页 */
--homepage-max-width: calc(1344px + 46px * 2);  /* 首页更宽 */
--prose-max-width: 624px;     /* 长文段落宽度 */
--page-padding-inline: 24px;
```

### z-index 分层架构（工程约束，值得抄）
```css
--layer-header: 100;  --layer-footer: 50;
--layer-overlay: 500; --layer-popover: 600; --layer-command-menu: 650;
--layer-dialog: 700;  --layer-dialog-overlay: 699;
--layer-toasts: 800;  --layer-tooltip: 1100; --layer-context-menu: 1200;
```

### 缓动曲线库（全套预设）
```css
--ease-out-quart: cubic-bezier(.165,.84,.44,1);    /* 常用出场 */
--ease-out-expo:  cubic-bezier(.19,1,.22,1);       /* 强减速 */
--ease-in-out-quint: cubic-bezier(.86,0,.07,1);
/* 共 16 条 in/out/in-out × quad/cubic/quart/quint/expo/circ */
--speed-quickTransition: .1s; --speed-regularTransition: .25s;
```

### 色彩体系（官方变量名直取）
```css
--color-bg-marketing: #010102;   /* 营销页底色：近纯黑带一点蓝 */
--color-bg-panel: #0f1011;       /* 面板 */
--color-indigo: #5e6ad2;         /* 品牌紫（lavender-blue），CTA/焦点环专用 */
--color-bg-level-0..3: #fff → #f8f8f8 → #f4f4f4 → #f0f0f0;  /* 产品内四级表面阶梯 */
--color-text-primary: #282a30;（浅色模式）
--color-line-primary: #d4d4d6;   /* 分隔线 */
--color-green: #27a644;（唯一语义色，success）
```

---

## 三、VoltAgent/awesome-design-md 的 Linear DESIGN.md（★138k）

地址：https://github.com/VoltAgent/awesome-design-md → `design-md/linear.app/DESIGN.md`（已下载到本目录 `linear_design_md.txt`，548 行）

内容：完整 token 表 + 组件规格 + Do's & Don'ts。核心约束摘录：

**Do**
- 营销画布锚定 #010102（近黑微蓝调），不许用纯黑 #000
- 品牌紫 #5e6ad2 **只**用于：品牌标、主 CTA、焦点环、链接强调——稀缺使用
- 层级靠"四级表面阶梯 + 1px hairline 边框"表达，几乎不用阴影
- display 字重 600 配 body 字重 400，拒绝 700+ 的 display 字重
- display 字距激进负值（80px 时 -3px）；eyebrow 反而用 +0.4px 正字距
- 每个区块以产品 UI 截图为主角，营销壳只是"深色画框"

**Don't**
- 不做浅色营销页；不做第二彩色强调色；不做氛围渐变/spotlight 卡
- CTA 不用胶囊圆角（老版规范；新版已改，见上文实测）
- 展示型截图里不堆多种亮色

**响应式约束**
- 断点：1440/1280/1024/768/480；卡片 3→2→1 列；display-xl 80px→36px 缩放
- 触控目标 ≥44px（tap height）

**字体替代建议**（Linear 自有字体不公开）：Inter（500/600/700）或 Geist Sans；mono 用 JetBrains Mono / Geist Mono

---

## 四、社区复刻仓库（可直接读代码）

| 仓库 | Stars | 说明 |
|---|---|---|
| `tuan3w/linearapp_clone` | ★313 | React + Tailwind 克隆 Linear 应用 UI，最接近"产品界面"参考 |
| `thenameiswiiwin/linear-clone` | ★61 | Next.js 13 + Tailwind 克隆 |
| `rogue-kitten/linear-homepage` | ★27 | Next 13 App Dir + RSC 复刻官网首页 |
| `anoopraju31/linear-landing-page` | ★38 | 官网 landing 克隆 |
| `esau-morais/glowingCards.ts` | - | linear.app/features 同款卡片发光效果 |
| `sskvts/momentum-landing` | - | "Linear 风格 SaaS landing 模板 + Figma token" |

## 五、效果实现路线（glow / 渐变光效）

- **Magic UI**（https://github.com/magicuidesign/magicui，★24k）：大量 Linear 风格组件（Beam 光束、Glow、渐变边框），MIT，可直接抄实现
- 经典手法（Linear 官网 hero 光效的通用配方）：
  1. 径向渐变光斑：`radial-gradient(closest-side, rgba(94,106,210,.5), transparent)` 定位在标题后方
  2. 大半径 `filter: blur(80px)` 虚化成氛围光
  3. `mask-image` 做渐隐裁切，光只出现在画面上缘/边缘
  4. SVG conic 渐变描边做卡片的"hairline 高光"

---

## 六、官方主题色 JSON（产品 UI 截图配色用）

`linear/linear-vscode-theme` → `themes/linear-midnight.json`：
```
editor.background: #111212 / sideBar: #09090a / foreground: #e2e3e5
focusBorder & button: #5e69d1 / textLink: #6f7ffe
widget.border: #323336 / selection: #94959733
```
> 自己产品页面里放"产品截图"时，用这套色画 mockup 就和 Linear 的做法同源。

---

## 七、落地建议（给自己产品设计）

1. **底色**：#010102 起步（不是 #000，不是 #0a0a0a），面板 #0f1011 + #23252a hairline
2. **强调色**：只留一个（自家品牌色），用在 CTA/焦点/链接，其余全部灰阶
3. **字体**：Inter Variable，字重学它用 510/590/680，标题负字距 ≈ 字号的 1%
4. **层级**：靠"底色阶梯 + 1px 描边"，阴影只留极淡的多层叠加
5. **节奏**：每个 section 以真实产品截图/预览为主角，营销文案退后
6. **动效**：抄它的 ease 曲线库 + 0.1s/0.25s 两档时长，先建 token 再写动画
