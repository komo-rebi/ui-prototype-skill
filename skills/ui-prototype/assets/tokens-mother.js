// ============================================================
// tokens-mother.js —— tokens.js 母本快照（2026-12-10，skill 自包含副本）
// 用途：在无母本项目（prototype-ui5）环境下新建工程时，复制本文件起步。
// 注意：这是【快照】不是活源码；母本项目 tokens.js 演进后不会自动同步。
// 演进原则：改 token 永远在目标项目的 tokens.js 上改；改完五档参数若为通用修正，
//          手动回灌本快照（diff 一下再并）。
// ============================================================
// ============================================================
// 统一 Design Tokens —— 2026 现代 SaaS 中立基准
// 目的：让 5 个组件库渲染同一套视觉语言（字体/字号/间距/圆角/颜色/阴影），
// 只保留各库的交互模型差异（Tabs 形态、按钮反馈），实现「对齐设计风格」的
// 纯组件能力对比。
// 消费方式：
//   - antd  / MUI / Mantine → 本文件导出的 theme 对象（JS Provider）
//   - shadcn               → components/ui.jsx 里直接引用同一批值
//   - HeroUI v3            → index.css 里覆盖它的 CSS 变量（--accent 等）
// ============================================================

import { theme as antdThemeAlgo } from 'antd'

export const FONT =
  "-apple-system, 'SF Pro Text', 'Inter', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"

// Linear 档专用：Inter 可变字重栈（index.html 引入 Google Fonts Inter wght 300..700，
// 配合 typo.titleW 590 / strongW 510 非标准字重——静态字体回退 500/600，可变字体下才是真 Linear 观感）
export const FONT_L =
  "'Inter Variable', 'Inter', -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"

export const TOKENS = {
  fontFamily: FONT,
  fontSize: 14,            // 基准字号
  colorPrimary: '#3b82f6', // 主色（tailwind blue-500）
  colorBgLayout: '#f5f6f8', // 页面底
  colorBgContainer: '#ffffff', // 卡片
  colorBorder: '#e4e7ec',  // 边框
  colorText: '#111827',    // 主文字
  colorTextSecondary: '#475467', // 次文字
  colorTextTertiary: '#98a2b3',  // 弱文字/占位
  radiusCard: 16,          // 卡片圆角
  radiusControl: 10,       // 控件圆角（按钮/输入框）
  shadowCard: '0 1px 2px rgba(16, 24, 40, 0.06)',
  shadowFloat: '0 4px 16px rgba(16, 24, 40, 0.08)',
}

// 统一渐变（封面 / 内容封面 / 图集占位）
export const GRADS = {
  hero: 'linear-gradient(135deg,#3b82f6 0%,#60a5fa 60%,#93c5fd 100%)',
  cover1: 'linear-gradient(135deg,#dbeafe,#bfdbfe)',
  cover2: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
}

// ============================================================
// v1.0 新增阶梯（全部有页面实存依据，见设计规范 v1.0 3.1）
// ============================================================

// —— 间距阶梯（4px 网格 MUST，双主力 sm=紧凑微调 / md=标准小间距）——
export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24, '3xl': 32, '4xl': 48,
}

// —— 字号阶梯（消费档，实存 5 档全收编）——
export const FONT_SIZES = {
  caption: 12,    // 角标/占位/角标数字（下限，正文禁低于 12）
  secondary: 13,  // meta 辅助文本（时间戳/元数据行）
  body: 14,       // 正文/交互文本（基准）
  strong: 16,     // 卡片标题/实体名称
  title: 24,      // 页头标题
}

// —— 字重（名称档 = semibold 600，同实体跨页同档 MUST）——
export const FONT_WEIGHTS = {
  regular: 400, medium: 500, semibold: 600, bold: 700,
}

// —— 行高（SHOULD：组件库默认为主，自定义时用这两档）——
export const LINE_HEIGHTS = { heading: 1.3, body: 1.7 }

// —— 主色变体（同源 blue 系，禁裸写 hex）——
export const PRIMARY = {
  base: '#3b82f6',   // blue-500
  hover: '#2563eb',  // blue-600
  active: '#1d4ed8', // blue-700
  light: '#eff6ff',  // blue-50（选中浅底）
}

// —— 语义色（只做对应语义，禁挪作装饰；bg = 12% 透明底）——
export const SEMANTIC = {
  success: { base: '#22c55e', bg: 'rgba(34, 197, 94, 0.12)' },
  warning: { base: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
  danger:  { base: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)' },
  info:    { base: '#3b82f6', bg: 'rgba(59, 130, 246, 0.12)' },
}

// —— 状态色四件套工厂（-c 文字 / -dot 圆点 / -dotbd 圆点描边 / -bg 12% 浅底）——
// 用法：const ST_PENDING = makeStatus('#f59e0b')；深色主题另建成对版本
export const makeStatus = (base) => ({
  c: base,
  dot: base,
  dotbd: `color-mix(in srgb, ${base} 40%, white)`,
  bg: `color-mix(in srgb, ${base} 12%, transparent)`,
})

// —— 尺寸集中（全部来自 12-10 修复轮实测值，内容档）——
export const SIZES = {
  avatar: 104,      // 头像外径
  tabBar: 64,       // Tab 导航卡定高
  cover: 190,       // 页面封面高度（16:6）
  contentCover: 232,// 内容卡封面高度（原 230 非 4 倍数，收敛 232）
  container: 1100,  // 页面容器宽
  control: 36,      // 控件高（按钮/输入框）
}

// —— 档位体系（规范 0. 节：颜色/字体/间距阶梯跨档共用，档位只影响尺寸密度类）——
export const DENSITY = {
  content: { radiusCard: 16, radiusControl: 10, cardPadding: 20, controlHeight: 36, container: 1100, blockGap: 16 },
  ops:     { radiusCard: 8,  radiusControl: 6,  cardPadding: 16, controlHeight: 32, container: 1440, blockGap: 16 },
}

// —— antd 6：ConfigProvider theme ——
export const antdTheme = {
  token: {
    fontFamily: FONT,
    fontSize: 14,
    colorPrimary: TOKENS.colorPrimary,
    colorInfo: TOKENS.colorPrimary,
    borderRadius: TOKENS.radiusControl,
    colorBgLayout: TOKENS.colorBgLayout,
    colorBgContainer: TOKENS.colorBgContainer,
    colorBorder: TOKENS.colorBorder,
    colorBorderSecondary: TOKENS.colorBorder,
    colorText: TOKENS.colorText,
    colorTextSecondary: TOKENS.colorTextSecondary,
    colorTextTertiary: TOKENS.colorTextTertiary,
    controlHeight: 36,
    borderRadiusLG: TOKENS.radiusCard,
  },
  components: {
    Card: {
      boxShadow: TOKENS.shadowCard,
      bodyPadding: 20, headerPadding: 20,
      bodyPaddingSM: 20, headerPaddingSM: 20,
    },
  },
}

// ============================================================
// v1.2 风格档（SKINS）——观感层整体切换，token 来自三家标杆站点实测：
//   Linear Dark  = linear.app 2026 实测（--color-bg-primary #08090a 四层亮度递进、
//                  边框用白色 5~8% 透明度细线、可变字重、阴影 4 档均 ≤9% 黑）
//   Stripe Light = docs.stripe.com 实测（indigo #5469d4、冷灰文字阶 #1a2c44/#414552/
//                  #696f88、小圆角 4~8、超浅阴影）
//   Notion Warm  = notion.com 实测（暖灰阶 #f6f5f4/#dfdcd9/#a39e98、无阴影靠边框分区）
//   classic      = 本项目中立基准（TOKENS 原样，作对照）
// 每档两块：antd = ConfigProvider theme；ui = 页面 inline 引用集（App/页面共用）
// ============================================================

// 状态四件套深浅两版工厂（ListPage 模块顶层禁 hook，改为档内预生成）
export const makeStatusSet = (dark) => {
  const bases = { normal: '#22c55e', pending: '#f59e0b', error: '#ef4444', disabled: dark ? '#62666d' : '#98a2b3' }
  const out = {}
  Object.entries(bases).forEach(([k, c]) => {
    out[k] = {
      c, dot: c,
      dotbd: dark ? `color-mix(in srgb, ${c} 55%, #16181d)` : `color-mix(in srgb, ${c} 40%, white)`,
      bg: `color-mix(in srgb, ${c} ${dark ? 18 : 12}%, transparent)`,
    }
  })
  return out
}

export const SKINS = {
  // —— Linear Dark：深色 4 层亮度递进 + 白透明细边框 + indigo ——
  linear: {
    key: 'linear', label: 'Linear Dark', dark: true,
    desc: 'linear.app 实测：#010102 底 4 层递进 · 边框白透明细线 · indigo #5e6ad2 · 微负字距',
    // 字排印档：可变字重 590/510 + 全局微负字距（Linear 紧实感的核心，非标准字重需 Inter Variable）
    typo: { ls: '-0.011em', titleW: 590, strongW: 510, bodyW: 400, lh: 1.6 },
    densityTweak: {},
    antd: {
      algorithm: antdThemeAlgo.darkAlgorithm,
      token: {
        fontFamily: FONT_L, fontSize: 14,
        colorPrimary: '#5e6ad2', colorInfo: '#5e6ad2',
        colorBgBase: '#010102',
        colorBgLayout: '#010102', colorBgContainer: '#0f1011', colorBgElevated: '#1c1c1f',
        colorBorder: '#34343a', colorBorderSecondary: 'rgba(255,255,255,0.07)',
        colorText: '#f7f8f8', colorTextSecondary: '#d0d6e0', colorTextTertiary: '#8a8f98', colorTextQuaternary: '#62666d',
        borderRadius: 6, borderRadiusLG: 8, controlHeight: 36,
        boxShadow: '0 1px 1px rgba(0,0,0,.09)', boxShadowSecondary: '0 3px 12px rgba(0,0,0,.09)',
      },
      components: {
        Card: { boxShadow: '0 1px 4px -1px rgba(0,0,0,.09)', bodyPadding: 20, headerPadding: 20, bodyPaddingSM: 20, headerPaddingSM: 20 },
        Table: { headerBg: '#141519', headerColor: '#8a8f98', rowHoverBg: '#1c1c1f', headerSplitColor: 'transparent', cellPaddingBlock: 12, cellPaddingInline: 12 },
        Tabs: { itemColor: '#8a8f98', itemHoverColor: '#d0d6e0', itemSelectedColor: '#f7f8f8', inkBarColor: '#5e6ad2', horizontalItemGutter: 28 },
        Tag: { defaultBg: 'transparent', defaultColor: '#d0d6e0', borderRadiusSM: 4 },
        Button: { defaultBg: '#1c1c1f', defaultBorderColor: '#34343a', primaryShadow: 'none', defaultShadow: 'none', fontWeight: 510, borderRadius: 999 },
        Statistic: { contentFontSize: 28, titleFontSize: 13 },
      },
    },
    ui: {
      pageBg: '#010102', pageText: '#f7f8f8',
      headerBg: '#050506', headerBorder: 'rgba(255,255,255,.08)', headerTitle: '#f7f8f8', headerDim: '#8a8f98',
      headerChipBg: 'rgba(255,255,255,.08)', headerChipFg: '#d0d6e0', headerChipActiveBg: '#e5e5e6', headerChipActiveFg: '#111',
      headerPageActiveBg: '#5e6ad2', headerPageActiveFg: '#fff',
      footerBg: '#050506', footerFg: '#8a8f98', footerStrong: '#d0d6e0',
      avatarRing: '#0f1011', coverHeroFg: 'rgba(255,255,255,.85)',
      coverPlaceholder: '#62666d', gridTileBg: 'rgba(255,255,255,.07)',
      videoBadgeBg: 'rgba(0,0,0,.7)', videoBadgeFg: '#fff',
      gradHero: 'linear-gradient(135deg,#23244d 0%,#5e6ad2 60%,#8a93e8 100%)',
      gradCover1: 'linear-gradient(135deg,#1d2030,#2a2f4a)',
      gradCover2: 'linear-gradient(135deg,#181a26,#22242f)',
      panelBg: '#0f1011', panelBorder: 'rgba(255,255,255,0.07)', dashBorder: '#34343a',
      primaryText: '#8a93e8', primaryLight: 'rgba(94,106,210,.18)', primaryBorder: '#5e6ad2',
      textSecondary: '#d0d6e0', textMuted: '#8a8f98',
    },
  },

  // —— Linear Light：linear.app 亮色模式实测风（白底 + #f7f8fa 灰面板 + #e9eaee 细边框 + indigo 同款轻字重排印）——
  linearLight: {
    key: 'linearLight', label: 'Linear Light', dark: false,
    desc: 'linear.app 亮色实测：白底灰面板 #f7f8fa · 细边框 #e9eaee · indigo #5e6ad2 · 同款微负字距/轻字重 590/510',
    // 与 Linear Dark 同一家族排印：可变字重 590/510 + 微负字距（亮色下排印差异不再被暗色掩盖）
    typo: { ls: '-0.011em', titleW: 590, strongW: 510, bodyW: 400, lh: 1.6 },
    densityTweak: {},
    antd: {
      token: {
        fontFamily: FONT_L, fontSize: 14,
        colorPrimary: '#5e6ad2', colorInfo: '#5e6ad2',
        colorBgBase: '#ffffff',
        colorBgLayout: '#fcfcfd', colorBgContainer: '#ffffff', colorBgElevated: '#ffffff',
        colorBorder: '#dfe0e6', colorBorderSecondary: '#e9eaee',
        colorText: '#282a30', colorTextSecondary: '#5c5f6b', colorTextTertiary: '#9194a0', colorTextQuaternary: '#b6b9c3',
        borderRadius: 6, borderRadiusLG: 8, controlHeight: 36,
        boxShadow: '0 1px 1px rgba(18,20,30,.05)', boxShadowSecondary: '0 3px 12px rgba(18,20,30,.08)',
      },
      components: {
        Card: { boxShadow: 'none', bodyPadding: 20, headerPadding: 20, bodyPaddingSM: 20, headerPaddingSM: 20 },
        Table: { headerBg: '#f7f8fa', headerColor: '#9194a0', rowHoverBg: '#f4f5f7', headerSplitColor: 'transparent', cellPaddingBlock: 12, cellPaddingInline: 12 },
        Tabs: { itemColor: '#9194a0', itemHoverColor: '#5c5f6b', itemSelectedColor: '#1d1f27', inkBarColor: '#5e6ad2', horizontalItemGutter: 28 },
        Tag: { defaultBg: 'transparent', defaultColor: '#5c5f6b', borderRadiusSM: 4 },
        Button: { defaultBg: '#f4f5f7', defaultBorderColor: 'transparent', defaultColor: '#1d1f27', primaryShadow: 'none', defaultShadow: 'none', fontWeight: 510, borderRadius: 999 },
        Statistic: { contentFontSize: 28, titleFontSize: 13 },
      },
    },
    ui: {
      pageBg: '#ffffff', pageText: '#282a30',
      headerBg: '#ffffff', headerBorder: '#e9eaee', headerTitle: '#282a30', headerDim: '#9194a0',
      headerChipBg: '#f4f5f7', headerChipFg: '#5c5f6b', headerChipActiveBg: '#ececf0', headerChipActiveFg: '#1d1f27',
      headerPageActiveBg: '#5e6ad2', headerPageActiveFg: '#fff',
      footerBg: '#f7f8fa', footerFg: '#9194a0', footerStrong: '#5c5f6b',
      avatarRing: '#ffffff', coverHeroFg: 'rgba(255,255,255,.9)',
      coverPlaceholder: '#b6b9c3', gridTileBg: '#f4f5f7',
      videoBadgeBg: 'rgba(20,22,30,.75)', videoBadgeFg: '#fff',
      gradHero: 'linear-gradient(135deg,#e6e8fa 0%,#5e6ad2 60%,#8a93e8 100%)',
      gradCover1: 'linear-gradient(135deg,#eef0f6,#e2e5ee)',
      gradCover2: 'linear-gradient(135deg,#f3f4f8,#e8eaf0)',
      panelBg: '#ffffff', panelBorder: '#e9eaee', dashBorder: '#dfdfe4',
      primaryText: '#5e6ad2', primaryLight: 'rgba(94,106,210,.09)', primaryBorder: '#5e6ad2',
      textSecondary: '#5c5f6b', textMuted: '#9194a0',
    },
  },

  // —— Stripe Light：indigo 主色 + 冷灰文字阶 + 小圆角超浅阴影 ——
  stripe: {
    key: 'stripe', label: 'Stripe Light', dark: false,
    desc: 'docs.stripe.com 实测：indigo #5469d4 · 冷灰文字阶 #1a2c44/#414552 · 小圆角 4~8 · 超浅阴影',
    // 字排印档：强字重对比（700 标题/400 正文）+ 微负字距；密度最紧凑（控件 32/表格 13px）
    typo: { ls: '-0.01em', titleW: 700, strongW: 600, bodyW: 400, lh: 1.55 },
    densityTweak: { controlHeight: 32, tableFontSize: 13, cellPad: 10 },
    antd: {
      token: {
        fontFamily: FONT, fontSize: 14,
        colorPrimary: '#5469d4', colorInfo: '#5469d4',
        colorBgLayout: '#f6f8fa', colorBgContainer: '#ffffff', colorBgElevated: '#ffffff',
        colorBorder: '#d8dee4', colorBorderSecondary: '#e3e8ee',
        colorText: '#1a2c44', colorTextSecondary: '#414552', colorTextTertiary: '#696f88',
        borderRadius: 4, borderRadiusLG: 8, controlHeight: 32,
        boxShadow: '0 1px 1px rgba(22,43,77,.06)', boxShadowSecondary: '0 2px 6px rgba(22,43,77,.08)',
      },
      components: {
        Card: { boxShadow: 'none', bodyPadding: 24, headerPadding: 24, bodyPaddingSM: 24, headerPaddingSM: 24 },
        Table: { headerBg: '#f6f8fa', headerColor: '#414552', rowHoverBg: '#f6f8fa', headerSplitColor: 'transparent', cellPaddingBlock: 10, cellPaddingInline: 12 },
        Tabs: { itemColor: '#696f88', itemHoverColor: '#1a2c44', itemSelectedColor: '#1a2c44', inkBarColor: '#5469d4' },
        Tag: { defaultBg: '#ffffff', defaultColor: '#414552', borderRadiusSM: 3 },
        Button: { primaryShadow: '0 1px 1px rgba(22,43,77,.12)', fontWeight: 500, borderRadius: 4 },
        Statistic: { contentFontSize: 26, titleFontSize: 13 },
      },
    },
    ui: {
      pageBg: '#f6f8fa', pageText: '#1a2c44',
      headerBg: '#ffffff', headerBorder: '#e3e8ee', headerTitle: '#1a2c44', headerDim: '#696f88',
      headerChipBg: '#f6f8fa', headerChipFg: '#414552', headerChipActiveBg: '#1a2c44', headerChipActiveFg: '#fff',
      headerPageActiveBg: '#5469d4', headerPageActiveFg: '#fff',
      footerBg: '#1a2c44', footerFg: '#a3b1c6', footerStrong: '#fff',
      avatarRing: '#ffffff', coverHeroFg: 'rgba(255,255,255,.9)',
      coverPlaceholder: '#696f88', gridTileBg: 'rgba(84,105,212,.08)',
      videoBadgeBg: 'rgba(10,20,40,.75)', videoBadgeFg: '#fff',
      gradHero: 'linear-gradient(135deg,#1a2c44 0%,#5469d4 60%,#8ca6f0 100%)',
      gradCover1: 'linear-gradient(135deg,#e6ebf5,#d5def0)',
      gradCover2: 'linear-gradient(135deg,#eef1f7,#e0e6f2)',
      panelBg: '#ffffff', panelBorder: '#e3e8ee', dashBorder: '#d8dee4',
      primaryText: '#5469d4', primaryLight: '#e8ebf8', primaryBorder: '#5469d4',
      textSecondary: '#414552', textMuted: '#696f88',
    },
  },

  // —— Notion Warm：暖灰阶 + 无阴影靠边框分区 + 灰底方角按钮 ——
  notion: {
    key: 'notion', label: 'Notion Warm', dark: false,
    desc: 'notion.com 实测：暖灰阶 #f6f5f4/#dfdcd9/#a39e98 · 无阴影靠边框分区 · 蓝主色 #2383e2',
    // 字排印档：字重普遍很轻（标题也只 600）+ 字距 0 + 行高最宽松；密度最宽（卡片 24/表格行高松）
    typo: { ls: '0', titleW: 680, strongW: 600, bodyW: 400, lh: 1.65 },
    densityTweak: { cardPadding: 20, blockGap: 16, cellPad: 11 },
    antd: {
      token: {
        fontFamily: FONT, fontSize: 14,
        colorPrimary: '#2383e2', colorInfo: '#2383e2',
        colorBgLayout: '#ffffff', colorBgContainer: '#ffffff', colorBgElevated: '#ffffff',
        colorBorder: '#dfdcd9', colorBorderSecondary: '#e9e7e4',
        colorText: '#191918', colorTextSecondary: '#494744', colorTextTertiary: '#78736f',
        borderRadius: 6, borderRadiusLG: 8, controlHeight: 32,
        boxShadow: 'none', boxShadowSecondary: '0 3px 12px rgba(15,15,15,.08)',
      },
      components: {
        Card: { boxShadow: 'none', bodyPadding: 20, headerPadding: 20, bodyPaddingSM: 20, headerPaddingSM: 20 },
        Table: { headerBg: '#f7f7f5', headerColor: '#78736f', rowHoverBg: '#f7f7f5', headerSplitColor: 'transparent', cellPaddingBlock: 11, cellPaddingInline: 12 },
        Tabs: { itemColor: '#78736f', itemHoverColor: '#191918', itemSelectedColor: '#191918', inkBarColor: '#2383e2' },
        Tag: { defaultBg: '#f1f0ee', defaultColor: '#494744', borderRadiusSM: 3 },
        Button: { defaultBg: '#f1f0ee', defaultBorderColor: '#f1f0ee', defaultColor: '#191918', borderRadius: 4, fontWeight: 500 },
        Statistic: { contentFontSize: 26, titleFontSize: 13 },
      },
    },
    ui: {
      pageBg: '#ffffff', pageText: '#191918',
      headerBg: '#ffffff', headerBorder: '#e9e7e4', headerTitle: '#191918', headerDim: '#78736f',
      headerChipBg: '#f1f0ee', headerChipFg: '#494744', headerChipActiveBg: '#191918', headerChipActiveFg: '#fff',
      headerPageActiveBg: '#2383e2', headerPageActiveFg: '#fff',
      footerBg: '#f7f7f5', footerFg: '#78736f', footerStrong: '#191918',
      avatarRing: '#ffffff', coverHeroFg: '#78736f',
      coverPlaceholder: '#a39e98', gridTileBg: '#f1f0ee',
      videoBadgeBg: 'rgba(25,25,24,.8)', videoBadgeFg: '#fff',
      gradHero: 'linear-gradient(120deg,#fbeedd 0%,#e7f0f7 55%,#f6e8ee 100%)',
      gradCover1: 'linear-gradient(135deg,#f4f2ef,#e9e7e2)',
      gradCover2: 'linear-gradient(135deg,#f7f6f4,#eceae5)',
      panelBg: '#ffffff', panelBorder: '#e9e7e4', dashBorder: '#dfdcd9',
      primaryText: '#2383e2', primaryLight: '#e8f2fc', primaryBorder: '#2383e2',
      textSecondary: '#494744', textMuted: '#78736f',
    },
  },

  // —— classic：本项目原中立基准（对照，看得出三家的提升在哪） ——
  classic: {
    key: 'classic', label: 'antd 经典（对照）', dark: false,
    desc: '原中立基准：蓝主色 #3b82f6 + 灰实色边框 + antd 默认观感',
    // 字排印档：antd 默认——600/600 两档、无字距、行高默认
    typo: { ls: '0', titleW: 700, strongW: 600, bodyW: 400, lh: 1.7 },
    densityTweak: {},
    antd: { ...antdTheme, token: { ...antdTheme.token, borderRadius: 8, borderRadiusLG: 10, colorBgLayout: '#f7f8fa', colorBorderSecondary: '#eef0f3' }, components: { ...antdTheme.components, Card: { ...((antdTheme.components || {}).Card || {}), boxShadow: '0 1px 3px rgba(16,24,40,.07)', bodyPadding: 24, headerPadding: 24 }, Button: { ...((antdTheme.components || {}).Button || {}), primaryShadow: '0 1px 2px rgba(37,99,235,.25)' } } },
    ui: {
      pageBg: '#f5f6f8', pageText: '#111827',
      headerBg: '#111', headerBorder: 'rgba(255,255,255,.12)', headerTitle: '#fff', headerDim: '#888',
      headerChipBg: 'rgba(255,255,255,.12)', headerChipFg: '#ddd', headerChipActiveBg: '#fff', headerChipActiveFg: '#111',
      headerPageActiveBg: '#2563eb', headerPageActiveFg: '#fff',
      footerBg: '#111', footerFg: '#999', footerStrong: '#ddd',
      avatarRing: '#ffffff', coverHeroFg: 'rgba(255,255,255,.85)',
      coverPlaceholder: '#8a9098', gridTileBg: 'rgba(255,255,255,.65)',
      videoBadgeBg: 'rgba(0,0,0,.75)', videoBadgeFg: '#fff',
      gradHero: GRADS.hero, gradCover1: GRADS.cover1, gradCover2: GRADS.cover2,
      panelBg: '#ffffff', panelBorder: '#e4e7ec', dashBorder: '#e4e7ec',
      primaryText: '#2563eb', primaryLight: '#eff6ff', primaryBorder: '#3b82f6',
      textSecondary: '#475467', textMuted: '#98a2b3',
    },
  },
}

// —— Linear 官方动效/分层/表面阶梯工程约束（linear.app/code 270 个 CSS 变量实测，2026-01 调研）——
// 缓动：16 条 in/out/in-out × quad~expo/circ 中最常用 4 条；时长两档 0.1s/0.25s
export const EASING = {
  outQuart: 'cubic-bezier(.165,.84,.44,1)',    // 常用出场
  outExpo: 'cubic-bezier(.19,1,.22,1)',        // 强减速
  inOutQuint: 'cubic-bezier(.86,0,.07,1)',     // 大位移往返
  outCirc: 'cubic-bezier(0,.55,.45,1)',
}
export const DURATION = { quick: '0.1s', regular: '0.25s' }
// z-index 分层：覆盖层按功能预分配，禁止随手写 z-index
export const LAYER = {
  footer: 50, header: 100, overlay: 500, popover: 600, commandMenu: 650,
  dialog: 700, dialogOverlay: 699, toasts: 800, tooltip: 1100, contextMenu: 1200,
}
// 四级表面阶梯：dark=营销页锚定色起步；light=产品内官方阶梯。层级靠阶梯+1px hairline，不用阴影
export const SURFACE = {
  dark: ['#010102', '#0f1011', '#1c1c1f', '#23252a'],
  light: ['#ffffff', '#f8f8f8', '#f4f4f4', '#f0f0f0'],
}

export const SKIN_ORDER = ['linear', 'linearLight', 'stripe', 'notion', 'classic']
