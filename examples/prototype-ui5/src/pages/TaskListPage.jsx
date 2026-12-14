import { useMemo, useState } from 'react'
import { Button, Input, Select, Table, Tabs, Tag, Progress } from 'antd'
import { useSkin } from '../SkinContext'
import { DENSITY, FONT_SIZES, SPACING, SEMANTIC } from '../tokens'
import { TASKS, TYPE_META, STATUS_META } from '../data-tasks'

const { Search } = Input

export default function TaskListPage() {
  const SKIN = useSkin()
  const UI = SKIN.ui
  const D = { ...DENSITY.ops, ...(SKIN.densityTweak || {}) }

  // 状态徽标：SEMANTIC 四件套（信息蓝/成功绿/危险红/警告橙）+ inline Tag（同 ListPage 模式）
  const statusChip = (tone, label) => (
    <Tag style={{ color: SEMANTIC[tone].base, background: SEMANTIC[tone].bg, border: 'none', borderRadius: 999, fontSize: FONT_SIZES.caption }}>
      <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: SEMANTIC[tone].base, marginRight: 6 }} />
      {label}
    </Tag>
  )

  const cardStyle = {
    background: UI.panelBg, border: `1px solid ${UI.panelBorder}`, borderRadius: D.radiusCard,
    padding: D.cardPadding, marginBottom: SPACING.lg,
  }
  const groupStyle = (activeOn) => ({
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: `7px ${SPACING.md}`, borderRadius: 6, cursor: 'pointer', fontSize: 13,
    color: activeOn ? UI.primaryText : UI.pageText,
    background: activeOn ? UI.primaryLight : 'transparent',
    fontWeight: activeOn ? UI.typo.strongW : 400,
    marginBottom: 2,
  })

  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('all')
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState([])

  const filtered = useMemo(() => TASKS.filter(t =>
    (tab === 'all' || t.status === tab) &&
    (type === 'all' || t.type === type) &&
    (!keyword || t.title.toLowerCase().includes(keyword.toLowerCase()))
  ), [keyword, type, tab])

  const countBy = s => TASKS.filter(t => t.status === s).length

  const columns = [
    {
      title: '任务 ID', dataIndex: 'id', width: 70, render: id => <span style={{ fontFamily: 'monospace', fontSize: 13 }}>#{id}</span>,
    },
    {
      title: '任务标题', dataIndex: 'title', width: 240, ellipsis: true,
      render: (t, r) => <span style={{ color: UI.primaryText, fontWeight: UI.typo.strongW, cursor: 'pointer' }} onClick={() => { window.location.hash = `${SKIN.key}/task` }}>{t}</span>,
    },
    { title: '类型', dataIndex: 'type', width: 90, render: k => k && <span style={{ fontSize: 13, color: UI.textSecondary }}>{TYPE_META[k]}</span> },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: s => statusChip(STATUS_META[s].tone, STATUS_META[s].label),
    },
    {
      title: '进度', dataIndex: 'progress', width: 110,
      render: (p, r) => <Progress percent={p} size="small" strokeColor={r.status === 'failed' ? SEMANTIC.danger.base : SKIN.antd.token.colorPrimary} showInfo={false} />,
    },
    { title: '发现', dataIndex: 'findings', width: 60, align: 'right', render: n => <span style={{ fontFamily: 'monospace' }}>{n}</span> },
    { title: 'Agent', dataIndex: 'agents', width: 70, align: 'right', render: n => <span style={{ fontFamily: 'monospace' }}>{n}</span> },
    { title: '负责人', dataIndex: 'owner', width: 70 },
    { title: '更新时间', dataIndex: 'updated', width: 95, render: t => <span style={{ color: UI.textMuted, fontSize: 13 }}>{t}</span> },
    {
      title: '操作', key: 'op', width: 115,
      render: () => (
        <span style={{ display: 'inline-flex', gap: SPACING.md }}>
          <a onClick={() => { window.location.hash = `${SKIN.key}/task` }} style={{ color: UI.primaryText }}>详情</a>
          <a style={{ color: UI.primaryText }}>停止</a>
          <a style={{ color: UI.primaryText }}>更多</a>
        </span>
      ),
    },
  ]

  return (
    <div style={{ maxWidth: D.container || 1440, margin: '0 auto', padding: SPACING['2xl'], fontSize: FONT_SIZES.body, color: UI.pageText, letterSpacing: UI.typo.ls, lineHeight: UI.typo.lh }}>
      <style>{`.task-title:hover{ text-decoration: underline; } .ant-table-cell{ font-size: ${D.tableFontSize || FONT_SIZES.body}px; }`}</style>

      {/* 页头 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg }}>
        <span style={{ fontSize: 18, fontWeight: UI.typo.strongW }}>任务中心</span>
        <div style={{ display: 'flex', gap: SPACING.md }}>
          <Button>刷 新</Button>
          <Button type="primary">+ 新建任务</Button>
        </div>
      </div>

      {/* 左分组统计 + 右筛选 */}
      <div style={{ display: 'flex', gap: SPACING.lg, alignItems: 'flex-start' }}>
        <div style={{ ...cardStyle, width: 200, flexShrink: 0, padding: SPACING.md, marginBottom: 0 }}>
          <div style={{ fontSize: 12, color: UI.textMuted, marginBottom: SPACING.sm, padding: `0 ${SPACING.md}` }}>按状态</div>
          <div style={groupStyle(tab === 'all')} onClick={() => setTab('all')}><span>全部</span><span style={{ color: UI.textMuted }}>128</span></div>
          <div style={groupStyle(tab === 'running')} onClick={() => setTab('running')}><span>进行中</span><span style={{ color: UI.textMuted }}>{countBy('running')}</span></div>
          <div style={groupStyle(tab === 'done')} onClick={() => setTab('done')}><span>已完成</span><span style={{ color: UI.textMuted }}>{countBy('done')}</span></div>
          <div style={groupStyle(tab === 'failed')} onClick={() => setTab('failed')}><span>失败</span><span style={{ color: UI.textMuted }}>{countBy('failed')}</span></div>
          <div style={groupStyle(tab === 'pending')} onClick={() => setTab('pending')}><span>待开始</span><span style={{ color: UI.textMuted }}>{countBy('pending')}</span></div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', gap: SPACING.md, alignItems: 'center' }}>
              <Search placeholder="搜索任务标题" style={{ width: 260 }} onChange={e => setKeyword(e.target.value)} allowClear />
              <Select value={type} onChange={setType} style={{ width: 140 }}
                options={[{ value: 'all', label: '全部类型' }, ...Object.entries(TYPE_META).map(([k, v]) => ({ value: k, label: v }))]} />
              <Button>时间范围</Button>
              <Button>展开高级</Button>
            </div>
          </div>

          {/* Tab 统计 */}
          <div style={cardStyle}>
            <Tabs
              activeKey={tab} onChange={setTab}
              items={[
                { key: 'all', label: `全部 (${TASKS.length})` },
                { key: 'running', label: `进行中 (${countBy('running')})` },
                { key: 'done', label: `已完成 (${countBy('done')})` },
                { key: 'failed', label: `失败 (${countBy('failed')})` },
                { key: 'pending', label: `待开始 (${countBy('pending')})` },
              ]}
            />
            {/* 工具条 */}
            <div style={{ display: 'flex', gap: SPACING.md, alignItems: 'center', margin: `${SPACING.md} 0 ${SPACING.lg}` }}>
              <Button type="primary">+ 新建任务</Button>
              <Button>导出报告</Button>
              <span style={{ marginLeft: 'auto', fontSize: 13, color: UI.textMuted }}>按更新时间</span>
              <Button disabled={selected.length === 0}>批量操作{selected.length > 0 ? `（已选 ${selected.length}）` : ''}</Button>
            </div>

            <Table
              rowKey="id"
              columns={columns}
              dataSource={filtered}
              size="small"
              scroll={{ x: 1060 }}
              pagination={{ pageSize: 10, showTotal: n => `共 ${n} 条` }}
              rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
              locale={{ emptyText: (
                <div style={{ padding: '48px 0', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: SPACING.md }}>🎯</div>
                  <div style={{ fontWeight: UI.typo.strongW, marginBottom: SPACING.sm }}>没有符合条件的任务</div>
                  <div style={{ color: UI.textMuted, fontSize: 13 }}>换个筛选条件，或新建一个渗透任务。</div>
                </div>
              ) }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
