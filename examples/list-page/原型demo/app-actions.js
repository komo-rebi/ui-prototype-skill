/* ============================================================
 * 交互层：表单 / 确认分级 / 五步框架 / 批量 / 导入 / 演示面板
 * 规范映射：§5 ~ §13
 * ============================================================ */

/* ---------- CSV 工具 ---------- */
function toCsv(rows) {
  return '\ufeff' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
}
function download(name, content) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
  a.download = name; a.click();
}

/* ---------- 通用确认弹层（可配按钮文案） ---------- */
function openConfirm(title, bodyHtml, okText, onOk) {
  $('#cfTitle').textContent = title;
  $('#cfBody').innerHTML = bodyHtml;
  $('#cfOk').textContent = okText;
  $('#dlgConfirm').classList.add('open');
  $('#cfOk').onclick = () => { $('#dlgConfirm').classList.remove('open'); onOk(); };
}
function closeOverlay(id) { $(id).classList.remove('open'); }
$$('[data-close]').forEach(b => b.onclick = e => e.target.closest('.overlay').classList.remove('open'));

/* ---------- 停用/启用：普通操作二次确认（§6.1：对象+影响范围+可逆说明） ---------- */
function openStopConfirm(id, enable) {
  const r = statusOf(id);
  const act = enable ? '启用' : '停用';
  openConfirm(`${act}应用`,
    `<p>操作对象：<b>${r.icon} ${r.name}</b>（${r.id}）</p>
     <p style="margin:8px 0">影响范围：${enable?'启用后应用恢复对外服务':'停用后<b>立即生效</b>，所有用户将无法访问该应用'}。</p>
     <p class="muted">该操作${enable?'可逆，可随时再次停用':'可逆，可随时重新启用'}，切换将在列表与详情中实时同步。</p>`,
    `确认${act}`, () => {
      r.status = enable ? 'running' : 'disabled';
      r.activeAt = Date.now();
      logOp(`${S.role==='admin'?'管理员':'成员'} ${act}应用「${r.name}」`);
      toast('success', `${act}成功：应用「${r.name}」已${act}，列表状态已同步更新`);
      loadList();
    });
}

/* ---------- 删除：逐字输入确认（§6.1，UI 无「危险」字样 §6.2） ---------- */
function openDelete(ids) {
  const targets = ids.map(statusOf).filter(Boolean);
  $('#delTargets').innerHTML = targets.map(r => `${r.icon} ${r.name}（${r.id}）`).join('<br>');
  $('#delConfirmWord').textContent = '删除';
  $('#delConfirmInput').value = '';
  $('#delOk').disabled = true;
  $('#dlgDelete').classList.add('open');
  $('#delConfirmInput').oninput = e => { $('#delOk').disabled = e.target.value !== '删除'; };
  $('#delOk').onclick = () => {
    closeOverlay('#dlgDelete');
    targets.forEach(r => { r._deleted = true; S.selected.delete(r.id); });
    logOp(`${S.role==='admin'?'管理员':'成员'} 删除应用：${targets.map(r=>r.name).join('、')}`);
    toast('success', `删除成功：${targets.length>1?`已删除 ${targets.length} 个应用（${targets.map(r=>r.name).join('、')}）`:`应用「${targets[0]?.name}」及其配置已删除`}`);
    loadList();
  };
}

/* ============================================================
 * 新增 / 编辑抽屉（§5 表单 / §7 步骤②业务输入）
 * ============================================================ */
let formCtx = null;        // { mode:'create'|'edit', row, dirty }
const MASK = '●●●●●●●●●●';

function openForm(row) {
  formCtx = { mode: row ? 'edit' : 'create', row, dirty: false };
  $('#formTitle').textContent = row ? '编辑应用' : '新增应用';
  $('#formDerived').style.display = row ? 'block' : 'none';
  $$('.form-item').forEach(f => f.classList.remove('invalid'));
  if (row) {
    // 编辑：回显全部已有值（§5.8）；派生字段灰显（§5.6）
    $('#fId').textContent = row.id;
    $('#fId').style.color = 'var(--text-3)';
    $('#fName').value = row.name;
    $('#fSecret').value = MASK;              // 掩码显示、无显隐切换（§5.5）
    $('#secretNote').textContent = '掩码显示（不支持明文查看）：保持不变 = 保留原密钥；修改 = 覆盖原密钥';
    $('#fBiz').value = row.bizLine; $('#fRegion').value = row.region;
    $('#fCluster').value = row.cluster || ''; $('#fCluster').disabled = true;   // 关系字段编辑只读（§5.6）
    $('#fRemark').value = row.remark || '';
    $('#fCreatedAt').textContent = fmtTime(row.createdAt);
    $('#fStatus').innerHTML = STATUS_TEXT[row.status];
  } else {
    // 录入场景明文填写（§5.5）
    $('#fId').textContent = '保存后由系统生成';
    $('#fName').value = ''; $('#fSecret').value = '';
    $('#secretNote').textContent = '录入场景：明文填写，保存后仅掩码展示';
    $('#fBiz').value = '电商'; $('#fRegion').value = '华东';
    $('#fCluster').value = ''; $('#fCluster').disabled = false;
    $('#fRemark').value = '';
  }
  $('#formMask').classList.add('open');
  $('#formDrawer').classList.add('open');
}
function closeForm(force) {
  if (!force && formCtx?.dirty) {
    // 表单防误关（§7 步骤② / §11）
    $('#dlgConfirm').classList.add('open');
    $('#cfTitle').textContent = '放弃已填写内容？';
    $('#cfBody').innerHTML = '<p>表单中有未保存的修改，关闭后已填写内容不保留。</p>';
    $('#cfOk').textContent = '放弃并关闭';
    $('#cfOk').onclick = () => { $('#dlgConfirm').classList.remove('open'); closeForm(true); };
    return;
  }
  $('#formMask').classList.remove('open');
  $('#formDrawer').classList.remove('open');
  formCtx = null;
}

/* 保存：统一校验（§5.2/5.3）+ 查重排除自身（§5.8）+ 防重复提交（§6.4） */
let saving = false;
$('#formSave').onclick = () => {
  if (saving) return;                        // 请求期间禁用，连续点击只执行一次
  const name = $('#fName').value, remark = $('#fRemark').value, secret = $('#fSecret').value;
  $$('.form-item').forEach(f => f.classList.remove('invalid'));
  const errs = [];
  const setErr = (field, msg) => { errs.push([field, msg]); };
  if (!name.trim()) setErr('name', name.length ? '应用名称不能全部为空格' : '应用名称为必填项，请填写');
  else if (window.MOCK_APPS.some(r => !r._deleted && r.name === name.trim() && r !== formCtx.row))
    setErr('name', `应用名称已存在：${name.trim()}（查重已排除自身与已删除记录）`);
  if (formCtx.mode === 'create' && !secret.trim()) setErr('fSecret', '访问密钥为必填项，请填写');
  if (remark.trim() === '' && remark.length > 0) setErr('remark', '备注不能全部为空格');
  if (errs.length) {
    // 逐字段红字 + 定位第一个错误 + 不清空已填内容（§5.3）
    errs.forEach(([field, msg]) => {
      const item = $(`.form-item[data-field="${field}"]`) || $(`.form-item:has(#${field})`);
      if (item) { item.classList.add('invalid'); item.querySelector('.err').textContent = msg; }
    });
    const first = $(`.form-item[data-field="${errs[0][0]}"]`) || $(`.form-item:has(#${errs[0][0]})`);
    if (first) { first.scrollIntoView({ block: 'center' }); first.querySelector('input,textarea')?.focus(); }
    return;
  }
  saving = true;
  const btn = $('#formSave'); btn.disabled = true; btn.textContent = '保存中…';
  setTimeout(() => {
    saving = false; btn.disabled = false; btn.textContent = '保存';
    if (window.DEMO.failNextSave) {
      window.DEMO.failNextSave = false;
      // 失败口径（§10.3）：原因全文 + 已保留说明 + 重试指引；不清空已填内容
      toast('error', '失败：服务异常，保存未生效。已填写内容已全部保留，可直接点击「保存」重试');
      return;
    }
    if (formCtx.mode === 'create') {
      const r = { id: 'APP-2025-' + String(++_idSeq).padStart(4,'0'), icon: '📦',
        name: name.trim(), subtitle: 'v1.0.0 · 新接入', bizLine: $('#fBiz').value, region: $('#fRegion').value,
        status: 'running', subStatus: '', cluster: $('#fCluster').value || null,
        createdAt: Date.now(), activeAt: Date.now(), pv: 0, owner: '张三',
        tenant: '杭州魔方科技', dept: '技术中心/平台研发部',
        secretKey: secret, remark: remark.trim() || null, publicAccess: false, planTime: null };
      window.MOCK_APPS.unshift(r);
      logOp(`${S.role==='admin'?'管理员':'成员'} 新增应用「${r.name}」`);
      closeForm(true);
      toast('success', `保存成功：应用「${r.name}」已创建并完成初始化`);
      loadList();
    } else {
      const r = formCtx.row;
      r.name = name.trim(); r.bizLine = $('#fBiz').value; r.region = $('#fRegion').value;
      if (secret && secret !== MASK) r.secretKey = secret;    // 空值或掩码未修改 = 保留原值不覆盖（§5.5）
      r.remark = remark.trim() || null;
      logOp(`${S.role==='admin'?'管理员':'成员'} 编辑应用「${r.name}」${secret===MASK?'（密钥未修改，保留原值）':'（密钥已更新）'}`);
      closeForm(true);
      toast('success', `保存成功：应用「${r.name}」的配置已更新`);
      loadList();
    }
  }, 600);
};
$('#formDrawer').addEventListener('input', () => { if (formCtx) formCtx.dirty = true; });
$('#formClose').onclick = () => closeForm();
$('#formCancel').onclick = () => closeForm();
$('#formMask').onclick = () => closeForm();

/* ============================================================
 * 详情抽屉（§5.5 掩码查看 / §5.6 派生灰显 / §6.4.5 开关）
 * ============================================================ */
let detailRow = null;
function openDetail(id) {
  detailRow = statusOf(id);
  const r = detailRow;
  $('#detailKv').innerHTML = `
    <span class="k">应用 ID</span><span class="v dim" style="font-family:Consolas">${r.id} <button class="copy-btn" onclick="copyText('${r.id}','应用 ID')">⧉</button></span>
    <span class="k">应用名称</span><span class="v">${r.icon} ${r.name}</span>
    <span class="k">当前状态</span><span class="v dim">${STATUS_TEXT[r.status]}${r.subStatus?'（'+r.subStatus+'）':''}</span>
    <span class="k">创建时间</span><span class="v dim">${fmtTime(r.createdAt)}</span>
    <span class="k">最近活跃</span><span class="v">${fmtTime(r.activeAt)}</span>
    <span class="k">业务线 / 地区</span><span class="v">${r.bizLine} / ${r.region}</span>
    <span class="k">关联集群</span><span class="v">${r.cluster?`<span class="link">${r.cluster}</span>`:'<span style="color:var(--warn)">未关联</span>'}</span>
    <span class="k">所属主体</span><span class="v">${S.viewRole==='platform'?`${r.tenant} / ${r.owner}`:r.owner}</span>
    <span class="k">访问密钥</span><span class="v" style="font-family:Consolas">sk_live_****${r.secretKey.slice(-4)}　<span class="muted" style="font-size:11px">掩码显示，不支持明文查看（§5.5）</span></span>
    <span class="k">日请求量</span><span class="v">${r.pv.toLocaleString()}</span>
    <span class="k">备注</span><span class="v">${r.remark&&r.remark.trim()?r.remark:'--'}</span>`;
  $('#detailSwitch').classList.toggle('on', r.publicAccess);
  $('#detailMask').classList.add('open');
  $('#detailDrawer').classList.add('open');
}
$('#detailSwitch').onclick = () => {
  detailRow.publicAccess = !detailRow.publicAccess;
  $('#detailSwitch').classList.toggle('on', detailRow.publicAccess);
  logOp(`${S.role==='admin'?'管理员':'成员'} ${detailRow.publicAccess?'开启':'关闭'}应用「${detailRow.name}」公开访问`);
  toast('success', `${detailRow.publicAccess?'开启':'关闭'}成功：应用「${detailRow.name}」公开访问已${detailRow.publicAccess?'开启':'关闭'}，列表已同步`);
  loadList();
};
$('#detailClose').onclick = $('#detailCloseBtn').onclick = () => { $('#detailMask').classList.remove('open'); $('#detailDrawer').classList.remove('open'); };
$('#detailMask').onclick = () => { $('#detailMask').classList.remove('open'); $('#detailDrawer').classList.remove('open'); };

/* ============================================================
 * 发布应用：动作五步框架 + 步骤条（§7）
 * ============================================================ */
const PUB_STEPS = ['检查','业务输入','确认','执行下发','完成反馈'];
let pubCtx = null;
function openPublish(id) {
  const r = statusOf(id);
  pubCtx = { row: r, step: 0, env: 'gray', checkFail: false };
  renderPubStep();
  $('#dlgPublish').classList.add('open');
}
function renderPubStep() {
  const { step, row } = pubCtx;
  $('#pubSteps').innerHTML = PUB_STEPS.map((s, i) =>
    `<div class="step ${i<step?'done':i===step?'cur':''}">${s}</div>`).join('');
  const body = $('#pubStepBody'), foot = $('#pubFoot');
  if (step === 0) {   // ① 检查：权限/状态/资格/依赖
    const clusterOk = !!row.cluster;
    body.innerHTML = `<p style="margin-bottom:10px">正在对发布前置条件进行检查：</p>
      <div class="kv" style="grid-template-columns:120px 1fr">
        <span class="k">权限</span><span>✓ 具备发布权限</span>
        <span class="k">对象状态</span><span>✓ 当前状态「${STATUS_TEXT[row.status]}」，允许发布</span>
        <span class="k">资格</span><span>✓ 所属业务线「${row.bizLine}」已开通发布资格</span>
        <span class="k">依赖</span><span>${clusterOk?'✓ 已关联集群 '+row.cluster:'⚠ 尚未关联集群，建议先在编辑中关联（不阻断本次发布）'}</span>
      </div>`;
    foot.innerHTML = `<button data-close-x>取消</button><button class="primary" id="pubNext">下一步</button>`;
  } else if (step === 1) {   // ② 业务输入：只出现必要输入
    body.innerHTML = `<div class="form-item"><label>发布环境<span class="req">*</span></label>
      <label style="display:flex;gap:14px;font-weight:400"><input type="radio" name="pubEnv" value="gray" checked> 灰度环境（建议先灰度验证）</label>
      <label style="display:flex;gap:14px;font-weight:400"><input type="radio" name="pubEnv" value="prod"> 正式环境（面向全部用户）</label>
    </div>`;
    foot.innerHTML = `<button id="pubPrev">上一步</button><button class="primary" id="pubNext">下一步</button>`;
  } else if (step === 2) {   // ③ 确认：回显对象+影响范围
    const env = $('input[name=pubEnv]:checked').value;
    pubCtx.env = env;
    body.innerHTML = `<div class="kv" style="grid-template-columns:120px 1fr;margin-bottom:10px">
        <span class="k">操作对象</span><span>${row.icon} ${row.name}（${row.id}）</span>
        <span class="k">发布环境</span><span>${env==='prod'?'正式环境（面向全部用户）':'灰度环境（按比例放量）'}</span>
        <span class="k">影响范围</span><span>发布期间用户访问不受影响；完成后状态徽标自动更新</span></div>
      <p class="muted">点击确认后任务下发执行，可离开本页，执行结果请到「操作记录」查看。</p>`;
    foot.innerHTML = `<button id="pubPrev">上一步</button><button class="primary" id="pubNext">确认发布</button>`;
  } else if (step === 3) {   // ④ 等待结果：异步 = 下发成功即成功、可离开
    body.innerHTML = `<div style="text-align:center;padding:20px"><div class="loading-spinner" style="margin:0 auto 12px"></div>
      <p class="muted">正在下发发布任务…</p></div>`;
    foot.innerHTML = '';
    setTimeout(() => {
      row.status = 'processing'; row.subStatus = '发布中';
      logOp(`${S.role==='admin'?'管理员':'成员'} 下发应用「${row.name}」发布任务（${pubCtx.env==='prod'?'正式':'灰度'}）`);
      pubCtx.step = 4; renderPubStep();
      schedulePolling();
    }, 700);
  } else {   // ⑤ 结束反馈：短反馈 + 去向明确 + 用户再点一次结束
    body.innerHTML = `<div style="text-align:center;padding:16px"><div style="font-size:36px">✅</div>
      <p style="margin:8px 0"><b>发布任务已下发成功</b></p>
      <p class="muted">应用「${row.name}」进入处理中状态，执行结果请到「操作记录」查看，列表徽标将实时更新。</p></div>`;
    foot.innerHTML = `<button class="primary" id="pubDone">完成</button>`;
  }
  $('#dlgPublish [data-close-x]') && ($('#dlgPublish [data-close-x]').onclick = () => closeOverlay('#dlgPublish'));
  $('#pubPrev') && ($('#pubPrev').onclick = () => { pubCtx.step--; renderPubStep(); });
  $('#pubNext') && ($('#pubNext').onclick = () => { pubCtx.step++; renderPubStep(); });
  $('#pubDone') && ($('#pubDone').onclick = () => { closeOverlay('#dlgPublish'); loadList(); });
}

/* ============================================================
 * 导入流程（§7 导入类流程：模板→上传→校验回显→导入→完成）
 * ============================================================ */
const IMP_STEPS = ['下载模板 / 上传','校验确认','导入完成'];
let impCtx = null;
const IMP_SAMPLE = `应用名称,业务线,部署地区,负责人,备注
示例应用A,电商,华东,张三,正常数据1
示例应用B,内容,华南,李四,正常数据2
,工具,华北,王五,名称为空
示例应用D,游戏,华东,张三,业务线不存在
示例应用A,电商,华北,李四,与现有应用重名`;

$('#btnImport').onclick = () => {
  impCtx = { step: 0, parsed: null };
  renderImpStep();
  $('#dlgImport').classList.add('open');
};
function renderImpStep() {
  const { step } = impCtx;
  $('#impSteps').innerHTML = IMP_STEPS.map((s, i) =>
    `<div class="step ${i<step?'done':i===step?'cur':''}">${s}</div>`).join('');
  const body = $('#impStepBody'), foot = $('#impFoot');
  if (step === 0) {
    body.innerHTML = `<p style="margin-bottom:10px">① 下载模板，按模板格式填写后上传（CSV，UTF-8）：</p>
      <div style="display:flex;gap:10px;align-items:center">
        <button id="impTpl">⬇ 下载导入模板</button>
        <label style="border:1px dashed var(--border);border-radius:4px;padding:8px 14px;cursor:pointer">
          📤 上传填好的 CSV<input type="file" id="impFile" accept=".csv" style="display:none">
        </label>
        <button id="impSample" title="演示用：直接载入含 2 条不正确数据的示例">载入示例数据（演示）</button>
      </div>
      <p class="field-tip" style="margin-top:10px">模板列：应用名称（必填）、业务线（电商/内容/工具）、部署地区、负责人、备注</p>`;
    foot.innerHTML = '';
    $('#impTpl').onclick = () => { download('应用导入模板.csv', toCsv([['应用名称','业务线','部署地区','负责人','备注'],['','电商','华东','张三','']])); toast('success','模板已下载：应用导入模板.csv'); };
    $('#impSample').onclick = () => { impCtx.parsed = parseImport(IMP_SAMPLE); impCtx.step = 1; renderImpStep(); };
    $('#impFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { impCtx.parsed = parseImport(reader.result); impCtx.step = 1; renderImpStep(); };
      reader.readAsText(f);
    };
  } else if (step === 1) {
    const ok = impCtx.parsed.ok, bad = impCtx.parsed.bad;
    body.innerHTML = `
      <p>解析完成：共 ${ok.length + bad.length} 条 —— <span style="color:var(--success)">正确 ${ok.length} 条</span>、<span style="color:var(--danger)">不正确 ${bad.length} 条</span>（不直接入系统，先回显校验结果）</p>
      <div style="border:1px solid var(--border);border-radius:6px;margin-top:10px;max-height:220px;overflow:auto">
        ${ok.map(r=>`<div class="r-item" style="padding:5px 12px;border-bottom:1px dashed var(--border);color:var(--success)">✓ ${r.name} · ${r.bizLine} · ${r.region} · ${r.owner}</div>`).join('')}
        ${bad.map(r=>`<div class="r-item" style="padding:5px 12px;border-bottom:1px dashed var(--border);display:block"><span style="color:var(--danger)">✕ ${r.rawName||'（名称为空）'} · ${r.bizLine} · ${r.region}</span><div class="why" style="color:var(--danger);font-size:12px">原因：${r.reason}</div></div>`).join('')}
      </div>
      ${bad.length?`<button id="impExportBad" style="margin-top:10px">⬇ 导出不正确数据（本地修改后重新导入）</button>`:''}`;
    foot.innerHTML = `
      <button id="impBack">重新上传</button>
      <button class="primary" id="impGo" ${ok.length?'':'disabled'}>${ok.length?`导入正确的 ${ok.length} 条`:'无可导入数据'}</button>`;
    $('#impBack').onclick = () => { impCtx.step = 0; renderImpStep(); };
    $('#impExportBad') && ($('#impExportBad').onclick = () => {
      download('导入失败明细.csv', toCsv([['应用名称','业务线','部署地区','负责人','备注','失败原因'],
        ...impCtx.parsed.bad.map(r=>[r.rawName,r.bizLine,r.region,r.owner,r.remark,r.reason])]));
      toast('success','不正确数据已导出：导入失败明细.csv');
    });
    $('#impGo') && ($('#impGo').onclick = () => { impCtx.step = 2; impCtx.done = 0; runImport(); });
  } else {
    const n = impCtx.parsed.ok.length;
    body.innerHTML = impCtx.finished
      ? `<div style="text-align:center;padding:14px"><div style="font-size:34px">✅</div>
         <p style="margin:8px 0"><b>导入成功：已导入 ${n} 个应用</b></p>
         <p class="muted">新应用已出现在列表中（创建时间倒序排列在前）。</p></div>`
      : `<p>正在导入 ${n} 条正确数据…</p><div class="progress"><div class="bar" id="impBar" style="width:0%"></div></div>`;
    foot.innerHTML = impCtx.finished ? `<button class="primary" id="impDone">完成</button>` : '';
    $('#impDone') && ($('#impDone').onclick = () => { closeOverlay('#dlgImport'); loadList(); });
  }
}
function parseImport(text) {
  const lines = text.replace(/\ufeff/g,'').split(/\r?\n/).filter(l => l.trim());
  const ok = [], bad = [];
  lines.slice(1).forEach(line => {
    const [name, biz, region, owner, remark] = line.split(',').map(s => (s||'').replace(/^"|"$/g,'').trim());
    if (!name) { bad.push({ rawName:'', biz, region, owner, remark, reason:'应用名称为空（必填项）' }); return; }
    if (!['电商','内容','工具'].includes(biz)) { bad.push({ rawName:name, biz, region, owner, remark, reason:`业务线「${biz}」不存在，可选值：电商 / 内容 / 工具` }); return; }
    if (window.MOCK_APPS.some(r => !r._deleted && r.name === name)) { bad.push({ rawName:name, biz, region, owner, remark, reason:`与现有应用重名：${name}（查重排除已删除记录）` }); return; }
    ok.push({ name, bizLine: biz, region: region || '华东', owner: owner || '张三', remark: remark || null });
  });
  return { ok, bad };
}
function runImport() {
  const list = impCtx.parsed.ok;
  let i = 0;
  const timer = setInterval(() => {
    const item = list[i];
    window.MOCK_APPS.unshift({ id:'APP-2025-'+String(++_idSeq).padStart(4,'0'), icon:'📦',
      name:item.name, subtitle:'v1.0.0 · 导入接入', bizLine:item.bizLine, region:item.region,
      status:'running', subStatus:'', cluster:null, createdAt:Date.now(), activeAt:Date.now(),
      pv:0, owner:item.owner, tenant:'杭州魔方科技', dept:'技术中心/平台研发部',
      secretKey:'sk_live_import_'+_idSeq, remark:item.remark, publicAccess:false, planTime:null });
    i++; impCtx.done = i;
    const bar = $('#impBar');
    if (bar) bar.style.width = (i / list.length * 100) + '%';
    if (i >= list.length) {
      clearInterval(timer);
      impCtx.finished = true;
      logOp(`${S.role==='admin'?'管理员':'成员'} 批量导入 ${list.length} 个应用`);
      renderImpStep();
    }
  }, 260);
}

/* ============================================================
 * 批量操作：三步压缩形态（§8，向导不渲染步骤进度条，阶段感由标题承载）
 * ============================================================ */
const BATCH_DEFS = {
  disable: { name:'批量停用', sync:true, cfg:false, word:null,
    why: r => r.status==='disabled' ? '应用已是停用状态，无需重复操作' :
              r.status==='processing' ? '发布/迁移任务执行中，暂不可操作' :
              r.status==='pending' ? '待执行任务排队中，暂不可操作' : null },
  publish: { name:'批量发布', sync:false, cfg:true, word:null,
    why: r => r.status==='processing' ? '存在执行中的任务，不可重复下发' :
              r.status==='pending' ? '已有待执行任务排队，不可重复下发' : null },
  delete: { name:'批量删除', sync:true, cfg:false, word:'删除',
    why: r => r.status==='processing' ? '发布/迁移任务执行中，暂不可操作' : null },
};
let batchCtx = null;

function openBatch(type) {
  const def = BATCH_DEFS[type];
  const ids = [...S.selected];
  const targets = ids.map(statusOf).filter(Boolean);
  if (!targets.length) { toast('info','请先勾选要操作的数据'); return; }
  batchCtx = { type, def, targets, step: 1, env: 'gray', batchId: null, parentBatchId: null,
    okList: [], failList: [], passList: targets.filter(r => def.why(r)) };
  renderBatch();
  $('#dlgBatch').classList.add('open');
}
function renderBatch() {
  const { def, step } = batchCtx;
  const body = $('#batchBody'), foot = $('#batchFoot');
  if (step === 1) {   // ① 确认操作卡
    const okList = batchCtx.targets.filter(r => !def.why(r));
    const M = okList.length, K = batchCtx.passList.length, X = batchCtx.targets.length;
    body.innerHTML = `
      <p>勾选 <b>${X}</b> 条：可执行 <b style="color:var(--success)">${M}</b> 条，不可操作 <b style="color:var(--warn)">${K}</b> 条</p>
      ${K ? `<div style="border:1px solid var(--border);border-radius:6px;margin:10px 0;max-height:150px;overflow:auto">
        ${batchCtx.passList.map(r=>`<div style="padding:5px 12px;border-bottom:1px dashed var(--border);font-size:12px">✕ ${r.icon} ${r.name}（${r.id}）—— <span style="color:var(--warn)">${def.why(r)}</span></div>`).join('')}
      </div>` : ''}
      <p class="muted" style="font-size:12px">${def.sync?'本操作为同步执行，逐条生效。':'本操作为异步下发，下发成功即可离开，执行结果请到「操作记录」查看。'}</p>`;
    const btnText = M > 0 && K > 0 ? `继续（仅操作可用的 ${M} 个）` : '继续';
    foot.innerHTML = `<button data-close-b>取消</button><button class="primary" id="bNext" ${M?'':'disabled'}>${btnText}</button>`;
    $('#dlgBatch [data-close-b]').onclick = () => closeOverlay('#dlgBatch');
    $('#bNext').onclick = () => { batchCtx.okList = okList; batchCtx.step = def.cfg ? 2 : 3; renderBatch(); };
  } else if (step === 2) {   // ② 业务配置（仅发布类；无配置型直通）
    body.innerHTML = `<div class="form-item"><label>发布环境<span class="req">*</span></label>
      <label style="display:flex;gap:14px;font-weight:400"><input type="radio" name="bEnv" value="gray" checked> 灰度环境</label>
      <label style="display:flex;gap:14px;font-weight:400"><input type="radio" name="bEnv" value="prod"> 正式环境（面向全部用户）</label></div>`;
    foot.innerHTML = `<button id="bPrev">上一步</button><button class="primary" id="bNext">下一步</button>`;
    $('#bPrev').onclick = () => { batchCtx.step = 1; renderBatch(); };
    $('#bNext').onclick = () => { batchCtx.env = $('input[name=bEnv]:checked').value; batchCtx.step = 3; renderBatch(); };
  } else if (step === 3) {   // ③ 确认执行：只显条数摘要；逐字输入一次适用全批
    const M = batchCtx.okList.length;
    body.innerHTML = `<p>将对 <b>${M}</b> 个应用执行「${def.name.replace('批量','')}」，${def.sync?'逐条同步生效':'任务下发后可离开本页'}。</p>
      ${def.word ? `<p style="margin-top:10px">请输入「<b>${def.word}</b>」以确认对整批执行：</p>
      <input type="text" id="bWord" placeholder="输入确认文字" style="width:100%">` : ''}`;
    foot.innerHTML = `<button id="bPrev">上一步</button><button class="primary" id="bGo" ${def.word?'disabled':''}>确认执行</button>`;
    $('#bPrev').onclick = () => { batchCtx.step = def.cfg ? 2 : 1; renderBatch(); };
    if (def.word) $('#bWord').oninput = e => { $('#bGo').disabled = e.target.value !== def.word; };
    $('#bGo').onclick = runBatch;
  } else if (step === 4) {   // 执行中：进度 i/M
    body.innerHTML = `<div id="bProgWrap"><p>正在执行${def.sync?'':'下发'}：第 <b id="bProgNum">0</b> / ${batchCtx.okList.length} 条</p>
      <div class="progress"><div class="bar" id="bProgBar" style="width:0%"></div></div></div>`;
    foot.innerHTML = '';
  } else {   // 结果白盒卡（§8：同步报已做到 / 异步报已下发，一张卡不混用）
    const okN = batchCtx.okList.length - batchCtx.failList.length;
    const failN = batchCtx.failList.length;
    body.innerHTML = `
      <div class="result-card">
        <div class="result-head">${def.sync?'执行完成':'任务已下发'}
          <span class="batch-id" id="bBatchId" title="点击复制批次号">${batchCtx.batchId}</span>
          ${batchCtx.parentBatchId?`<span class="muted" style="font-size:11px">重试自 ${batchCtx.parentBatchId}</span>`:''}
        </div>
        <div class="result-nums">
          <span class="n">${def.sync?'已':'已下发'}<b style="color:var(--success)">${def.sync?okN:okN}</b> 条</span>
          ${failN?`<span class="n">失败 <b style="color:var(--danger)">${failN}</b> 条</span>`:''}
        </div>
        <div class="result-list">
          ${batchCtx.okList.filter(r=>!batchCtx.failList.includes(r)).map(r=>`<div class="r-item"><span style="color:var(--success)">✓</span>${r.icon} ${r.name}（${r.id}）<span class="why">${def.sync?'已':'已下发'}${def.name.replace('批量','')}</span></div>`).join('')}
          ${batchCtx.failList.map(r=>`<div class="r-item"><span style="color:var(--danger)">✕</span>${r.icon} ${r.name}（${r.id}）<span class="why" style="color:var(--danger)">${r._failReason}</span></div>`).join('')}
        </div>
      </div>`;
    foot.innerHTML = `
      ${failN?`<button id="bRetry">重试失败项</button><button id="bExport">导出失败明细</button>`:''}
      <button class="primary" id="bDone">完成</button>`;
    $('#bBatchId').onclick = () => copyText(batchCtx.batchId, '批次号');
    $('#bRetry') && ($('#bRetry').onclick = () => {
      const fails = batchCtx.failList;
      batchCtx.parentBatchId = batchCtx.batchId;    // 重试生成新批次号并回指（§8）
      batchCtx.batchId = genBatchId();
      batchCtx.okList = fails; batchCtx.failList = [];
      batchCtx.step = 4; renderBatch();
      runBatch();                                   // 重试重新执行
    });
    $('#bExport') && ($('#bExport').onclick = () => {
      download('批量失败明细.csv', toCsv([['应用名称','应用ID','失败原因'],
        ...batchCtx.failList.map(r=>[r.name,r.id,r._failReason])]));
      toast('success','失败明细已导出：批量失败明细.csv');
    });
    $('#bDone').onclick = () => { closeOverlay('#dlgBatch'); loadList(); };
  }
}
function runBatch() {
  const { def, okList } = batchCtx;
  batchCtx.batchId = genBatchId();
  batchCtx.step = 4; renderBatch();
  let i = 0;
  const timer = setInterval(() => {
    const r = okList[i];
    const injectFail = window.DEMO.failNextBatch && i === 0;
    if (injectFail) {
      r._failReason = '下游服务超时，该条数据未变更，可单独重试';
      batchCtx.failList.push(r);
    } else if (batchCtx.type === 'disable') { r.status = 'disabled'; r.activeAt = Date.now(); }
    else if (batchCtx.type === 'publish') { r.status = 'processing'; r.subStatus = '发布中'; }
    else if (batchCtx.type === 'delete') { r._deleted = true; S.selected.delete(r.id); }
    i++;
    const bar = $('#bProgBar'), num = $('#bProgNum');
    if (bar) { bar.style.width = (i / okList.length * 100) + '%'; num.textContent = i; }
    if (i >= okList.length) {
      clearInterval(timer);
      window.DEMO.failNextBatch = false;
      const doneN = okList.length - batchCtx.failList.length;
      logOp(`${S.role==='admin'?'管理员':'成员'} ${def.name} ${doneN} 个应用（批次 ${batchCtx.batchId}${batchCtx.failList.length?'，失败 '+batchCtx.failList.length+' 条':''}）`);
      batchCtx.step = 5; renderBatch();
      schedulePolling();
    }
  }, 220);
}

/* ============================================================
 * 筛选控件绑定（§3）
 * ============================================================ */
function initFilters() {
  // ① 输入框：placeholder + 防抖 300ms + 防竞态 + 回车/失焦提交 + 去首尾空格（§3.3）
  let kwTimer = null;
  $('#fKeyword').addEventListener('input', () => {
    clearTimeout(kwTimer);
    kwTimer = setTimeout(() => { S.keyword = $('#fKeyword').value; S.page = 1; onFilterChanged(); loadList(); }, 300);
  });
  $('#fKeyword').addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(kwTimer); S.keyword = $('#fKeyword').value; S.page = 1; onFilterChanged(); loadList(); } });
  $('#fKeyword').addEventListener('blur', () => { $('#fKeyword').value = $('#fKeyword').value.trim(); });

  // ③ 输入搜索下拉 / ② 纯选择下拉（原型用原生 select 简化）
  const ownerSel = $('#fOwner');
  OWNERS.forEach(o => ownerSel.insertAdjacentHTML('beforeend', `<option>${o}</option>`));
  ownerSel.onchange = () => { S.owners = [...ownerSel.selectedOptions].map(o => o.value); S.page = 1; onFilterChanged(); loadList(); };
  const typeSel = $('#fType');
  TYPES.forEach(t => typeSel.insertAdjacentHTML('beforeend', `<option>${t}</option>`));
  typeSel.onchange = () => { S.types = [...typeSel.selectedOptions].map(o => o.value); S.page = 1; onFilterChanged(); loadList(); };

  // ⑤ 范围类：不做格式校验，失焦/回车提交
  const pvSubmit = () => { S.pvMin = $('#fPvMin').value; S.pvMax = $('#fPvMax').value; S.page = 1; onFilterChanged(); loadList(); };
  $('#fPvMin').addEventListener('keydown', e => e.key === 'Enter' && pvSubmit());
  $('#fPvMax').addEventListener('keydown', e => e.key === 'Enter' && pvSubmit());
  $('#fPvMin').addEventListener('blur', pvSubmit);
  $('#fPvMax').addEventListener('blur', pvSubmit);

  // ⑥ 时间类：快速四档联动 + 自定义起止，默认近 7 天
  window.applyQuickTime = function() {
    const h = parseFloat($('#fTimeQuick').value);
    if (h) {
      $('#fTimeFrom').value = toLocalInput(Date.now() - h * 3600000);
      $('#fTimeTo').value = '';
    } else {
      $('#fTimeFrom').value = '';   // 切回「自定义起止」时清空，避免默认条件残留
      $('#fTimeTo').value = '';
    }
    S.timeFrom = $('#fTimeFrom').value ? new Date($('#fTimeFrom').value).getTime() : null;
    S.timeTo = $('#fTimeTo').value ? new Date($('#fTimeTo').value).getTime() : null;
  };
  function toLocalInput(ts) {
    const d = new Date(ts), p = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  $('#fTimeQuick').onchange = () => { applyQuickTime(); S.page = 1; onFilterChanged(); loadList(); };
  $('#fTimeFrom').onchange = $('#fTimeTo').onchange = () => {
    $('#fTimeQuick').value = '';
    S.timeFrom = $('#fTimeFrom').value ? new Date($('#fTimeFrom').value).getTime() : null;
    S.timeTo = $('#fTimeTo').value ? new Date($('#fTimeTo').value).getTime() : null;
    S.page = 1; onFilterChanged(); loadList();
  };

  // 高级搜索展开（§3.2）
  $('#advToggle').onclick = () => { $('#advFilter').classList.toggle('open'); $('#advToggle').classList.toggle('open'); };

  // ④ 树选择弹窗
  window._selDepts = [];
  $('#fDept').onclick = () => { renderTree(DEPT_TREE, ''); renderTreeSelTip(); $('#dlgTree').classList.add('open'); };
  $('#treeSearch').oninput = () => renderTree(DEPT_TREE, $('#treeSearch').value.trim());
  $('#treeOk').onclick = () => {
    S.depts = [...window._selDepts]; S.page = 1;
    $('#fDeptCount').textContent = S.depts.length ? `（已选 ${S.depts.length}）` : '';
    closeOverlay('#dlgTree'); onFilterChanged(); loadList();
  };
  $('#btnReset').onclick = () => { clearAllFilters(); toast('info','已重置：清空全部筛选条件，恢复默认（创建时间倒序 · 近 7 天）'); };
  $('#btnRefresh').onclick = () => loadList();
  $('#btnSearch').onclick = () => { S.keyword = $('#fKeyword').value; S.page = 1; onFilterChanged(); loadList(); };
}

/* 树渲染 + 搜索过滤（§3.1④ 支持查询树结构） */
function renderTree(node, kw, path = '', parentEl = null) {
  const box = parentEl || $('#treeBox');
  const html = (children, basePath) => children.map(n => {
    const p = basePath ? basePath + '/' + n.name : n.name;
    const hit = !kw || p.includes(kw);
    const childEl = n.children.length ? renderTree({ name:n.name, children:n.children }, kw, p, document.createElement('div')) : null;
    let inner = '';
    if (childEl) { childEl.querySelectorAll('.tree-node').forEach(c => inner += c.outerHTML); }
    const show = hit || inner;
    return show ? `<div class="tree-node" data-path="${p}">
      <div class="t-label ${window._selDepts.includes(p)?'sel':''}" data-p="${p}">
        <span class="t-caret">${n.children.length?'▸':''}</span>
        <input type="checkbox" ${window._selDepts.includes(p)?'checked':''} style="pointer-events:none">
        <span>${n.name}</span></div>
      ${n.children.length?`<div class="tree-children" style="display:${kw?'block':'none'}">${inner}</div>`:''}
    </div>` : '';
  }).join('');
  box.innerHTML = html([node], '');
  $$('#treeBox .t-caret').forEach(c => c.onclick = e => {
    e.stopPropagation();
    const ch = c.closest('.tree-node').querySelector('.tree-children');
    if (ch) ch.style.display = ch.style.display === 'none' ? 'block' : 'none';
  });
  $$('#treeBox .t-label').forEach(l => l.onclick = () => {
    const p = l.dataset.p;
    window._selDepts = window._selDepts.includes(p) ? window._selDepts.filter(x => x !== p) : [...window._selDepts, p];
    renderTree(DEPT_TREE, $('#treeSearch').value.trim());
    renderTreeSelTip();
  });
}
function renderTreeSelTip() {
  $('#treeSelTip').textContent = window._selDepts.length ? '已选：' + window._selDepts.join('、') : '未选择（不按部门过滤）';
}

/* ============================================================
 * 已选明细浮层（§8：总数 X / 本页 Y，可查看并单独移除）
 * ============================================================ */
$('#btnShowPicks').onclick = () => {
  const pop = $('#pickPop');
  const ids = [...S.selected];
  $('#pickList').innerHTML = ids.length ? ids.map(id => {
    const r = statusOf(id);
    return r ? `<div class="pp-item">${r.icon} ${r.name}<span class="muted">${r.id}</span><span class="x" data-id="${id}" title="移除该条勾选">✕</span></div>` : '';
  }).join('') : '<div class="pp-item muted">暂无勾选</div>';
  $$('#pickList .x').forEach(x => x.onclick = () => {
    S.selected.delete(x.dataset.id);
    renderSelCount(); syncCbAll(); renderBody();
    $('#btnShowPicks').click();
  });
  const rc = $('#btnShowPicks').getBoundingClientRect();
  pop.style.display = 'flex';
  pop.style.left = Math.min(rc.left - 240, innerWidth - 320) + 'px';
  pop.style.top = (rc.bottom + 6) + 'px';
};
$('#pickPopClose').onclick = () => $('#pickPop').style.display = 'none';

/* ============================================================
 * 列设置（§4.4：≥8 列必须提供，localStorage 记忆偏好）
 * ============================================================ */
function openColSetting() {
  $('#colSettingBody').innerHTML = COLS.filter(c => c.key !== 'cb' && c.key !== 'ops' && c.key !== 'id').map((c) => {
    const idx = COLS.indexOf(c);
    return `<label style="display:flex;gap:6px;margin:5px 0"><input type="checkbox" data-idx="${idx}" ${colVisible[idx]?'checked':''}> ${c.label}</label>`;
  }).join('');
  $('#dlgColumns').classList.add('open');
}
$('#colOk').onclick = () => {
  $$('#colSettingBody input').forEach(cb => colVisible[+cb.dataset.idx] = cb.checked);
  localStorage.setItem('list_demo_cols', JSON.stringify(colVisible));
  closeOverlay('#dlgColumns');
  renderHead(); renderBody(); renderCards();
};
$('#colReset').onclick = () => { colVisible = COLS.map(() => true); localStorage.removeItem('list_demo_cols'); openColSetting(); };

/* ============================================================
 * 操作记录抽屉（§10.6 / §12 结果查看入口）
 * ============================================================ */
function renderOplog() {
  $('#oplogList').innerHTML = OPLOG.length ? OPLOG.map(o =>
    `<div class="oplog-item"><span class="t">${fmtTime(o.time)}</span>　${o.sys?'<span class="sys">[系统自动]</span> ':''}${o.text}</div>`).join('')
    : '<p class="muted" style="text-align:center;padding:30px 0">暂无操作记录</p>';
}
$('#btnOplog').onclick = () => { renderOplog(); $('#oplogMask').classList.add('open'); $('#oplogDrawer').classList.add('open'); };
$('#oplogClose').onclick = $('#oplogCloseBtn').onclick = () => { $('#oplogMask').classList.remove('open'); $('#oplogDrawer').classList.remove('open'); };
$('#oplogMask').onclick = () => { $('#oplogMask').classList.remove('open'); $('#oplogDrawer').classList.remove('open'); };

/* ============================================================
 * 导出（普通操作常驻 §2.5）
 * ============================================================ */
$('#btnExport').onclick = () => {
  const all = window.MOCK_APPS.filter(r => !r._deleted && matchFilters(collectFilters(), r));
  download('应用导出.csv', toCsv([['应用ID','应用名称','业务线','地区','状态','关联集群','创建时间','最近活跃','负责人'],
    ...all.map(r=>[r.id,r.name,r.bizLine,r.region,STATUS_TEXT[r.status],r.cluster||'未关联',fmtTime(r.createdAt),fmtTime(r.activeAt),r.owner])]));
  toast('success', `导出成功：已按当前筛选导出 ${all.length} 条（文件 应用导出.csv 已开始下载）`);
};

/* ============================================================
 * 演示面板 & 初始化
 * ============================================================ */
window.DEMO = { failNextQuery: false, failNextSave: false, failNextBatch: true };

$('#demoToggle').onclick = () => $('#demoPanel').classList.toggle('open');
$('#demoFailQuery').onchange = e => window.DEMO.failNextQuery = e.target.checked;
$('#demoFailSave').onchange = e => window.DEMO.failNextSave = e.target.checked;
$('#demoFailBatch').onchange = e => window.DEMO.failNextBatch = e.target.checked;
$('#demoRole').onclick = () => {
  S.role = S.role === 'admin' ? 'member' : 'admin';
  $('#demoRole').textContent = `账号：${S.role === 'admin' ? '管理员' : '成员'} ⇄ 切换`;
  toast('info', `已切换为${S.role === 'admin' ? '管理员（拥有删除权限）' : '成员（无删除权限，更多菜单中「删除」置灰并给原因）'}`);
  renderBody(); renderCards();
};
$('#demoFlowNow').onclick = () => {
  const actives = window.MOCK_APPS.filter(r => r.status === 'processing');
  if (!actives.length) { toast('info','当前没有「处理中」的应用'); return; }
  actives.forEach(r => { r.status = 'running'; r.subStatus = ''; r.activeAt = Date.now(); });
  logOp(`系统自动流转：${actives.map(r=>r.name).join('、')} 处理中 → 运行中（演示面板手动触发）`, true);
  toast('info', `已流转 ${actives.length} 个应用：处理中 → 运行中`);
  loadList();
};
$('#demoReset').onclick = () => location.reload();

$('#viewRole').onchange = e => {
  S.viewRole = e.target.value;
  if (S.selected.size) { S.selected.clear(); toast('info','视角已切换，批量勾选已清空（§11）'); }
  renderHead(); renderBody(); renderCards(); renderChips();
  toast('info', `已切换为${S.viewRole==='platform'?'平台超管视角（所属主体列显示：租户名 / 成员名）':'租户视角（所属主体列显示：成员名）'}`);
};
$('#batchSwitch').onclick = () => {
  S.batchMode = !S.batchMode;
  $('#batchSwitch').classList.toggle('on', S.batchMode);
  $('#actionRow').classList.toggle('batch-mode-on', S.batchMode);
  if (!S.batchMode && S.selected.size) {
    S.selected.clear();      // 退出批量模式清空勾选（§11）
    toast('info','已退出批量模式，批量勾选已清空');
    renderSelCount(); syncCbAll(); renderBody();
  }
};
$('#btnViewToggle').onclick = () => {
  S.viewMode = S.viewMode === 'table' ? 'card' : 'table';
  $('#btnViewToggle').textContent = S.viewMode === 'table' ? '卡片视图' : '表格视图';
  renderAll();
};
$('#btnSelAllFiltered').onclick = () => selectAllFiltered();
$('#btnBatchDisable').onclick = () => openBatch('disable');
$('#btnBatchPublish').onclick = () => openBatch('publish');
$('#btnBatchDelete').onclick = () => openBatch('delete');
$('#btnCreate').onclick = () => openForm(null);
// 列设置入口挂在表头右键——为方便演示，双击表头「备注」列打开；正式实现应为表头齿轮图标
$('#theadRow').addEventListener('dblclick', e => { if (e.target.closest('th')) openColSetting(); });

/* 离开页面清空勾选（§11：离开页面，清空全部勾选，不恢复） */
window.addEventListener('beforeunload', () => { S.selected.clear(); });

/* 启动 */
initFilters();
applyQuickTime();          // §3.1⑥ 默认时间范围（近 7 天）
loadList(true);            // 首次加载：骨架屏（§4.3）
logOp('演示数据初始化完成', true);
