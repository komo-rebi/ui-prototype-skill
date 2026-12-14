/* ============================================================
 * 模拟数据层 —— 承载服务端行为模拟
 * 规范映射：§8.8 批次号 / §4.3 轮询 / §4.7 多租户 / §6.4 防重复
 * ============================================================ */

const DEPT_TREE = {
  name: '某科技有限公司',
  children: [
    { name: '技术中心', children: [
      { name: '平台研发部', children: [] },
      { name: '业务研发部', children: [] },
      { name: '测试部', children: [] },
    ]},
    { name: '业务运营中心', children: [
      { name: '电商运营部', children: [] },
      { name: '内容运营部', children: [] },
    ]},
    { name: '数据中心', children: [
      { name: '数据分析组', children: [] },
    ]},
  ],
};

const BIZ_LINES = ['电商', '内容', '工具', '游戏'];
const REGIONS = ['华东', '华南', '华北', '海外'];
const STATUS = { RUNNING:'running', DISABLED:'disabled', PROCESSING:'processing', PENDING:'pending' };
const STATUS_TEXT = { running:'运行中', disabled:'已停用', processing:'处理中', pending:'待执行' };
const TENANTS = ['杭州魔方科技', '深圳云帆信息'];

let _idSeq = 100;
function mk(o) {
  _idSeq++;
  return Object.assign({
    id: 'APP-2025-' + String(_idSeq).padStart(4, '0'),
    icon: '📦',
    name: '', subtitle: '', bizLine: '电商', region: '华东',
    status: STATUS.RUNNING, subStatus: '', cluster: null,
    createdAt: '', activeAt: '', pv: 0, owner: '张三',
    tenant: '杭州魔方科技', dept: '技术中心/平台研发部',
    secretKey: 'sk_live_9f3e7d2a1c8b4e6f', remark: null,
    publicAccess: false, planTime: null,
  }, o);
}

function daysAgo(d, h, m) {
  const t = new Date(Date.now() - d * 86400000);
  t.setHours(h, m, 0, 0);
  return t.getTime();
}
function hoursAgo(h) { return Date.now() - h * 3600000; }

/* 25 条 mock，覆盖各状态/地区/业务线/空值/长文本（§1.1 空值口径） */
window.MOCK_APPS = [
  mk({ icon:'🛒', name:'商城订单中心', subtitle:'v3.2.1 · 核心交易链路', bizLine:'电商', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-01', createdAt:daysAgo(2,10,30), activeAt:hoursAgo(0.5), pv:128000, owner:'张三', publicAccess:true, remark:'大促期间禁止变更' }),
  mk({ icon:'💳', name:'支付网关服务', subtitle:'v2.8.0', bizLine:'电商', region:'华东', status:STATUS.PROCESSING, subStatus:'发布中', cluster:'cls-east-01', createdAt:daysAgo(3,9,0), activeAt:hoursAgo(1), pv:96000, owner:'李四' }),
  mk({ icon:'🏪', name:'商家入驻平台', subtitle:'v1.9.4', bizLine:'电商', region:'华南', status:STATUS.RUNNING, cluster:'cls-south-02', createdAt:daysAgo(5,14,20), activeAt:hoursAgo(2), pv:43000, owner:'王五' }),
  mk({ icon:'📊', name:'电商数据看板', subtitle:'v1.2.0', bizLine:'电商', region:'华北', status:STATUS.DISABLED, cluster:null, createdAt:daysAgo(6,11,0), activeAt:daysAgo(6,18,45), pv:0, owner:'张三', remark:'已被新版看板替代' }),
  mk({ icon:'🚚', name:'物流轨迹查询', subtitle:'v4.0.2', bizLine:'电商', region:'海外', status:STATUS.PENDING, planTime:todayAt(9,0), cluster:'cls-global-01', createdAt:daysAgo(1,16,40), activeAt:hoursAgo(3), pv:71000, owner:'赵六' }),
  mk({ icon:'📰', name:'内容分发引擎', subtitle:'v5.1.3 · 日均亿级分发', bizLine:'内容', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-01', createdAt:daysAgo(4,8,15), activeAt:hoursAgo(0.2), pv:530000, owner:'李四', publicAccess:true }),
  mk({ icon:'🎬', name:'视频转码集群', subtitle:'v2.3.1', bizLine:'内容', region:'华北', status:STATUS.PROCESSING, subStatus:'迁移中', cluster:'cls-north-01', createdAt:daysAgo(6,15,30), activeAt:hoursAgo(4), pv:12000, owner:'王五' }),
  mk({ icon:'📝', name:'内容审核工作台', subtitle:'v3.0.0', bizLine:'内容', region:'华南', status:STATUS.RUNNING, cluster:'cls-south-02', createdAt:daysAgo(4,10,0), activeAt:hoursAgo(1.5), pv:65000, owner:'张三' }),
  mk({ icon:'🏷️', name:'标签管理系统', subtitle:'v1.4.2', bizLine:'内容', region:'华东', status:STATUS.DISABLED, cluster:null, createdAt:daysAgo(4,9,45), activeAt:daysAgo(10,17,10), pv:0, owner:'赵六' }),
  mk({ icon:'🔔', name:'消息推送中心', subtitle:'v2.1.0', bizLine:'内容', region:'海外', status:STATUS.RUNNING, cluster:'cls-global-01', createdAt:daysAgo(3,13,25), activeAt:hoursAgo(6), pv:88000, owner:'李四', remark:'海外通道限流 500 QPS' }),
  mk({ icon:'🧰', name:'运维工具箱', subtitle:'v1.0.8', bizLine:'工具', region:'华北', status:STATUS.RUNNING, cluster:'cls-north-01', createdAt:daysAgo(6,11,50), activeAt:hoursAgo(8), pv:9000, owner:'王五' }),
  mk({ icon:'🔐', name:'密钥管理平台', subtitle:'v2.5.1 · 安全基线', bizLine:'工具', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-02', createdAt:daysAgo(2,9,30), activeAt:hoursAgo(0.8), pv:21000, owner:'张三' }),
  mk({ icon:'📅', name:'值班排班系统', subtitle:'v1.1.3', bizLine:'工具', region:'华南', status:STATUS.DISABLED, cluster:'cls-south-01', createdAt:daysAgo(3,14,0), activeAt:daysAgo(15,10,20), pv:0, owner:'赵六' }),
  mk({ icon:'🔍', name:'日志检索服务', subtitle:'v3.6.0', bizLine:'工具', region:'华北', status:STATUS.RUNNING, cluster:'cls-north-01', createdAt:daysAgo(1,16,10), activeAt:hoursAgo(0.3), pv:156000, owner:'李四', publicAccess:true, remark:'' }),
  mk({ icon:'🧪', name:'灰度发布平台', subtitle:'v2.0.0-beta', bizLine:'工具', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-02', createdAt:daysAgo(5,10,40), activeAt:hoursAgo(2.2), pv:5400, owner:'王五' }),
  mk({ icon:'🤖', name:'智能客服机器人', subtitle:'v4.2.1', bizLine:'工具', region:'海外', status:STATUS.DISABLED, cluster:'cls-global-01', createdAt:daysAgo(2,8,55), activeAt:daysAgo(4,19,30), pv:31000, owner:'张三', remark:'待安全复审后启用' }),
  mk({ icon:'🧭', name:'A/B 实验平台', subtitle:'v1.8.0', bizLine:'工具', region:'华南', status:STATUS.RUNNING, cluster:'cls-south-02', createdAt:daysAgo(4,15,20), activeAt:hoursAgo(5), pv:12000, owner:'赵六' }),
  mk({ icon:'📱', name:'会员小程序后端', subtitle:'v6.0.1', bizLine:'电商', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-01', createdAt:daysAgo(2,9,5), activeAt:hoursAgo(0.1), pv:210000, owner:'李四', tenant:'深圳云帆信息' }),
  mk({ icon:'🛍️', name:'秒杀活动引擎', subtitle:'v3.1.0', bizLine:'电商', region:'华南', status:STATUS.RUNNING, cluster:'cls-south-02', createdAt:daysAgo(6,11,35), activeAt:hoursAgo(1.2), pv:178000, owner:'王五', tenant:'深圳云帆信息' }),
  mk({ icon:'📦', name:'这是一个特别特别特别特别特别长的应用名称用来验证超长文本截断与悬浮提示效果', subtitle:'v0.9.0', bizLine:'工具', region:'华北', status:STATUS.RUNNING, cluster:'cls-north-01', createdAt:daysAgo(3,10,25), activeAt:hoursAgo(9), pv:300, owner:'张三' }),
  mk({ icon:'🔗', name:'开放 API 网关', subtitle:'v2.7.3', bizLine:'工具', region:'华东', status:STATUS.RUNNING, cluster:'cls-east-02', createdAt:daysAgo(1,13,15), activeAt:hoursAgo(0.6), pv:95000, owner:'赵六', tenant:'深圳云帆信息' }),
  mk({ icon:'📄', name:'合同电子签平台', subtitle:'v1.3.1', bizLine:'工具', region:'华南', status:STATUS.DISABLED, cluster:null, createdAt:daysAgo(30,9,0), activeAt:daysAgo(18,16,40), pv:0, owner:'李四' }),
  mk({ icon:'🌐', name:'多语言内容站群', subtitle:'v2.2.0', bizLine:'内容', region:'海外', status:STATUS.RUNNING, cluster:'cls-global-01', createdAt:daysAgo(5,14,50), activeAt:hoursAgo(3.5), pv:45000, owner:'王五' }),
  mk({ icon:'🎧', name:'语音质检系统', subtitle:'v1.5.2', bizLine:'内容', region:'华北', status:STATUS.RUNNING, cluster:'cls-north-01', createdAt:daysAgo(6,10,10), activeAt:hoursAgo(12), pv:8000, owner:'张三', remark:' ' }),
  mk({ icon:'⚡', name:'实时计算 Flink 任务', subtitle:'v3.4.0', bizLine:'工具', region:'华东', status:STATUS.DISABLED, cluster:'cls-east-01', createdAt:daysAgo(26,16,30), activeAt:daysAgo(8,11,25), pv:0, owner:'赵六' }),
];

function todayAt(h, m) { const t = new Date(); t.setHours(h, m, 0, 0); return t.getTime(); }

/* §8.8 批次号：{业务前缀}-BAT-YYYYMMDD-HHMMSS-NN */
let _batSeq = 0;
function genBatchId() {
  _batSeq++;
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  const ts = `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `APP-BAT-${ts}-${String(_batSeq).padStart(2,'0')}`;
}

/* 模拟服务端查询：分页 + 筛选 + 排序。竞态由调用方序号管理 */
function serverQuery(params) {
  return new Promise(resolve => {
    setTimeout(() => {
      if (window.DEMO.failNextQuery) { window.DEMO.failNextQuery = false; resolve({ ok:false, error:'network' }); return; }
      let rows = window.MOCK_APPS.filter(r => !r._deleted);
      if (params.keyword) {
        const kw = params.keyword.toLowerCase();
        rows = rows.filter(r => r.name.toLowerCase().includes(kw) || r.id.toLowerCase().includes(kw) || r.owner.includes(params.keyword));
      }
      if (params.bizLine && params.bizLine !== '全部') rows = rows.filter(r => r.bizLine === params.bizLine);
      if (params.region && params.region !== '全部') rows = rows.filter(r => r.region === params.region);
      if (params.status && params.status !== '全部') rows = rows.filter(r => r.status === params.status);
      if (params.owners && params.owners.length) rows = rows.filter(r => params.owners.includes(r.owner));
      if (params.types && params.types.length) rows = rows.filter(r => params.types.includes(r.bizLine));
      if (params.depts && params.depts.length) rows = rows.filter(r => params.depts.some(d => r.dept.startsWith(d)));
      if (params.timeFrom) rows = rows.filter(r => r.createdAt >= params.timeFrom);
      if (params.timeTo) rows = rows.filter(r => r.createdAt <= params.timeTo);
      if (params.pvMin) rows = rows.filter(r => r.pv >= params.pvMin);
      if (params.pvMax) rows = rows.filter(r => r.pv <= params.pvMax);
      const key = params.sortKey || 'createdAt', dir = params.sortDir || 'desc';
      rows = rows.slice().sort((a,b) => (a[key] > b[key] ? 1 : -1) * (dir === 'asc' ? 1 : -1));
      const total = rows.length;
      const pageRows = rows.slice((params.page-1)*params.pageSize, params.page*params.pageSize);
      resolve({ ok:true, total, rows: pageRows });
    }, 350 + Math.random()*250);
  });
}
