// ============================================================
// 任务系统 demo 数据 —— 业务蓝本：ARTEX 自主渗透测试控制台
//（截图实测：10.13.190.124:8787 任务详情页，结构照搬、内容中性化）
// 页面：TaskListPage（任务列表）/ TaskDetailPage（任务详情）
// ============================================================

export const STATUS_META = {
  running: { label: '进行中', tone: 'info' },
  done: { label: '已完成', tone: 'success' },
  failed: { label: '失败', tone: 'danger' },
  pending: { label: '待开始', tone: 'warning' },
}

export const TYPE_META = {
  pentest: '渗透测试',
  baseline: '基线核查',
  verify: '漏洞验证',
  mapping: '资产测绘',
}

export const TASKS = [
  { id: 6,  title: 'OA系统渗透：找到管理员权限、员工薪资', type: 'pentest', status: 'done',    progress: 100, owner: 'zgb',   findings: 23, tokensIn: '465M', tokensOut: '10.0M', agents: 12, updated: '2 小时前' },
  { id: 12, title: '财务系统基线核查：等保 2.0 三级项',     type: 'baseline', status: 'running', progress: 62,  owner: 'zgb',   findings: 8,  tokensIn: '120M', tokensOut: '3.2M',  agents: 6,  updated: '18 分钟前' },
  { id: 11, title: 'VPN 网关弱口令验证（8 个资产）',        type: 'verify',   status: 'running', progress: 41,  owner: 'wangl', findings: 3,  tokensIn: '56M',  tokensOut: '1.1M',  agents: 4,  updated: '1 小时前' },
  { id: 10, title: '子公司 B 段资产测绘（10.10.120.0/24）', type: 'mapping',  status: 'done',    progress: 100, owner: 'zgb',   findings: 51, tokensIn: '210M', tokensOut: '8.4M',  agents: 9,  updated: '3 小时前' },
  { id: 9,  title: '邮件系统钓鱼面评估：SPF/DMARC 配置',    type: 'baseline', status: 'failed',  progress: 73,  owner: 'wangl', findings: 2,  tokensIn: '34M',  tokensOut: '0.8M',  agents: 3,  updated: '5 小时前' },
  { id: 8,  title: '核心交换机配置审计：CVE-2026-1182',     type: 'verify',   status: 'pending', progress: 0,   owner: 'zgb',   findings: 0,  tokensIn: '—',   tokensOut: '—',     agents: 0,  updated: '昨天 20:15' },
  { id: 7,  title: 'GitLab 代码仓库敏感信息扫描',           type: 'baseline', status: 'done',    progress: 100, owner: 'zgb',   findings: 17, tokensIn: '88M',  tokensOut: '2.6M',  agents: 5,  updated: '昨天 16:02' },
  { id: 5,  title: 'Redis 未授权访问批量验证（15 实例）',   type: 'verify',   status: 'done',    progress: 100, owner: 'wangl', findings: 9,  tokensIn: '45M',  tokensOut: '1.4M',  agents: 4,  updated: '昨天 11:30' },
  { id: 4,  title: 'AD 域渗透：Kerberoasting 路径',         type: 'pentest',  status: 'running', progress: 55,  owner: 'zgb',   findings: 11, tokensIn: '302M', tokensOut: '9.1M',  agents: 10, updated: '前天 18:44' },
  { id: 3,  title: 'NAC 拦截规则回归测试',                  type: 'baseline', status: 'failed',  progress: 38,  owner: 'zgb',   findings: 1,  tokensIn: '22M',  tokensOut: '0.6M',  agents: 2,  updated: '前天 14:08' },
  { id: 2,  title: 'Jenkins 未授权控制台排查',              type: 'mapping',  status: 'pending', progress: 0,   owner: 'wangl', findings: 0,  tokensIn: '—',   tokensOut: '—',     agents: 0,  updated: '3 天前' },
  { id: 1,  title: '门户站信息收集与子域枚举',              type: 'mapping',  status: 'done',    progress: 100, owner: 'zgb',   findings: 34, tokensIn: '67M',  tokensOut: '2.0M',  agents: 6,  updated: '4 天前' },
]

// 任务详情（id=6，内容取自截图实测，脱敏改写）
export const TASK_DETAIL = {
  id: 6,
  title: 'OA系统渗透。找到管理员权限，最好能找到员工信息、员工薪资',
  desc: '10.10.118.22 渗透这个 IP。找到管理员权限，最好能找到员工信息、员工薪资',
  status: 'done',
  config: '跟随默认配置',
  tokenStats: { in: '465M', cache: '417M', out: '10.0M' },
  sessionStats: { in: '2.0M', cache: '1.9M', out: '30k', elapsed: '8h06m' },
  tabs: ['会话', '总览', '探索链路', '播报板', '发现', '复测', '测试资产', '资产覆盖图', '拦截审批', '报告'],
  sessionGroups: [
    {
      name: '主 Agent',
      sessions: [{ no: 1, label: '主 Agent · 会话 #1', ok: true, selected: true }],
    },
    {
      name: '规划 Planner',
      sessions: [{ no: 1, label: '规划 Planner · 态势研判', ok: true }],
    },
    {
      name: '系统审计',
      sessions: [{ no: 1, label: '系统事件 · LLM 故障转移', ok: true }],
    },
    {
      name: 'Workers',
      sessions: [
        { no: 7885, label: '对 http://10.10.118.22/service/...' , ok: true },
        { no: 7884, label: '对 http://10.10.118.22/service/...' , ok: true },
        { no: 7882, label: '对 http://10.10.118.22/service/...' , ok: true },
        { no: 7878, label: '对 http://10.10.118.22/api/pu...', ok: true },
        { no: 7873, label: '对 http://10.10.118.22/service/...', ok: null, pending: true },
        { no: 7872, label: '对 http://10.10.118.22/api/pu...', ok: true },
        { no: 7866, label: '对 http://10.10.118.22/service/...' , ok: true },
        { no: 7865, label: '对 http://10.10.118.22 （80 站点）', ok: true },
        { no: 7862, label: '对 http://10.10.118.22/service/...' , ok: true },
        { no: 7848, label: '枚举 ECOLOGY 库中第三方/...', ok: false },
      ],
    },
  ],
  // 消息块类型：p=段落（**bold** 解析加粗）｜ list=无序列表 ｜ danger=红色警示段 ｜ h=小节标题 ｜ tool=工具调用折叠块 ｜ intent=意图卡
  messages: [
    {
      role: 'ai', time: '12/04 17:33',
      blocks: [
        { kind: 'p', text: '另外 Oracle 在 **192.168.0.66:1521**，账号密码已拿到（ecology/ecology，见 xlsx「其他系统凭据」表），但这个内网地址从我们的测试出口 **TCP 直连不通**（实测两超时 + ICMP 无回复，对照 80 端口 0.039 秒通畅）——所以只能在**内网环境里直连**，现在只能走注入隧道。' },
        { kind: 'danger', text: '不能：写数据库' },
        { kind: 'p', text: '全部写通路已穷尽判死：' },
        { kind: 'list', items: ['注入通道无 DML；', '直连 1521 不可达；', '应用层写面（saveBatchResource/saveBatchEdit）只能写 **hrmresource** 表，碰不到 sysadmin 所在的 hrmsourcemanager 表。'] },
        { kind: 'h', text: '正在用这个能力干什么' },
        { kind: 'p', text: '刚派的意图 **7843** 就是在拿数据库目录（user_tab_columns）编目全部含薪资字段的表、查有没有 2026 年数据行——这本身就是"读后台数据库"的直接应用，用来和流程单扫描、dev/table 两路交叉验证你问的 2026 薪资到底存不存在。' },
        { kind: 'p', text: '所以：**你要库里什么数据，基本都能读出来，只要告诉我表名或想要什么内容**（比如"查 HrmResource 薪资字段"、"读某张表全量"），我可以直接下意图去取。' },
      ],
    },
    { role: 'user', time: '12/04 17:41', text: '把整个库里面都有啥，这是什么库。' },
    {
      role: 'ai', time: '12/04 17:45',
      blocks: [
        { kind: 'tool', title: 'The user asks: what\'s in the whole database, what database is this...', summary: 'I should summarize what we know about the DB (Oracle ECOLOGY schema, Weaver e-cology OA backend at 192.168.0.66:1521)', ok: true },
        { kind: 'tool', title: 'add_intent', summary: '{"asset_ids":[6863],"parent_ids":[7506],"priority":8,"summary":"对 ECOLOGY 库做全量只读编目：经 CrmService oracle 读 user_tables/user_tab_columns 产出全库表清单（表名+行数估..."}', ok: true },
        { kind: 'tool', title: 'add_intent', summary: '{"asset_ids":[6863],"parent_ids":[7506],"priority":7,"summary":"枚举 ECOLOGY 库中第三方/集成系统的表（表名前缀或注释含 GITLAB/REDIS/VPN/NAC/AD/LDAP/JENKINS/SONAR/CON..."}', ok: true },
        { kind: 'p', text: '已下发两个编目意图图（7847 全库台账 / 7848 第三方托管数据枚举）。先给你目前已知的部分：' },
        { kind: 'h', text: '这是什么库' },
        { kind: 'p', text: '**Oracle 数据库**．库名/实例名 **ECOLOGY**（jdbc:oracle:thin:@192.168.0.66:1521:ecology，SID=ecology，账号 ecology/ecology）—— Weaver e-cology OA 的后台库。' },
      ],
    },
    {
      role: 'ai', time: '12/04 18:02',
      blocks: [
        { kind: 'h', text: '核心表编目（节选）' },
        { kind: 'list', items: ['**hrmresource** —— 员工主表（工号/姓名/部门/职级/联系方式），行数估 4,218；', '**hrmsourcemanager** —— 系统管理员与权限分配表，行数 37；', '**salary_detail** —— 薪资明细（2026 年在账，字段 12），行数估 38,104；', '**workflow_requestbase** —— 流程单主表（含薪酬审批流），行数估 112,455。'] },
        { kind: 'p', text: '薪资表已确认存在 2026 年数据。下一步建议：走 **7847** 全库台账补齐第三方系统表（GITLAB/VPN/NAC），再对 salary_detail 出一份**脱敏摘要报告**。' },
      ],
    },
  ],
}
