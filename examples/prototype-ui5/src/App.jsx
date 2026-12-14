import { useState, useEffect } from 'react'
import { ConfigProvider } from 'antd'
import { SKINS, SKIN_ORDER, DURATION, LAYER } from './tokens'
import { SkinContext } from './SkinContext'
import AntdPage from './pages/AntdPage'
import ListPage from './pages/ListPage'
import TaskListPage from './pages/TaskListPage'
import TaskDetailPage from './pages/TaskDetailPage'

// 页面体系：任务系统（新业务，ARTEX 蓝本）+ 账号系统（社媒运营，原 demo）
const PAGES = {
  tasks: { label: '任务列表', comp: <TaskListPage />, footer: null },
  task: { label: '任务详情', comp: <TaskDetailPage />, footer: null },
  list: { label: '账号列表', comp: <ListPage />, footer: null },
  detail: { label: '账号详情', comp: <AntdPage />, footer: null },
}

export default function App() {
  const readHash = () => {
    const [s, p] = window.location.hash.slice(1).split('/')
    return { s: SKINS[s] ? s : 'linear', p: PAGES[p] ? p : 'task' }
  }
  const [page, setPage] = useState(() => readHash().p)
  const [skinKey, setSkinKey] = useState(() => readHash().s)
  const skin = SKINS[skinKey]
  const ui = skin.ui

  const syncHash = (s, p) => { window.location.hash = `${s}/${p}` }
  const switchSkin = (k) => { setSkinKey(k); syncHash(k, page) }
  const switchPage = (p) => { setPage(p); syncHash(skinKey, p) }

  // body 背景/字体/字距跟随风格档（根 div 之外的区域 + 非 antd 元素）
  useEffect(() => {
    document.body.style.background = ui.pageBg
    document.body.style.fontFamily = (skin.antd.token && skin.antd.token.fontFamily) || document.body.style.fontFamily
    document.body.style.letterSpacing = skin.typo.ls
  }, [skinKey])

  // hash 直达/浏览器回退：hashchange 同步 skin+page（跨页跳转改 hash 即生效）
  useEffect(() => {
    const onHash = () => { const { s, p } = readHash(); setSkinKey(s); setPage(p) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const chip = (activeOn) => ({
    padding: '6px 14px', borderRadius: 18, cursor: 'pointer', fontSize: 13,
    border: `1px solid ${activeOn ? 'transparent' : ui.headerBorder}`,
    background: activeOn ? ui.headerChipActiveBg : ui.headerChipBg,
    color: activeOn ? ui.headerChipActiveFg : ui.headerChipFg,
    fontWeight: activeOn ? 700 : 400,
  })

  return (
    <SkinContext.Provider value={{ ...skin, ui: { ...skin.ui, typo: skin.typo } }}>
      <ConfigProvider theme={skin.antd}>
        <div style={{ minHeight: '100vh', background: ui.pageBg, color: ui.pageText, transition: `background ${DURATION.regular}` }}>
          {/* 顶部切换条（调研工具，不属于页面本身） */}
          <div style={{
            position: 'sticky', top: 0, zIndex: LAYER.header, background: ui.headerBg, color: ui.headerTitle,
            borderBottom: `1px solid ${ui.headerBorder}`,
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', flexWrap: 'wrap',
          }}>
            <span style={{ fontSize: 12, color: ui.headerDim, fontWeight: 700 }}>任务系统</span>
            <button onClick={() => switchPage('tasks')} style={{ ...chip(page === 'tasks'), background: page === 'tasks' ? ui.headerPageActiveBg : ui.headerChipBg, color: page === 'tasks' ? ui.headerPageActiveFg : ui.headerDim, fontWeight: 700 }}>任务列表</button>
            <button onClick={() => switchPage('task')} style={{ ...chip(page === 'task'), background: page === 'task' ? ui.headerPageActiveBg : ui.headerChipBg, color: page === 'task' ? ui.headerPageActiveFg : ui.headerDim, fontWeight: 700 }}>任务详情</button>

            <span style={{ color: ui.headerDim }}>｜</span>
            <span style={{ fontSize: 12, color: ui.headerDim, fontWeight: 700 }}>账号系统</span>
            <button onClick={() => switchPage('list')} style={{ ...chip(page === 'list'), background: page === 'list' ? ui.headerPageActiveBg : ui.headerChipBg, color: page === 'list' ? ui.headerPageActiveFg : ui.headerDim, fontWeight: 700 }}>列表页</button>
            <button onClick={() => switchPage('detail')} style={{ ...chip(page === 'detail'), background: page === 'detail' ? ui.headerPageActiveBg : ui.headerChipBg, color: page === 'detail' ? ui.headerPageActiveFg : ui.headerDim, fontWeight: 700 }}>详情页</button>

            <span style={{ color: ui.headerDim }}>｜</span>
            <span style={{ fontSize: 12, color: ui.headerDim }}>风格</span>
            {SKIN_ORDER.map(k => (
              <button key={k} onClick={() => switchSkin(k)} style={chip(skinKey === k)}>
                {SKINS[k].label}
              </button>
            ))}
            <span style={{ marginLeft: 'auto', fontSize: 12, color: ui.headerDim }}>
              antd 单主库 · 统一 tokens · 风格档 {skin.desc}
            </span>
          </div>

          {PAGES[page].comp}

          <div style={{ background: ui.footerBg, color: ui.footerFg, fontSize: 12, padding: '14px 20px', lineHeight: 1.8 }}>
            <b style={{ color: ui.footerStrong }}>风格档</b>：{skin.desc}。切顶栏「风格」对比四档（Linear / Stripe / Notion / antd 经典）——差异覆盖色彩 + 字排印（可变字重/字距/行高）+ 密度 + 组件形态四层。
          </div>
        </div>
      </ConfigProvider>
    </SkinContext.Provider>
  )
}
