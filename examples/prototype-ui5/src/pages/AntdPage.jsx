// 详情页 · 内容档 · 主库 antd 实现（设计规范 v1.1 存量 token 化完成：无裸字号/无漂移间距/无自由圆角）
import { Card, Tabs, Avatar, Button, Tag, Descriptions, Statistic, List, Space, Typography } from 'antd'
import { EditOutlined, LinkOutlined, LikeFilled, CommentOutlined, ShareAltOutlined } from '@ant-design/icons'
import { ACCOUNT, TABS } from '../data'
import { TOKENS, GRADS, SPACING, FONT_SIZES, FONT_WEIGHTS, SIZES, DENSITY } from '../tokens'
import { useSkin } from '../SkinContext'

const { Text, Paragraph } = Typography

export default function AntdPage() {
  const SKIN = useSkin()
  const UI = SKIN.ui
  // 密度 = 内容档骨架 + 风格档微调（stripe 紧凑 24 / notion 宽敞 24+blockGap 20）
  const CONTENT = { ...DENSITY.content, ...(SKIN.densityTweak || {}) }
  return (
    <div className="lib-stage fb">
      <div style={{ maxWidth: SIZES.container, margin: '0 auto', letterSpacing: UI.typo.ls, lineHeight: UI.typo.lh }}>

        {/* 模块① 账号封面区（封面卡 padding 0，贴边） */}
        <Card
          styles={{ body: { padding: 0 } }}
          cover={
            <div style={{ height: SIZES.cover, background: UI.gradHero, display: 'flex', alignItems: 'center', justifyContent: 'center', color: UI.coverHeroFg, fontSize: FONT_SIZES.body }}>
              封面图片 16:6
            </div>
          }
        >
          <div style={{ padding: `0 ${SPACING['2xl']}px ${SPACING.xl}px` }}>
            <Space align="start" style={{ display: 'flex', justifyContent: 'space-between', marginTop: -SPACING['4xl'] }} size={SPACING.lg}>
              <Space align="start" size={SPACING.lg}>
                <Avatar size={SIZES.avatar} style={{ background: TOKENS.colorBorder, color: TOKENS.colorTextTertiary, border: `4px solid ${UI.avatarRing}`, fontSize: FONT_SIZES.strong }}>头像</Avatar>
                <div style={{ paddingTop: 52 }}>
                  <div style={{ fontSize: FONT_SIZES.title, fontWeight: UI.typo.titleW, letterSpacing: UI.typo.ls }}>{ACCOUNT.name}</div>
                  <Text type="secondary" style={{ fontSize: FONT_SIZES.body }}>{ACCOUNT.username}</Text>
                  <Paragraph type="secondary" style={{ maxWidth: 560, marginBottom: SPACING.xs, marginTop: SPACING.xs }} ellipsis={{ rows: 2 }}>{ACCOUNT.bioShort}</Paragraph>
                  <Space split={<span style={{ color: TOKENS.colorTextTertiary }}>·</span>}>
                    {[ACCOUNT.stats.fans, ACCOUNT.stats.follow, ACCOUNT.stats.contents].map(s => <Text key={s} strong style={{ fontSize: FONT_SIZES.body }}>{s}</Text>)}
                  </Space>
                </div>
              </Space>
              <Space style={{ paddingTop: 56 }}>
                <Button icon={<EditOutlined />}>编辑资料</Button>
                <Button type="primary" icon={<LinkOutlined />}>打开主页</Button>
              </Space>
            </Space>
          </div>
        </Card>

        {/* 模块② 页面导航区（Tab 卡定高 SIZES.tabBar） */}
        <Card styles={{ body: { padding: `0 ${SPACING.xl}px`, height: SIZES.tabBar, display: 'flex', alignItems: 'center' } }} style={{ marginTop: SPACING.lg }}>
          <Tabs defaultActiveKey="0" style={{ marginBottom: 0 }} items={TABS.map((t, i) => ({ key: String(i), label: t, children: null }))} />
        </Card>

        {/* 模块③④ 左右分栏（栅格 340px 1fr） */}
        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: SPACING.lg, marginTop: SPACING.lg }}>
          {/* 左侧信息区（minWidth 0 防 grid 1fr 被内容撑破） */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACING.lg, minWidth: 0 }}>
            <Card title="账号简介" size="small">
              <Paragraph style={{ marginBottom: 0 }}>{ACCOUNT.bioFull}</Paragraph>
            </Card>

            <Card title="账号基本信息" size="small">
              <Descriptions
                size="small" column={1}
                items={ACCOUNT.basic.map(([k, v]) => ({
                  key: k, label: k,
                  children: v.startsWith('TAG:') ? <Tag color="processing">{v.slice(4)}</Tag>
                    : v.startsWith('TAGS:') ? <Space size={SPACING.xs} wrap>{v.slice(5).split('|').map(t => <Tag key={t}>{t}</Tag>)}</Space>
                    : v,
                }))}
              />
            </Card>

            <Card title="账号数据" size="small">
              <Space size={40} style={{ display: 'flex', marginBottom: SPACING.md }}>
                {ACCOUNT.statGrid.map(s => <Statistic key={s.lbl} value={s.num} title={s.lbl} />)}
              </Space>
              <List
                size="small" split={false}
                dataSource={ACCOUNT.statRows}
                renderItem={([k, v]) => (
                  <List.Item style={{ padding: `${SPACING.xs}px 0` }}>
                    <Text type="secondary">{k}</Text><Text strong>{v}</Text>
                  </List.Item>
                )}
              />
            </Card>

            <Card title="账号管理信息" size="small">
              <List
                size="small" split={false}
                dataSource={ACCOUNT.mgmt}
                renderItem={([k, v]) => (
                  <List.Item style={{ padding: `${SPACING.xs}px 0` }}>
                    <Text type="secondary">{k}</Text><Text strong>{v}</Text>
                  </List.Item>
                )}
              />
            </Card>
          </div>

          {/* 右侧内容区（三类内容卡：视频 / 九宫格 / 纯文字；minWidth 0 防 grid 撑破） */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACING.lg, minWidth: 0 }}>
            {ACCOUNT.contents.map((c, i) => (
              <Card
                key={i} hoverable styles={{ body: { padding: CONTENT.cardPadding } }}
                cover={
                  <div style={{
                    height: SIZES.contentCover, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                    background: i === 0 ? UI.gradCover1 : i === 1 ? UI.gradCover2 : 'transparent',
                    color: UI.coverPlaceholder, fontSize: FONT_SIZES.body,
                  }}>
                    {c.type === 'text' ? '' : '内容封面'}
                    {c.type === 'photos' && (
                      <div style={{ position: 'absolute', inset: SPACING.lg, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: SPACING.sm }}>
                        {Array.from({ length: 9 }).map((_, j) => (
                          <div key={j} style={{ background: UI.gridTileBg, borderRadius: CONTENT.radiusControl, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: FONT_SIZES.caption, color: TOKENS.colorTextTertiary }}>图</div>
                        ))}
                      </div>
                    )}
                    {c.type === 'video' && (
                      <div style={{ position: 'absolute', right: 14, bottom: 14, background: UI.videoBadgeBg, color: UI.videoBadgeFg, fontSize: FONT_SIZES.caption, padding: '2px 8px', borderRadius: 999 }}>▶ {c.badge}</div>
                    )}
                  </div>
                }
              >
                <div style={{ fontWeight: UI.typo.strongW, fontSize: FONT_SIZES.strong, marginBottom: SPACING.xs }}>{c.title}</div>
                <Text type="secondary" style={{ fontSize: FONT_SIZES.secondary }}>{c.time}</Text>
                <div style={{ marginTop: SPACING.md, display: 'flex', gap: SPACING.lg, color: TOKENS.colorTextSecondary, fontSize: FONT_SIZES.secondary }}>
                  <span><LikeFilled style={{ color: TOKENS.colorPrimary, marginRight: SPACING.xs }} />{c.like}</span>
                  <span><CommentOutlined style={{ color: TOKENS.colorPrimary, marginRight: SPACING.xs }} />{c.cmt}</span>
                  <span><ShareAltOutlined style={{ color: TOKENS.colorPrimary, marginRight: SPACING.xs }} />{c.share}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
