import { useState } from 'react'
import { Button, Tabs, Input, Tooltip, Tag } from 'antd'
import { useSkin } from '../SkinContext'
import { DENSITY, FONT_SIZES, SPACING, SEMANTIC } from '../tokens'
import { TASK_DETAIL, STATUS_META } from '../data-tasks'

// **bold** 简易解析 → <b>
const bold = (text, strongW) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((p, i) =>
    p.startsWith('**') ? <b key={i} style={{ fontWeight: strongW }}>{p.slice(2, -2)}</b> : p
  )
}

export default function TaskDetailPage() {
  const SKIN = useSkin()
  const UI = SKIN.ui
  const T = TASK_DETAIL
  const stSem = SEMANTIC[STATUS_META[T.status].tone === 'success' ? 'success' : 'info']

  const [tab, setTab] = useState('会话')
  const [input, setInput] = useState('')

  const card = {
    background: UI.panelBg, border: `1px solid ${UI.panelBorder}`, borderRadius: DENSITY.ops.radiusCard,
    maxWidth: '100%',
  }
  const sessionItem = (s, activeOn) => ({
    display: 'flex', alignItems: 'center', gap: 8,
    padding: `7px 10px`, borderRadius: 6, cursor: 'pointer', fontSize: 13,
    background: activeOn ? UI.primaryLight : 'transparent',
    color: activeOn ? UI.primaryText : UI.textSecondary,
    fontWeight: activeOn ? UI.typo.strongW : 400,
    marginBottom: 1, overflow: 'hidden',
  })

  // 消息块渲染
  const renderBlock = (b, i) => {
    const sw = UI.typo.strongW
    if (b.kind === 'p') return <p key={i} style={{ margin: `0 0 ${SPACING.sm}`, color: UI.textSecondary, lineHeight: 1.75 }}>{bold(b.text, sw)}</p>
    if (b.kind === 'h') return <div key={i} style={{ fontWeight: sw, fontSize: FONT_SIZES.body + 1, marginBottom: SPACING.sm, marginTop: SPACING.md }}>{b.text}</div>
    if (b.kind === 'danger') return (
      <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: sw, color: SEMANTIC.danger.base, marginBottom: SPACING.sm }}>
        <span style={{ fontSize: 14 }}>❌</span>{b.text}
      </div>
    )
    if (b.kind === 'list') return (
      <ul key={i} style={{ margin: `0 0 ${SPACING.sm}`, paddingLeft: 20, color: UI.textSecondary, lineHeight: 1.9 }}>
        {b.items.map((it, j) => <li key={j}>{bold(it, sw)}</li>)}
      </ul>
    )
    if (b.kind === 'tool') return (
      <div key={i} style={{ ...card, borderRadius: 6, padding: `8px 12px`, marginBottom: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: UI.textMuted, cursor: 'pointer' }}>
        <span style={{ color: UI.textMuted }}>›</span>
        <span style={{ color: UI.primaryText, fontFamily: 'monospace', flexShrink: 0 }}>🛠 {b.title}</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0, opacity: .75 }}>{b.summary}</span>
        <span style={{ color: b.ok === false ? SEMANTIC.danger.base : SEMANTIC.success.base, flexShrink: 0 }}>{b.ok === false ? '✗' : '✓'}</span>
      </div>
    )
    return null
  }

  return (
    <div style={{ maxWidth: 1440, margin: '0 auto', padding: SPACING['2xl'], fontSize: FONT_SIZES.body, color: UI.pageText, letterSpacing: UI.typo.ls }}>
      <style>{`.ant-tabs-tab{ letter-spacing: inherit; }`}</style>

      {/* 顶栏：返回 + 标题 + ID + 配置 + 状态 + 操作（ARTEX 同构） */}
      <div style={{ display: 'flex', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm }}>
        <a onClick={() => { window.location.hash = `${SKIN.key}/tasks` }} style={{ color: UI.textSecondary, fontSize: 16 }}>←</a>
        <span style={{ fontSize: 17, fontWeight: UI.typo.strongW, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{T.title}</span>
        <span style={{ ...card, borderRadius: 5, padding: '1px 8px', fontSize: 12, color: UI.textMuted, fontFamily: 'monospace', flexShrink: 0 }}>{T.id}</span>
        <span style={{ marginLeft: 'auto' }} />
        <Button size="small">⚙ {T.config}</Button>
        <Tag style={{ color: stSem.base, background: stSem.bg, border: 'none', borderRadius: 999, fontSize: 12 }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: stSem.base, marginRight: 6 }} />
          {STATUS_META[T.status].label}
        </Tag>
        <Tooltip title="删除任务"><Button size="small" danger>🗑</Button></Tooltip>
        <Button size="small" type="primary">✓ 已完成</Button>
      </div>
      <div style={{ color: UI.textMuted, fontSize: 13, marginBottom: SPACING.md, marginLeft: 30 }}>{T.desc}</div>

      {/* Tab 导航 */}
      <Tabs
        activeKey={tab} onChange={setTab}
        items={T.tabs.map(t => ({ key: t, label: t }))}
        style={{ marginBottom: SPACING.lg }}
      />

      {/* 两栏主体：左会话树 + 右消息流 */}
      <div style={{ display: 'flex', gap: SPACING.lg, alignItems: 'stretch' }}>

        {/* 左：会话列表 */}
        <div style={{ ...card, width: 300, flexShrink: 0, padding: SPACING.md, alignSelf: 'flex-start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}>
            <span style={{ fontWeight: UI.typo.strongW, fontSize: 13 }}>会话列表</span>
            <span style={{ fontSize: 11, color: SEMANTIC.success.base }}>● 实时</span>
          </div>
          <div style={{ fontSize: 12, color: UI.textMuted, padding: `6px 10px`, borderTop: `1px solid ${UI.panelBorder}`, borderBottom: `1px solid ${UI.panelBorder}`, marginBottom: SPACING.sm }}>
            任务总计 · 入 <b style={{ color: UI.textSecondary }}>{T.tokenStats.in}</b>　缓 <b style={{ color: UI.textSecondary }}>{T.tokenStats.cache}</b>　出 <b style={{ color: UI.textSecondary }}>{T.tokenStats.out}</b>
          </div>
          {T.sessionGroups.map(g => (
            <div key={g.name} style={{ marginBottom: SPACING.md }}>
              <div style={{ fontSize: 12, color: UI.textMuted, padding: `4px 10px`, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{g.name === '主 Agent' ? '👤' : g.name === '规划 Planner' ? '🧭' : g.name === '系统审计' ? '🛡' : '⚙'}</span>{g.name}
                {g.name === '主 Agent' && <span style={{ marginLeft: 'auto', color: UI.textMuted, fontSize: 12 }}>＋ 新建</span>}
              </div>
              {g.sessions.map(s => (
                <div key={`${g.name}-${s.no}`} style={sessionItem(s.selected)}>
                  <span style={{ fontSize: 12, flexShrink: 0, color: s.ok === false ? SEMANTIC.danger.base : s.pending ? SEMANTIC.warning.base : SEMANTIC.success.base }}>
                    {s.ok === false ? '✗' : s.pending ? '◐' : '✓'}
                  </span>
                  <span style={{ fontFamily: 'monospace', flexShrink: 0 }}>#{s.no}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.label === '主 Agent · 会话 #1' ? s.label : s.label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* 右：消息流（minWidth 0：flex 子项默认 min-width auto，不置 0 会被 nowrap 长文本撑爆页面） */}
        <div style={{ ...card, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 640 }}>
          {/* 消息流 header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: SPACING.md, padding: `${SPACING.md} ${SPACING.lg}`, borderBottom: `1px solid ${UI.panelBorder}`, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: UI.typo.strongW }}>主 Agent · 会话 #1</span>
            <Button size="small">⇄ 旁路提问</Button>
            <span style={{ ...card, borderRadius: 12, padding: '1px 10px', fontSize: 12, color: UI.textSecondary }}>zgb</span>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: UI.textMuted, display: 'inline-flex', gap: SPACING.md, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span>input <b style={{ color: UI.textSecondary }}>{T.sessionStats.in}</b></span>
              <span>cache <b style={{ color: UI.textSecondary }}>{T.sessionStats.cache}</b></span>
              <span>output <b style={{ color: UI.textSecondary }}>{T.sessionStats.out}</b></span>
              <span>⏱ {T.sessionStats.elapsed}</span>
              <span style={{ color: SEMANTIC.success.base }}>可交互</span>
            </span>
          </div>

          {/* 消息区 */}
          <div style={{ flex: 1, padding: SPACING.lg, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: SPACING.lg, maxHeight: 560 }}>
            {T.messages.map((m, i) => m.role === 'user' ? (
              <div key={i} style={{ alignSelf: 'flex-end', maxWidth: '72%' }}>
                <div style={{ background: UI.primaryLight, border: `1px solid ${UI.primaryBorder}`, borderRadius: 10, padding: `${SPACING.sm} ${SPACING.md}`, color: UI.pageText }}>
                  {m.text}
                </div>
                <div style={{ fontSize: 11, color: UI.textMuted, textAlign: 'right', marginTop: 4 }}>{m.time}</div>
              </div>
            ) : (
              <div key={i} style={{ maxWidth: '86%' }}>
                <div style={{ ...card, borderRadius: 8, padding: SPACING.md }}>
                  {m.blocks.map(renderBlock)}
                </div>
                <div style={{ fontSize: 11, color: UI.textMuted, marginTop: 4 }}>{m.time}</div>
              </div>
            ))}
          </div>

          {/* 底部输入条 */}
          <div style={{ padding: SPACING.md, borderTop: `1px solid ${UI.panelBorder}` }}>
            <Input.TextArea
              value={input} onChange={e => setInput(e.target.value)}
              placeholder="给主 Agent 发消息，@ 引用漏洞、资产等…"
              autoSize={{ minRows: 1, maxRows: 4 }}
              style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: 0, color: UI.pageText, resize: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.sm }}>
              <span style={{ fontSize: 12, color: UI.textMuted }}>📎 附件</span>
              <Button type="primary" size="small" shape="circle">↑</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
