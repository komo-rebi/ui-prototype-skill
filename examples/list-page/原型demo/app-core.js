/* ============================================================
 * 核心层：状态 / 筛选 / 渲染 / 列表行交互
 * 规范映射：§1~§4
 * ============================================================ */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* ---------- 时间格式化：到分钟，不展示秒（§9.1） ---------- */
function fmtTime(ts) {
  if (!ts) return '--';
  const d = new Date(ts), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* ---------- 全局状态 ---------- */
const S = {
  keyword: '', bizLine: '全部', region: '全部', status: '全部',
  owners: [], types: [], depts: [],
  pvMin: '', pvMax: '',
  timeFrom: null, timeTo: null,          // 时间筛选（ms）
  sortKey: null, sortDir: null,          // null = 默认创建时间倒序（§4.1）
  page: 1, pageSize: 20, total: 0,
  viewRole: 'tenant',                    // §4.7 租户/平台视角
  viewMode: 'table',                     // table / card
  batchMode: false,                      // §8 批量模式
  selected: new Set(),                   // 跨页累计勾选（§8）
  selectAllFiltered: false,              // 按筛选全选（服务端语义）
  role: 'admin',                         // 演示账号
  loading: false, seq: 0,
  rows: [],                              // 当前页数据
};
window.S = S;

const OWNERS = ['张三','李四','王五','赵六'];
const TYPES = ['电商','内容','工具'];

const COLS = [
  { key:'cb',       label:'', fixed:true },
  { key:'id',       label:'应用 ID', tip:'主列：资源唯一标识，支持复制（§4.4）', sortable:false, w:'fixed' },
  { key:'app',      label:'应用', tip:'主体列：图标+名称合并，辅助信息不超过一项（§4.4）', sortable:false },
  { key:'status',   label:'状态', tip:'状态列：徽标形式，hover 查看子状态口径（§4.4）', sortable:false },
  { key:'cluster',  label:'关联集群', tip:'关联对象列：有关联可点击跳转，无关联显示引导文案（§4.4）', sortable:false },
  { key:'createdAt',label:'创建时间', tip:'时间列口径：资源创建时间，展示到分钟（§9.1）', sortable:true, w:'fixed' },
  { key:'activeAt', label:'最近活跃', tip:'设备/连接类字段展示最近一次心跳（活跃）时间（§9.4）', sortable:true, w:'fixed' },
  { key:'owner',    label:'所属主体', tip:'租户视角显示成员名；超管视角显示租户名+成员名（§4.7）', sortable:true, w:'fixed' },
  { key:'remark',   label:'备注', tip:'纯数据字段无值显示「--」；铅笔图标可就地编辑（§1.1/§5.7）', sortable:true, w:'min' },
  { key:'ops',      label:'操作', fixed:true },
];
let colVisible = JSON.parse(localStorage.getItem('list_demo_cols') || 'null') || COLS.map(() => true);

const statusOf = id => window.MOCK_APPS.find(r => r.id === id);

/* ---------- 操作记录（结果查看入口演示 §10.4/§10.6/§12） ---------- */
const OPLOG = [];
function logOp(text, sys) {
  OPLOG.unshift({ time: Date.now(), text, sys });
  if (OPLOG.length > 50) OPLOG.pop();
}

/* ---------- Toast（§10 文案口径） ---------- */
function toast(type, html) {
  const box = $('#toastBox');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = `<span>${html}</span><button class="t-x">✕</button>`;
  el.querySelector('.t-x').onclick = () => el.remove();
  box.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

/* ---------- 筛选参数收集 ---------- */
function collectFilters() {
  const f = {
    keyword: S.keyword.trim(),
    bizLine: S.bizLine, region: S.region, status: S.status,
    owners: S.owners, types: S.types, depts: S.depts,
    timeFrom: S.timeFrom, timeTo: S.timeTo,
    pvMin: parseFloat(S.pvMin), pvMax: parseFloat(S.pvMax),
    sortKey: S.sortKey, sortDir: S.sortDir,
    page: S.page, pageSize: S.pageSize,
  };
  if (isNaN(f.pvMin)) f.pvMin = null;
  if (isNaN(f.pvMax)) f.pvMax = null;
  return f;
}

/* 页面级筛选是否全空（判定无数据空态 vs 无结果空态 §1.2；业务线分组是导航维度，不计入筛选条件） */
function filtersEmpty() {
  const f = collectFilters();
  return !f.keyword && f.region==='全部' && f.status==='全部'
    && !f.owners.length && !f.types.length && !f.depts.length
    && !f.timeFrom && !f.timeTo && isNaN(f.pvMin) && isNaN(f.pvMax);
}

/* 按维度统计：该维度条件替换为统计值，其余页面级条件全带（§2.1 统计口径） */
function countBy(dim, value) {
  const f = collectFilters();
  f[dim] = value;
  return window.MOCK_APPS.filter(r => !r._deleted && matchFilters(f, r)).length;
}
function matchFilters(f, r) {
  if (f.bizLine !== '全部' && r.bizLine !== f.bizLine) return false;
  if (f.region !== '全部' && r.region !== f.region) return false;
  if (f.status !== '全部' && r.status !== f.status) return false;
  if (f.keyword) {
    const kw = f.keyword.toLowerCase();
    if (!(r.name.toLowerCase().includes(kw) || r.id.toLowerCase().includes(kw) || r.owner.includes(f.keyword))) return false;
  }
  if (f.owners.length && !f.owners.includes(r.owner)) return false;
  if (f.types.length && !f.types.includes(r.bizLine)) return false;
  if (f.depts.length && !f.depts.some(d => r.dept.startsWith(d))) return false;
  if (f.timeFrom && r.createdAt < f.timeFrom) return false;
  if (f.timeTo && r.createdAt > f.timeTo) return false;
  if (f.pvMin !== null && r.pv < f.pvMin) return false;
  if (f.pvMax !== null && r.pv > f.pvMax) return false;
  return true;
}

/* ---------- 数据加载（防竞态 §3.3） ---------- */
async function loadList(first) {
  S.seq++;
  const seq = S.seq;
  S.loading = true;
  if (first) { renderSkeleton(); } else { $('#tblMask').style.display = 'flex'; }
  setOpsEnabled(false);
  const res = await serverQuery(collectFilters());
  if (seq !== S.seq) return;               // 旧请求丢弃
  S.loading = false;
  $('#tblMask').style.display = 'none';
  setOpsEnabled(true);
  if (!res.ok) { renderError(); return; }
  S.rows = res.rows; S.total = res.total;
  renderAll();
  schedulePolling();
}

function setOpsEnabled(on) {
  $$('#actionRow .batch-btns button').forEach(b => b.disabled = !on || (b.id==='btnBatchDelete' && S.role!=='admin'));
  $('#btnBatchPublish').disabled = !on; $('#btnBatchDisable').disabled = !on;
}

/* ---------- 骨架屏 / 错误态 / 空态（§4.3 / §1.2） ---------- */
function renderSkeleton() {
  $('#tbody').innerHTML = '';
  $('#listState').innerHTML = Array.from({length: 12}, () =>
    `<div class="skeleton-row"><div class="sk-bar" style="width:90px"></div><div class="sk-bar" style="width:160px"></div><div class="sk-bar" style="width:70px"></div><div class="sk-bar" style="width:110px"></div><div class="sk-bar" style="flex:1"></div></div>`).join('');
  $('#pager').innerHTML = '';
}

function renderError() {
  $('#tbody').innerHTML = ''; $('#pager').innerHTML = '';
  $('#listState').innerHTML = `<div class="state-block"><div class="big">⚠️</div>
    <div class="desc">操作失败，请稍后重试（网络异常，已保留当前筛选条件）</div>
    <button class="primary" onclick="loadList()">重试</button></div>`;
}

function renderEmpty() {
  $('#tbody').innerHTML = ''; $('#pager').innerHTML = '';
  if (filtersEmpty()) {
    // 无数据空态：主操作引导，禁止出现条件类内容（§1.2）
    $('#listState').innerHTML = `<div class="state-block"><div class="big">📭</div>
      <div class="desc">${S.bizLine==='全部'?'还没有接入应用，这里是应用接入管理列表':`「${S.bizLine}」业务线下还没有接入应用`}</div>
      <button class="primary" onclick="openForm(null)">＋ 新增应用</button>
      <div class="field-tip">也可通过「导入」批量接入</div></div>`;
  } else {
    // 无结果空态：展示条件 chip + 清空筛选，禁止「去创建」引导（§1.2）
    const chips = activeChips().map(c => `<span class="chip">${c.text}</span>`).join('');
    $('#listState').innerHTML = `<div class="state-block"><div class="big">🔍</div>
      <div class="desc">没有符合当前条件的数据，可调整或清空筛选</div>
      <div class="chips-lite">${chips}</div>
      <button class="primary" onclick="clearAllFilters(false)">清空筛选</button></div>`;
  }
}

/* ---------- 徽标（§4.6） ---------- */
function badgeHtml(r) {
  const map = {
    running: `<span class="badge running"><span class="pulse-dot"></span>运行中</span>`,
    disabled: `<span class="badge disabled">已停用</span>`,
    processing: `<span class="badge processing"><span class="spin">⟳</span>处理中</span><span class="sub-badge">${r.subStatus||''}</span>`,
    pending: `<span class="badge pending">⏰ 待执行 ${r.planTime ? fmtTime(r.planTime).slice(11) : ''}</span>`,
  };
  return map[r.status];
}

/* ---------- 表头（含排序三态 §4.1 / 列头口径 tooltip §4.4 / 三态 checkbox §8） ---------- */
function renderHead() {
  const tr = $('#theadRow');
  tr.innerHTML = COLS.map((c, i) => {
    if (!colVisible[i] && !c.fixed && c.key !== 'cb') return '';
    if (c.key === 'cb') return `<th style="width:34px"><input type="checkbox" id="cbAll" title="本页全选；支持跨页累计勾选与按筛选全选（§8）"></th>`;
    if (c.key === 'ops') return `<th class="th-nosort" style="width:150px" title="${c.tip}">操作</th>`;
    const sortable = c.sortable;
    const arrow = sortable && S.sortKey === c.key ? `<span class="arrow">${S.sortDir==='asc'?'▲':'▼'}</span>` : '';
    return `<th class="${sortable?'th-sortable':'th-nosort'}" data-key="${c.key}" title="${c.tip}" style="${c.w==='fixed'?'width:118px':''}${c.w==='min'?'min-width:150px;':''}">${c.label}${arrow}</th>`;
  }).join('');
  $$('#theadRow .th-sortable').forEach(th => th.onclick = () => onSort(th.dataset.key));
  const cbAll = $('#cbAll');
  cbAll.onchange = () => toggleSelectPage(cbAll.checked);
  syncCbAll();
}

/* 排序三态：升 → 降 → 恢复默认（§4.1）；变更后页码回 1 */
function onSort(key) {
  if (S.sortKey !== key) { S.sortKey = key; S.sortDir = 'asc'; }
  else if (S.sortDir === 'asc') { S.sortDir = 'desc'; }
  else { S.sortKey = null; S.sortDir = null; }
  S.page = 1;
  onFilterChanged(false);
  loadList();
}

/* ---------- 表体（列显隐与表头一致，避免错位） ---------- */
function renderBody() {
  $('#listState').innerHTML = '';
  const tbody = $('#tbody');
  if (!S.rows.length) { renderEmpty(); return; }
  const show = i => colVisible[i] || COLS[i].fixed;
  tbody.innerHTML = S.rows.map(r => {
    const canStop = r.status === 'running';
    const cells = {
      cb: `<td><input type="checkbox" class="cb-row" data-id="${r.id}"></td>`,
      id: `<td><span style="font-family:Consolas,monospace;font-size:12px">${r.id}</span>
          <button class="copy-btn" data-act="copyId" data-id="${r.id}" title="点击复制应用 ID">⧉</button></td>`,
      app: `<td style="max-width:220px" class="ellip">
        <span class="link app-name" data-act="detail" data-id="${r.id}" title="点击查看应用详情（≤15 字去向提示）">${r.icon} ${r.name}</span>
        <div class="muted ellip" style="font-size:11px" title="${r.subtitle}">${r.subtitle}${r.publicAccess?' · <span style="color:var(--success)">公开</span>':''}</div>
      </td>`,
      status: `<td>${badgeHtml(r)}</td>`,
      cluster: `<td>${r.cluster ? `<span class="link link-cluster" data-id="${r.id}" title="点击查看集群详情">${r.cluster}</span>` : `<span style="color:var(--warn)" title="该应用尚未关联集群，可在编辑中关联">未关联</span>`}</td>`,
      createdAt: `<td>${fmtTime(r.createdAt)}</td>`,
      activeAt: `<td>${fmtTime(r.activeAt)}</td>`,
      owner: `<td>${S.viewRole==='platform' ? `${r.tenant} / ${r.owner}` : r.owner}</td>`,
      remark: `<td class="wrap-cell">
        <span class="inline-edit" data-id="${r.id}">
          <span class="ellip" style="display:inline-block;max-width:120px;vertical-align:middle">${r.remark && r.remark.trim() ? r.remark : '--'}</span>
          <button class="edit-icon" data-act="editRemark" data-id="${r.id}" title="就地编辑备注（§5.7）">✏️</button>
        </span>
      </td>`,
      ops: `<td>
        <button data-act="detail" data-id="${r.id}">详情</button>
        ${r.status === 'disabled'
          ? `<button data-act="enable" data-id="${r.id}" title="启用后应用恢复对外服务">启用</button>`
          : `<button data-act="stop" data-id="${r.id}" ${canStop?'':'class="disabled"'}
               title="${canStop?'停用后立即生效，应用将不可访问':'该应用存在执行中的任务，暂不可操作；可到操作记录中查看任务进度'}">停用</button>`}
        <button data-act="more" data-id="${r.id}">更多 ▾</button>
      </td>`,
    };
    return `<tr data-id="${r.id}">${COLS.map((c, i) => show(i) ? cells[c.key] : '').join('')}</tr>`;
  }).join('');
  bindRowEvents();
  syncCbAll();
}

/* 行事件委托 */
function bindRowEvents() {
  $('#tbody').onclick = e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.dataset.id, act = btn.dataset.act;
    if (act === 'detail') openDetail(id);
    else if (act === 'copyId') copyText(id, '应用 ID');
    else if (act === 'stop') { if (btn.classList.contains('disabled')) return; openStopConfirm(id); }   // 置灰不响应（§6.3）
    else if (act === 'enable') openStopConfirm(id, true);
    else if (act === 'more') openMoreMenu(btn, id);
    else if (act === 'editRemark') startInlineEdit(id);
  };
  $$('#tbody .cb-row').forEach(cb => cb.onchange = () => {
    if (cb.checked) S.selected.add(cb.dataset.id); else { S.selected.delete(cb.dataset.id); S.selectAllFiltered = false; }
    renderSelCount(); syncCbAll();
  });
  // 关联对象列跳转（§4.4）
  $$('#tbody .link-cluster').forEach(el => el.onclick = () => {
    toast('info', '演示：跳转到集群详情页（规范要求可点击 + 悬浮去向）');
  });
}

/* checkbox 三态：未选 / 本页全选 / 半选（§8） */
function syncCbAll() {
  const cbAll = $('#cbAll'); if (!cbAll) return;
  const pageIds = S.rows.map(r => r.id);
  const pageSel = pageIds.filter(id => S.selected.has(id)).length;
  cbAll.checked = pageIds.length > 0 && pageSel === pageIds.length;
  cbAll.indeterminate = pageSel > 0 && pageSel < pageIds.length;
  $$('#tbody .cb-row').forEach(cb => cb.checked = S.selected.has(cb.dataset.id));
}
function toggleSelectPage(on) {
  S.rows.forEach(r => on ? S.selected.add(r.id) : S.selected.delete(r.id));
  renderSelCount(); syncCbAll(); renderBody();
}

/* ---------- 按筛选全选（服务端执行，§8） ---------- */
function selectAllFiltered() {
  const all = window.MOCK_APPS.filter(r => !r._deleted && matchFilters(collectFilters(), r));
  if (all.length > 10000) { toast('error', '选择数量超出上限（10000 条），请缩小筛选范围后再执行全选'); return; }
  all.forEach(r => S.selected.add(r.id));
  S.selectAllFiltered = true;
  renderSelCount(); syncCbAll(); renderBody();
  toast('success', `已按筛选条件选择全部 <b>${all.length}</b> 条结果（服务端执行）`);
}

function renderSelCount() {
  const n = S.selected.size;
  $('#selCount').textContent = n;
  const pageSel = S.rows.filter(r => S.selected.has(r.id)).length;
  $('#btnShowPicks').title = `勾选总数 ${n}，本页已选 ${pageSel}（§8）`;
}

/* ---------- 更多菜单（§4.5：≤3 平铺，危险/低频收进更多红字置底） ---------- */
function openMoreMenu(anchor, id) {
  const menu = $('#moreMenu');
  const r = statusOf(id);
  const canDelete = S.role === 'admin';
  const canPublish = r.status !== 'processing' && r.status !== 'pending';
  const publishWhy = r.status === 'processing' ? '存在执行中的任务，不可重复下发'
    : r.status === 'pending' ? '已有待执行任务排队，不可重复下发' : '选择发布环境后下发发布任务';
  menu.innerHTML = `
    <div class="m-item" data-m="copy">复制 ID</div>
    <div class="m-item ${canPublish?'':'disabled'}" data-m="publish" title="${publishWhy}">发布应用…</div>
    <div class="m-item" data-m="move">移动分组…</div>
    <div class="m-item ${canDelete?'':'disabled'}" data-m="delete" title="${canDelete?'删除后不可恢复，需逐字输入确认':'你暂无权限执行该操作（需管理员权限）'}">删除</div>`;
  menu.style.display = 'block';
  const rc = anchor.getBoundingClientRect();
  menu.style.left = Math.min(rc.left - 90, innerWidth - 150) + 'px';
  menu.style.top = (rc.bottom + 4) + 'px';
  menu.onclick = e => {
    const it = e.target.closest('.m-item'); if (!it || it.classList.contains('disabled')) return;
    menu.style.display = 'none';
    const m = it.dataset.m;
    if (m === 'copy') copyText(id, '应用 ID');
    else if (m === 'publish') openPublish(id);
    else if (m === 'move') toast('info', '演示：移动分组走「业务输入→确认→反馈」流程（形态同发布，此处省略）');
    else if (m === 'delete') openDelete([id]);
  };
}
document.addEventListener('click', e => {
  if (!e.target.closest('#moreMenu') && !e.target.closest('[data-act=more]')) $('#moreMenu').style.display = 'none';
  if (!e.target.closest('#pickPop') && !e.target.closest('#btnShowPicks')) $('#pickPop').style.display = 'none';
});

/* ---------- 复制（§4.4 主列支持复制） ---------- */
function copyText(text, label) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => toast('success', `${label}已复制：${text}`))
    .catch(() => toast('info', `复制内容：${text}`));
}

/* ---------- 就地编辑（§5.7：铅笔进入输入态，保存即生效并写操作记录） ---------- */
function startInlineEdit(id) {
  const r = statusOf(id);
  const box = $(`#tbody .inline-edit[data-id="${id}"]`);
  if (!box) return;
  const old = r.remark || '';
  box.innerHTML = `<input type="text" value="${old.replace(/"/g,'&quot;')}">
    <button class="edit-icon" data-save title="保存">✓</button>`;
  const input = box.querySelector('input');
  input.focus(); input.select();
  let done = false;
  const save = () => {
    if (done) return; done = true;
    const v = input.value;
    if (v.trim() === '' && v.length > 0) {   // §5.4 全空格校验
      toast('error', '失败：备注不能全部为空格，已保留原备注内容，可修改后重试');
      renderBody(); return;
    }
    r.remark = v || null;
    logOp(`${S.role==='admin'?'管理员':'成员'} 就地编辑应用「${r.name}」备注`);
    toast('success', `备注已更新：应用「${r.name}」的备注保存成功`);
    renderBody();
  };
  input.onkeydown = e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { done = true; renderBody(); } };
  box.querySelector('[data-save]').onclick = save;
  input.onblur = save;
}

/* ---------- 侧栏分组 / 计数卡 / TAB（§2.1~2.3） ---------- */
function renderSide() {
  const lines = ['全部', ...BIZ_LINES];
  $('#sideGroup').innerHTML = lines.map(b =>
    `<div class="side-item ${S.bizLine===b?'active':''}" data-b="${b}">
      <span>${b==='全部'?'全部业务线':b}</span><span class="cnt">${countBy('bizLine', b)}</span></div>`).join('');
  $$('#sideGroup .side-item').forEach(el => el.onclick = () => {
    if (S.bizLine === el.dataset.b) return;
    S.bizLine = el.dataset.b; S.page = 1;
    onFilterChanged(); loadList();
  });
}
function renderStatCards() {
  const defs = [
    ['全部','全部',''],
    ['运行中','running','var(--success)'],
    ['处理中','processing','var(--primary)'],
    ['待执行','pending','var(--warn)'],
    ['已停用','disabled','var(--text-3)'],
  ];
  $('#statCards').innerHTML = defs.map(([label, val, color]) =>
    `<div class="stat-card ${S.status===val?'active':''}" data-v="${val}" title="点击按该状态过滤；取消过滤 = 点「全部」卡（§2.2 恒有一张卡选中）">
      <div class="s-label"><span class="dot" style="background:${color||'#94a3b8'}"></span>${label}</div>
      <div class="s-num">${countBy('status', val)}</div></div>`).join('');
  $$('#statCards .stat-card').forEach(el => el.onclick = () => {
    if (S.status === el.dataset.v) return;   // 再点已选卡不切换，取消过滤走「全部」卡
    S.status = el.dataset.v; S.page = 1;
    onFilterChanged(); loadList();
  });
}
function renderTabs() {
  const defs = ['全部', ...REGIONS];
  $('#regionTabs').innerHTML = defs.map(t =>
    `<div class="tab ${S.region===t?'active':''}" data-t="${t}">${t}<span class="t-cnt">${countBy('region', t)}</span></div>`).join('');
  $$('#regionTabs .tab').forEach(el => el.onclick = () => {
    if (S.region === el.dataset.t) return;
    S.region = el.dataset.t; S.page = 1;
    onFilterChanged(); loadList();
  });
}

/* ---------- 已选条件 chip（§2.4） ---------- */
function activeChips() {
  const chips = [];
  if (S.keyword.trim()) chips.push({ k:'keyword', text:`关键词：${S.keyword.trim()}` });
  if (S.bizLine !== '全部') chips.push({ k:'bizLine', text:`业务线：${S.bizLine}` });
  if (S.region !== '全部') chips.push({ k:'region', text:`地区：${S.region}` });
  if (S.status !== '全部') chips.push({ k:'status', text:`状态：${STATUS_TEXT[S.status]}` });
  if (S.owners.length) chips.push({ k:'owners', text:`负责人：${S.owners.join('、')}` });
  if (S.types.length) chips.push({ k:'types', text:`类型：${S.types.join('、')}` });
  if (S.depts.length) chips.push({ k:'depts', text:`部门：${S.depts.join('、')}` });
  if (!isNaN(parseFloat(S.pvMin)) || !isNaN(parseFloat(S.pvMax)))
    chips.push({ k:'pv', text:`PV：${S.pvMin||'0'} ~ ${S.pvMax||'∞'}` });
  if (S.timeFrom || S.timeTo) {
    const t = S.timeFrom ? fmtTime(S.timeFrom) : '…';
    chips.push({ k:'time', text:`创建时间：${t} ~ ${S.timeTo ? fmtTime(S.timeTo) : '现在'}` });
  }
  if (S.sortKey) chips.push({ k:'sort', text:`排序：${COLS.find(c=>c.key===S.sortKey)?.label||''} ${S.sortDir==='asc'?'升序':'降序'}`, noX:true });
  return chips;
}
function renderChips() {
  const chips = activeChips();
  $('#chipBar').innerHTML = chips.length
    ? chips.map(c => `<span class="chip">${c.text}${c.noX?'':`<span class="x" data-k="${c.k}" title="移除该条件">✕</span>`}</span>`).join('')
      + `<span class="clear-all" onclick="clearAllFilters()">清空全部条件</span>`
    : '';
  $$('#chipBar .x').forEach(x => x.onclick = () => removeChip(x.dataset.k));
}
function removeChip(k) {
  if (k==='keyword') { S.keyword=''; $('#fKeyword').value=''; }
  if (k==='bizLine') S.bizLine='全部';
  if (k==='region') S.region='全部';
  if (k==='status') S.status='全部';
  if (k==='owners') { S.owners=[]; [...$('#fOwner').options].forEach(o=>o.selected=false); }
  if (k==='types') { S.types=[]; [...$('#fType').options].forEach(o=>o.selected=false); }
  if (k==='depts') { S.depts=[]; window._selDepts=[]; $('#fDeptCount').textContent=''; }
  if (k==='pv') { S.pvMin=S.pvMax=''; $('#fPvMin').value=''; $('#fPvMax').value=''; }
  if (k==='time') { S.timeFrom=S.timeTo=null; $('#fTimeFrom').value=''; $('#fTimeTo').value=''; $('#fTimeQuick').value=''; }
  S.page = 1;
  onFilterChanged(); loadList();
}
function clearAllFilters(reload = true) {
  S.keyword=''; $('#fKeyword').value='';
  S.bizLine='全部'; S.region='全部'; S.status='全部';
  S.owners=[]; [...$('#fOwner').options].forEach(o=>o.selected=false);
  S.types=[]; [...$('#fType').options].forEach(o=>o.selected=false);
  S.depts=[]; window._selDepts=[]; $('#fDeptCount').textContent='';
  S.pvMin=S.pvMax=''; $('#fPvMin').value=''; $('#fPvMax').value='';
  S.timeFrom=S.timeTo=null; $('#fTimeFrom').value=''; $('#fTimeTo').value='';
  $('#fTimeQuick').value='168'; applyQuickTime();
  S.sortKey=null; S.sortDir=null;
  S.page=1;
  onFilterChanged();
  if (reload) loadList();
  else renderChips();
}

/* 筛选变更：清空勾选、页码回 1（§4.1 / §11） */
function onFilterChanged(clearPicks = true) {
  if (clearPicks && S.selected.size) {
    S.selected.clear(); S.selectAllFiltered = false;
    toast('info', '筛选条件已变更，批量勾选已清空（§11）');
  }
  renderChips();
}

/* ---------- 分页（§4.2：20/50/100，保持筛选） ---------- */
function renderPager() {
  const pages = Math.max(1, Math.ceil(S.total / S.pageSize));
  let btns = '';
  const add = p => btns += `<button class="pg-btn ${p===S.page?'cur':''}" data-p="${p}" ${p<1||p>pages?'disabled':''}>${p}</button>`;
  add(1); if (S.page > 3) btns += '<span class="muted">…</span>';
  for (let p = Math.max(2, S.page-1); p <= Math.min(pages-1, S.page+1); p++) add(p);
  if (S.page < pages-2) btns += '<span class="muted">…</span>';
  if (pages > 1) add(pages);
  $('#pager').innerHTML = `
    <span>共 <b>${S.total}</b> 条</span>
    <select id="pgSize" title="每页条数 20/50/100（建议级 §4.2）">
      ${[20,50,100].map(n=>`<option ${n===S.pageSize?'selected':''}>${n}</option>`).join('')}
    </select>
    <button class="pg-btn" data-p="${S.page-1}" ${S.page<=1?'disabled':''}>‹</button>
    ${btns}
    <button class="pg-btn" data-p="${S.page+1}" ${S.page>=pages?'disabled':''}>›</button>
    <span>跳至</span><input id="pgJump" placeholder="${S.page}"><span>页</span>
    ${S.selected.size ? `<span style="margin-left:12px">跨页勾选：<b class="sel-cnt">${S.selected.size}</b> 条（翻页保留）</span>` : ''}`;
  $('#pgSize').onchange = e => { S.pageSize = +e.target.value; S.page = 1; loadList(); };
  $$('#pager .pg-btn:not([disabled])').forEach(b => b.onclick = () => { S.page = +b.dataset.p; loadList(); });
  $('#pgJump').onkeydown = e => {
    if (e.key !== 'Enter') return;
    const p = parseInt(e.target.value);
    if (p >= 1 && p <= pages) { S.page = p; loadList(); }
    else toast('error', `页码超出范围（1 ~ ${pages}），请重新输入`);
  };
}

/* ---------- 卡片视图（与列表行同构 §4.5） ---------- */
function renderCards() {
  const wrap = $('#cardWrap');
  if (!S.rows.length) { wrap.innerHTML = ''; return; }
  wrap.innerHTML = S.rows.map(r => {
    const canStop = r.status === 'running';
    return `<div class="app-card" data-id="${r.id}">
      <div class="c-head">
        <span class="c-icon">${r.icon}</span>
        <div style="flex:1;min-width:0">
          <div class="c-name ellip"><span class="link" data-act="detail" data-id="${r.id}" title="点击查看应用详情">${r.name}</span></div>
          <div class="c-sub ellip">${r.subtitle}${r.publicAccess?' · <span style="color:var(--success)">公开</span>':''}</div>
        </div>
        ${badgeHtml(r)}
      </div>
      <div class="c-meta">
        <span>ID：${r.id} <button class="copy-btn" data-act="copyId" data-id="${r.id}" title="复制应用 ID">⧉</button></span>
        <span>集群：${r.cluster?`<span class="link link-cluster" data-id="${r.id}" title="点击查看集群详情">${r.cluster}</span>`:'<span style="color:var(--warn)">未关联</span>'}</span>
        <span>创建：${fmtTime(r.createdAt)}　活跃：${fmtTime(r.activeAt)}</span>
        <span>主体：${S.viewRole==='platform'?`${r.tenant} / ${r.owner}`:r.owner}　备注：${r.remark&&r.remark.trim()?r.remark:'--'}</span>
      </div>
      <div class="c-ops">
        <button data-act="detail" data-id="${r.id}">详情</button>
        ${r.status==='disabled'
          ? `<button data-act="enable" data-id="${r.id}">启用</button>`
          : `<button data-act="stop" data-id="${r.id}" ${canStop?'':'class="disabled"'} title="${canStop?'停用后立即生效，应用将不可访问':'该应用存在执行中的任务，暂不可操作'}">停用</button>`}
        <button data-act="more" data-id="${r.id}">更多 ▾</button>
      </div>
    </div>`;
  }).join('');
  wrap.onclick = e => {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const id = btn.dataset.id;
    ({ detail:()=>openDetail(id), copyId:()=>copyText(id,'应用 ID'),
       stop:()=>openStopConfirm(id), enable:()=>openStopConfirm(id,true),
       more:(el)=>openMoreMenu(el,id) })[btn.dataset.act]?.(btn);
    const lc = e.target.closest('.link-cluster');
    if (lc) toast('info', '演示：跳转到集群详情页');
  };
}

/* ---------- 总渲染 ---------- */
function renderAll() {
  renderSide(); renderStatCards(); renderTabs(); renderChips();
  renderHead(); renderBody(); renderCards(); renderPager(); renderSelCount();
  $('#tableWrap').style.display = S.viewMode==='table' ? '' : 'none';
  $('#cardWrap').style.display = S.viewMode==='card' ? '' : 'none';
}

/* ---------- 轮询（§4.3：有处理中/待执行行时轮询，完成即停，页面不可见暂停） ---------- */
let pollTimer = null;
function schedulePolling() {
  clearTimeout(pollTimer);
  const hasActive = window.MOCK_APPS.some(r => !r._deleted && (r.status==='processing'));
  if (!hasActive) return;
  pollTimer = setTimeout(pollTick, 8000);   // 演示 8s；规范 10~30s
}
function pollTick() {
  if (document.hidden) { pollTimer = setTimeout(pollTick, 3000); return; }   // 不可见时暂停轮询
  const done = window.MOCK_APPS.filter(r => r.status === 'processing');
  done.forEach(r => { r.status = 'running'; r.subStatus = ''; r.activeAt = Date.now(); });
  if (done.length) {
    logOp(`系统自动流转：${done.map(r=>r.name).join('、')} 处理中 → 运行中（发布/迁移任务完成）`, true);
    toast('info', `发布任务已完成：${done.map(r=>`「${r.name}」`).join('')} 状态已更新为运行中`);
    loadList();
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) schedulePolling();   // 回到页面恢复轮询
});
