// 列表页 · 运营档首个落地页（设计规范 v1.1：0.2 运营档 + 4.4 antd 映射 + 《列表页设计规范》十模块）
// v1.2：接入风格档 SKINS（Linear Dark / Stripe Light / Notion Warm / classic），观感层全部走 ui.* 引用
import { useMemo, useState } from 'react'
import { Button, Checkbox, DatePicker, Input, Modal, Select, Space, Table, Tabs, Tag, Tooltip, message } from 'antd'
import { DENSITY, FONT_SIZES, FONT_WEIGHTS, SPACING, makeStatusSet } from '../tokens'
import { useSkin } from '../SkinContext'
import { LIST_GROUPS, LIST_ROWS, LIST_TABS } from '../data'

const OPS = DENSITY.ops // 运营档密度：卡片 8 / 控件 6 / 控件高 32 / 容器 1440

// 状态文案（视觉四件套由 makeStatusSet 按档位深浅预生成）
const STATUS_LABELS = { normal: '正常', pending: '待审核', error: '异常', disabled: '停用' }

export default function ListPage() {
  const SKIN = useSkin()
  const UI = SKIN.ui
  // 密度 = 运营档骨架 + 风格档微调（stripe 控件 32/表格 13px；notion 行高松 cellPad 14）
  const D = { ...DENSITY.ops, ...(SKIN.densityTweak || {}) }

  // 手写面板样式（antd Card 之外的分区容器）——跟随风格档
  const cardStyle = {
    background: UI.panelBg, border: `1px solid ${UI.panelBorder}`, borderRadius: OPS.radiusCard,
    padding: D.cardPadding, marginBottom: SPACING.lg,
  }
  const labelStyle = { fontSize: FONT_SIZES.caption, color: UI.textMuted }

  const [group, setGroup] = useState('全部')
  const [tab, setTab] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [platform, setPlatform] = useState(undefined)
  const [advOpen, setAdvOpen] = useState(false)
  const [region, setRegion] = useState(undefined)
  const [fansMin, setFansMin] = useState('')
  const [fansMax, setFansMax] = useState('')
  const [batch, setBatch] = useState(false)
  const [selected, setSelected] = useState([])

  // 状态四件套（深浅档位自适应：深色下文字亮化、透明底加浓、圆点描边混暗）
  const ST = useMemo(() => {
    const set = makeStatusSet(SKIN.dark)
    const out = {}
    Object.entries(STATUS_LABELS).forEach(([k, l]) => { out[k] = { label: l, ...set[k] } })
    return out
  }, [SKIN.dark])

  // 高级筛选：范围 min > max 时查询置灰（列表页规范【补】：避免查出空集用户懵）
  const rangeInvalid = fansMin !== '' && fansMax !== '' && Number(fansMin) > Number(fansMax)

  const filtered = useMemo(() => LIST_ROWS.filter(r => {
    if (tab !== 'all' && r.status !== tab) return false
    if (keyword && !r.name.includes(keyword)) return false
    if (platform && r.platform !== platform) return false
    return true
  }), [tab, keyword, platform])

  const chips = [
    keyword && { label: `名称含「${keyword}」`, clear: () => setKeyword('') },
    platform && { label: `平台：${platform}`, clear: () => setPlatform(undefined) },
    region && { label: `地区：${region}`, clear: () => setRegion(undefined) },
  ].filter(Boolean)

  // 重置 = 清空所有条件；刷新 = 按当前条件重新请求（规范 5.6）
  const resetAll = () => { setKeyword(''); setPlatform(undefined); setRegion(undefined); setFansMin(''); setFansMax(''); setTab('all') }

  const doExport = () => message.success('已提交导出任务，完成后可在消息中心下载') // 5.2：异步成功指明去哪看结果

  const batchDelete = () => {
    Modal.confirm({
      title: `批量删除 ${selected.length} 个账号`,
      content: '将删除选中账号及其全部授权关系与内容数据，此操作不可恢复。',
      okText: '删除', okType: 'danger',
      onOk: () => { message.success(`已删除 ${selected.length} 个账号`); setSelected([]) },
    })
  }

  const columns = [
    {
      title: '账号名称', dataIndex: 'name', width: 180,
      render: t => <span className="lp-main-name" style={{ color: UI.primaryText, fontWeight: UI.typo.strongW, fontSize: FONT_SIZES.body, cursor: 'pointer' }}>{t}</span>,
    },
    { title: '平台', dataIndex: 'platform', width: 80 },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: k => (
        <Tag style={{ color: ST[k].c, background: ST[k].bg, border: 'none', borderRadius: 999, fontSize: FONT_SIZES.caption }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: ST[k].dot, marginRight: 6 }} />
          {ST[k].label}
        </Tag>
      ),
    },
    { title: '粉丝数', dataIndex: 'fans', width: 90, align: 'right' },
    { title: '互动率', dataIndex: 'rate', width: 80, align: 'right' },
    { title: '地区', dataIndex: 'region', width: 70 },
    {
      title: '更新时间', dataIndex: 'updated', width: 140,
      render: t => <Tooltip title={t.abs}><span style={{ fontSize: FONT_SIZES.secondary, color: UI.textMuted }}>{t.rel}</span></Tooltip>,
    },
    {
      title: '操作', key: 'op', width: 140,
      render: () => (
        <Space size={SPACING.xs}>
          <Button type="link" size="small" style={{ padding: 0, height: 'auto' }}>编辑</Button>
          <Button type="link" size="small" style={{ padding: 0, height: 'auto' }}>停用</Button>
          <Button type="link" size="small" style={{ padding: 0, height: 'auto' }}>更多</Button>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ maxWidth: OPS.container, margin: '0 auto', padding: SPACING['2xl'], fontSize: FONT_SIZES.body, color: UI.pageText, letterSpacing: UI.typo.ls, lineHeight: UI.typo.lh }}>
      <style>{`.lp-main-name:hover{ text-decoration: underline; } .ant-table-cell{ font-size: ${D.tableFontSize || FONT_SIZES.body}px; }`}</style>

      {/* ① 标题栏 */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: SPACING.lg }}>
        <span style={{ fontSize: FONT_SIZES.strong, fontWeight: UI.typo.strongW }}>账号管理</span>
        <Space size={SPACING.sm} style={{ marginLeft: 'auto' }}>
          <Tooltip title="按当前条件重新请求"><Button size="small">刷新</Button></Tooltip>
          <Tooltip title="清空全部筛选条件"><Button size="small" onClick={resetAll}>重置</Button></Tooltip>
        </Space>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: SPACING.lg }}>
        {/* ② 左侧分组区 */}
        <div style={{ ...cardStyle, padding: SPACING.md, marginBottom: 0, alignSelf: 'start' }}>
          {LIST_GROUPS.map(g => (
            <div
              key={g.name} onClick={() => setGroup(g.name)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                padding: `6px ${SPACING.sm}`, borderRadius: OPS.radiusControl, marginBottom: 2,
                background: group === g.name ? UI.primaryLight : 'transparent',
                color: group === g.name ? UI.primaryText : UI.textSecondary,
                fontWeight: group === g.name ? FONT_WEIGHTS.semibold : FONT_WEIGHTS.regular,
              }}
            >
              <span>{g.name}</span>
              <span style={labelStyle}>{g.count}</span>
            </div>
          ))}
        </div>

        <div style={{ minWidth: 0 }}>
          {/* ③ 普通搜索（常驻 ≤1 行）+ ④ 高级搜索（折叠） */}
          <div style={cardStyle}>
            <Space wrap size={SPACING.md}>
              <Input
                placeholder="搜索账号名称" allowClear style={{ width: 200 }}
                value={keyword} onChange={e => setKeyword(e.target.value)}
              />
              <Select
                placeholder="平台" allowClear style={{ width: 130 }}
                options={['抖音', '小红书', 'B站'].map(v => ({ value: v, label: v }))}
                value={platform} onChange={setPlatform}
              />
              <DatePicker.RangePicker placeholder={['开始时间', '结束时间']} />
              <Button type="text" onClick={() => setAdvOpen(v => !v)}>
                {advOpen ? '收起高级 ▴' : '展开高级 ▾'}
              </Button>
            </Space>
            {advOpen && (
              <Space wrap size={SPACING.md} style={{ marginTop: SPACING.md, paddingTop: SPACING.md, borderTop: `1px dashed ${UI.dashBorder}` }}>
                <Select
                  placeholder="地区" allowClear style={{ width: 130 }}
                  options={['上海', '北京', '成都', '杭州', '广州'].map(v => ({ value: v, label: v }))}
                  value={region} onChange={setRegion}
                />
                <Tooltip title={rangeInvalid ? '起始值不能大于结束值' : ''}>
                  <Space.Compact>
                    <Input placeholder="粉丝数 ≥" style={{ width: 110 }} value={fansMin} onChange={e => setFansMin(e.target.value)} />
                    <Input placeholder="≤" style={{ width: 60 }} value={fansMax} onChange={e => setFansMax(e.target.value)} />
                  </Space.Compact>
                </Tooltip>
                <Tooltip title={rangeInvalid ? '起始值不能大于结束值' : ''}>
                  <Button type="primary" size="small" disabled={rangeInvalid}>查询</Button>
                </Tooltip>
              </Space>
            )}
          </div>

          {/* ⑤ 已选条件区（条件性显示） */}
          {chips.length > 0 && (
            <div style={{ ...cardStyle, padding: `${SPACING.sm}px ${OPS.cardPadding}px` }}>
              <span style={{ ...labelStyle, marginRight: SPACING.sm }}>已选条件：</span>
              {chips.map(c => <Tag key={c.label} closable onClose={c.clear} style={{ borderRadius: 999 }}>{c.label}</Tag>)}
            </div>
          )}

          {/* ⑥ Tab 区（有限集合 + 统计） */}
          <Tabs
            activeKey={tab} onChange={setTab}
            items={LIST_TABS.map(t => ({ key: t.key, label: `${t.label} (${t.count})` }))}
          />

          {/* ⑦ 工具条 + ⑧ 批量模式条 */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: SPACING.md }}>
            <Space size={SPACING.sm}>
              <Button type="primary">+ 新建账号</Button>
              <Button>导入账号</Button>
              <Button onClick={doExport}>导出账号列表</Button>
            </Space>
            <Space size={SPACING.sm} style={{ marginLeft: 'auto' }}>
              <Select
                size="small" style={{ width: 130 }} defaultValue="updated"
                options={[{ value: 'updated', label: '按更新时间' }, { value: 'fans', label: '按粉丝数' }]}
              />
              <Button type={batch ? 'primary' : 'default'} onClick={() => { setBatch(v => !v); setSelected([]) }}>
                {batch ? '退出批量' : '批量操作'}
              </Button>
            </Space>
          </div>

          {batch && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: SPACING.md,
              background: UI.primaryLight, border: `1px solid ${UI.primaryBorder}`, borderRadius: OPS.radiusControl,
              padding: `${SPACING.sm}px ${SPACING.md}px`, marginBottom: SPACING.md, fontSize: FONT_SIZES.secondary,
            }}>
              <span style={{ fontWeight: UI.typo.strongW }}>已选 {selected.length} 条</span>
              <Button size="small" danger disabled={!selected.length} onClick={batchDelete}>批量删除</Button>
              <Button size="small" disabled={!selected.length}>批量分组</Button>
            </div>
          )}

          {/* ⑨ 列表主体（表体独立滚动）+ ⑩ 分页常驻（MUST：任何滚动位置可见） */}
          <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
            <Table
              size="middle"
              rowSelection={batch ? { selectedRowKeys: selected, onChange: setSelected } : undefined}
              columns={columns}
              dataSource={filtered}
              scroll={{ x: 'max-content', y: 420 }}
              pagination={{ showSizeChanger: true, showTotal: t => `共 ${t} 条`, style: { padding: SPACING.md } }}
              locale={{
                emptyText: (
                  <div style={{ padding: SPACING['3xl'], color: UI.textSecondary }}>
                    <div style={{ fontWeight: UI.typo.strongW, marginBottom: SPACING.sm, color: UI.pageText }}>没有符合条件的账号</div>
                    先调整筛选条件，或点右上角「+ 新建账号」创建。
                  </div>
                ),
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
