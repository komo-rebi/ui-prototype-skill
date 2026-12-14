// 五个组件库页面共用的同一份数据（变量隔离：只有组件库不同）
export const ACCOUNT = {
  name: '账号名称',
  username: '@account_username',
  bioShort: '账号简介：这里显示一段账号介绍文字，说明账号定位与内容方向，最多两行截断…',
  bioFull: '这里是账号的完整简介文案。说明账号的内容定位、更新频率、合作方式等信息，可多行展示，超出折叠。',
  stats: { fans: '12.3万 粉丝', follow: '256 关注', contents: '1,890 内容' },

  basic: [
    ['平台', '抖音 / 小红书 / B站（按实际）'],
    ['账号 ID', 'UID_xxxxxxxx'],
    ['认证状态', 'TAG:已认证'],
    ['所在地区', '上海'],
    ['注册时间', '2023-06'],
    ['内容标签', 'TAGS:美食|探店|生活'],
  ],

  statGrid: [
    { num: '12.3万', lbl: '粉丝数' },
    { num: '4.6%', lbl: '互动率' },
    { num: '98万', lbl: '近30天播放' },
  ],
  statRows: [
    ['平均点赞', '3,200'],
    ['平均评论', '180'],
    ['平均分享', '95'],
    ['更新频率', '每周 3 更'],
  ],

  mgmt: [
    ['负责人', '张三'],
    ['所属小组', '华东一组'],
    ['商业状态', '可接单'],
    ['账号分级', 'A 级'],
    ['备注', '仅 MCN 内部可见'],
  ],

  contents: [
    { type: 'video', title: '视频内容标题：这里显示动态/帖子的标题文字', time: '发布于 2 小时前', like: '点赞 1.2万', cmt: '评论 356', share: '分享 89', badge: '03:24' },
    { type: 'photos', title: '图文内容标题：九宫格图片展示形式', time: '发布于 昨天 18:30', like: '点赞 8,642', cmt: '评论 210', share: '分享 45' },
    { type: 'text', title: '纯文字动态：这是一条没有配图的文字动态内容示例', time: '发布于 3 天前', like: '点赞 2,103', cmt: '评论 98', share: '分享 12' },
  ],
}

export const TABS = ['主页', '动态', '视频', '图片', '关于']

// —— 列表页（运营档）数据 ——
export const LIST_GROUPS = [
  { name: '全部', count: 128 },
  { name: '平台 · 抖音', count: 56 },
  { name: '平台 · 小红书', count: 43 },
  { name: '平台 · B站', count: 29 },
  { name: '人工分组 · 美食矩阵', count: 20 },
  { name: '人工分组 · 旅拍矩阵', count: 18 },
]

export const LIST_TABS = [
  { key: 'all', label: '全部', count: 128 },
  { key: 'normal', label: '正常', count: 98 },
  { key: 'pending', label: '待审核', count: 12 },
  { key: 'error', label: '异常', count: 18 },
]

export const LIST_ROWS = [
  { key: 1, name: '食刻日记', platform: '抖音', status: 'normal', fans: '12.3万', rate: '4.6%', region: '上海', updated: { rel: '2 小时前', abs: '2026-12-10 14:32' } },
  { key: 2, name: '山野食记', platform: '小红书', status: 'normal', fans: '8.7万', rate: '5.2%', region: '成都', updated: { rel: '5 小时前', abs: '2026-12-10 11:18' } },
  { key: 3, name: '面包与远方', platform: 'B站', status: 'pending', fans: '3.2万', rate: '3.1%', region: '杭州', updated: { rel: '昨天 18:40', abs: '2026-12-09 18:40' } },
  { key: 4, name: '深夜食堂笔记', platform: '抖音', status: 'normal', fans: '45.6万', rate: '6.8%', region: '广州', updated: { rel: '昨天 09:12', abs: '2026-12-09 09:12' } },
  { key: 5, name: '露营手账', platform: '小红书', status: 'error', fans: '1.8万', rate: '2.4%', region: '北京', updated: { rel: '3 天前', abs: '2026-12-07 16:05' } },
  { key: 6, name: '城市漫游指南', platform: '抖音', status: 'normal', fans: '23.4万', rate: '4.1%', region: '深圳', updated: { rel: '3 天前', abs: '2026-12-07 10:44' } },
  { key: 7, name: '咖啡因依赖', platform: 'B站', status: 'disabled', fans: '6,700', rate: '1.9%', region: '上海', updated: { rel: '5 天前', abs: '2026-12-05 13:27' } },
  { key: 8, name: '一人食研究所', platform: '小红书', status: 'normal', fans: '15.2万', rate: '5.7%', region: '南京', updated: { rel: '6 天前', abs: '2026-12-04 09:51' } },
  { key: 9, name: '川味档案', platform: '抖音', status: 'pending', fans: '9.1万', rate: '3.8%', region: '重庆', updated: { rel: '一周前', abs: '2026-12-03 15:33' } },
  { key: 10, name: '海岛慢直播', platform: 'B站', status: 'normal', fans: '31.5万', rate: '4.4%', region: '厦门', updated: { rel: '一周前', abs: '2026-12-03 08:19' } },
  { key: 11, name: '减脂便当日记', platform: '小红书', status: 'normal', fans: '7.4万', rate: '5.9%', region: '苏州', updated: { rel: '两周前', abs: '2026-11-26 11:02' } },
  { key: 12, name: '面食一万种', platform: '抖音', status: 'error', fans: '2.3万', rate: '2.2%', region: '西安', updated: { rel: '三周前', abs: '2026-11-19 17:48' } },
]
