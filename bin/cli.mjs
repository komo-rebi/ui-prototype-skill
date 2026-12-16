#!/usr/bin/env node
// ui-prototype skill CLI（bin/cli.mjs）
// npm 包安装入口：`npx ui-prototype-my install` 把 skills/ui-prototype/ 装到 agent 技能目录
//
// 用法：
//   node bin/cli.mjs mirror                       镜像 skills/ → 仓库内 .agents/skills/ui-prototype（.claude 是它的 junction，无需单独处理）
//   node bin/cli.mjs check                       推送前静态自检（frontmatter/文件齐全/无外部依赖/版本一致/镜像一致/流程图快照齐全/文本指纹锁）
//   node bin/cli.mjs fingerprint                 打印当前 skill 文本指纹（写新快照元信息表要填这个值）
//   node bin/cli.mjs status   [--target pi|claude] [--dir <目录>]   对比安装源 vs 目标，列出差异文件
//   node bin/cli.mjs install  [--target pi|claude] [--dir <目录>]   备份目标旧版 → 镜像安装（版本号取自 CHANGELOG.md 顶部）
//   node bin/cli.mjs rollback [--target pi|claude] [--dir <目录>]   回滚目标到最近一次备份
//
// 流程：改 skills/ui-prototype/ → mirror → check → install → pi/claude 新会话实测 → 满意收工 / 不满意 rollback
import { copyFileSync, mkdirSync, existsSync, readFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LOCAL = join(PKG_ROOT, 'skills', 'ui-prototype')
const HOME = process.env.USERPROFILE || process.env.HOME

// 安装目标映射（--target；自定义目录用 --dir）
const TARGETS = {
  pi: join(HOME, '.pi', 'agent', 'skills', 'ui-prototype'),
  claude: join(HOME, '.claude', 'skills', 'ui-prototype'),
}
const readArg = (argv, flag) => {
  const i = argv.indexOf(flag)
  return i > -1 && argv[i + 1] ? argv[i + 1] : null
}
const resolveTarget = (argv) => {
  const dir = readArg(argv, '--dir')
  if (dir) return { dst: dir, name: `自定义目录(${dir})` }
  const t = readArg(argv, '--target') || 'pi'
  return { dst: TARGETS[t], name: `target=${t}` }
}
const BACKUP_OF = (dst) => join(dirname(dst), '.skill-backups', 'ui-prototype')

const version = () => (readFileSync(join(LOCAL, 'CHANGELOG.md'), 'utf-8').match(/^## (v[\d.]+)/m) || [, '未知版本'])[1]

const walk = (dir, base = '') => {
  const out = []
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.name === 'CHANGELOG.md' || f.name.startsWith('.')) continue
    const rel = base ? base + '/' + f.name : f.name
    if (f.isDirectory()) out.push(...walk(join(dir, f.name), rel))
    else out.push(rel)
  }
  return out
}
const md5 = (p) => createHash('md5').update(readFileSync(p)).digest('hex').slice(0, 8)
// skill 文本指纹：除 CHANGELOG.md 外全部文件排序拼接（路径 + 换行归一化后的内容）的 sha256 前 12 位；
// 用来锁「改了流程文本没升版/没写快照」：指纹变了但最新快照记录的还是旧指纹 → check 失败
const skillFingerprint = () => {
  const h = createHash('sha256')
  for (const f of walk(LOCAL).sort()) h.update(f + '\0' + readFileSync(join(LOCAL, f), 'utf-8').replace(/\r\n/g, '\n') + '\0')
  return h.digest('hex').slice(0, 12)
}

const copyDir = (src, dest) => { // 不用 cpSync：实测在本环境（中文路径）静默崩溃，逐文件复制稳定
  mkdirSync(dest, { recursive: true })
  for (const f of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, f.name), d = join(dest, f.name)
    if (f.isDirectory()) copyDir(s, d)
    else copyFileSync(s, d)
  }
}

// ---------- 命令行解析 ----------
const argvFull = process.argv.slice(2)
const cmd = argvFull[0]
const argv = argvFull.slice(1)

// ---------- check ----------
if (cmd === 'check') {
  const bad = []
  const sk = readFileSync(join(LOCAL, 'SKILL.md'), 'utf-8')
  if (!/^---\nname: ui-prototype\n/.test(sk)) bad.push('SKILL.md frontmatter 缺 name: ui-prototype')
  if (!/^description: .+/m.test(sk)) bad.push('SKILL.md frontmatter 缺 description')
  for (const f of ['references/workflow.md', 'references/readiness.md', 'references/orchestration.md', 'references/linear-tokens.md', 'references/page-templates.md', 'references/list-ux-rules.md', 'references/acceptance.md', 'references/accept-snippets.md', 'references/wireframe.md', 'references/spec-acceptance.md', 'assets/tokens-mother.js', 'scripts/check-style.mjs', 'scripts/check-specs.mjs', 'templates/wireframe-list.html', 'templates/batch-plan-template.md', 'templates/lofi-report-template.md', 'templates/entity-checklist-template.md']) {
    if (!existsSync(join(LOCAL, f))) bad.push(`缺文件 ${f}`)
  }
  for (const f of walk(LOCAL)) {
    const src = readFileSync(join(LOCAL, f), 'utf-8')
    if (src.includes('主页详情页\\') && !/provenance|存档|收编/.test(src)) bad.push(`${f} 含未标注的外部路径依赖`)
  }
  try { execSync(`node --check "${join(LOCAL, 'scripts/check-style.mjs')}"`, { stdio: 'pipe' }) } catch { bad.push('scripts/check-style.mjs 语法错误') }
  try { execSync(`node --check "${join(LOCAL, 'scripts/check-specs.mjs')}"`, { stdio: 'pipe' }) } catch { bad.push('scripts/check-specs.mjs 语法错误') }
  // npm 包版本与 skill 版本一致性（发版纪律：两处同步改）
  try {
    const pkgV = JSON.parse(readFileSync(join(PKG_ROOT, 'package.json'), 'utf-8')).version
    const skV = version().replace(/^v/, '')
    if (pkgV !== skV) bad.push(`package.json version(${pkgV}) 与 CHANGELOG 版本(${skV}) 不一致——发版前同步两处`)
  } catch { bad.push('package.json 读取失败或缺失') }
  // 仓库内镜像一致性（.agents/.claude 是 skills add 的安装产物，必须与唯一编辑点 skills/ 内容一致；防改错目录漂移）
  const norm = (s) => s.replace(/\r\n/g, '\n')
  for (const m of ['.agents', '.claude']) {
    const mDir = join(PKG_ROOT, m, 'skills', 'ui-prototype')
    if (!existsSync(mDir)) continue
    const srcFiles = walk(LOCAL), dstFiles = walk(mDir)
    for (const f of srcFiles) if (!dstFiles.includes(f)) bad.push(`镜像 ${m} 缺文件 ${f}（唯一编辑点是 skills/，改完需镜像）`)
    for (const f of dstFiles) if (!srcFiles.includes(f)) bad.push(`镜像 ${m} 多出文件 ${f}`)
    for (const f of srcFiles) {
      const d = join(mDir, f)
      if (existsSync(d) && norm(readFileSync(join(LOCAL, f), 'utf-8')) !== norm(readFileSync(d, 'utf-8'))) bad.push(`镜像 ${m} 内容漂移 ${f}（唯一编辑点是 skills/，改完跑 node bin/cli.mjs mirror 同步）`)
    }
  }
  // 流程图留存断言（docs/flow：每版必备快照，起点 = 索引表最小版本，之前的不回填）
  const flowIndex = join(PKG_ROOT, 'docs', 'flow', 'README.md')
  const flowDir = join(PKG_ROOT, 'docs', 'flow')
  if (!existsSync(flowIndex)) bad.push('缺 docs/flow/README.md（流程图版本索引）')
  else {
    const idxSrc = readFileSync(flowIndex, 'utf-8')
    const idxVersions = [...idxSrc.matchAll(/^\|\s*\[?(v[\d.]+)/gm)].map(m => m[1].replace(/^v/, ''))
    if (!idxVersions.length) bad.push('docs/flow/README.md 索引表里没有版本行')
    else {
      const topV = version().replace(/^v/, '')
      const chV = [...readFileSync(join(LOCAL, 'CHANGELOG.md'), 'utf-8').matchAll(/^## (v[\d.]+)/gm)].map(m => m[1].replace(/^v/, ''))
      const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0 }
      for (const v of idxVersions) if (!chV.includes(v)) bad.push(`docs/flow 索引含 CHANGELOG 不存在的版本 v${v}`)
      const base = idxVersions.slice().sort(cmp)[0]
      for (const v of chV) if (cmp(v, base) >= 0 && !idxVersions.includes(v)) bad.push(`CHANGELOG 版本 v${v} 缺流程图快照（docs/flow/README.md 索引加一行 + 建 docs/flow/flow-v${v}.md）`)
      for (const v of idxVersions) if (!existsSync(join(flowDir, `flow-v${v}.md`))) bad.push(`缺流程图快照文件 docs/flow/flow-v${v}.md`)
      if (idxVersions[0] !== topV) bad.push(`docs/flow 索引第一行是 v${idxVersions[0]}，不是最新版本 v${topV}`)
      const rd = readFileSync(join(PKG_ROOT, 'README.md'), 'utf-8')
      if (!rd.includes(`当前流程图快照：v${topV}`)) bad.push(`README.md 流程图版本标注不是「当前流程图快照：v${topV}」（与 CHANGELOG 顶部同步改）`)
      // HTML 增强版必须同步到最新版本（里面的标题/胶囊是手写的，容易漏）
      const htmlPath = join(flowDir, 'flow-current.html')
      if (!existsSync(htmlPath)) bad.push('缺 docs/flow/flow-current.html（HTML 增强版流程图）')
      else if (!readFileSync(htmlPath, 'utf-8').includes(`当前快照 v${topV}`)) bad.push(`docs/flow/flow-current.html 未更新到「当前快照 v${topV}」（HTML 版标题/胶囊与 CHANGELOG 顶部同步改）`)
      // 文本指纹锁：最新版本快照的元信息表必须记录当前 skill 文本指纹
      const fp = skillFingerprint()
      const topFlow = join(flowDir, `flow-v${topV}.md`)
      if (existsSync(topFlow)) {
        const m = readFileSync(topFlow, 'utf-8').match(/skill\s*文本指纹[^|]*\|\s*([0-9a-f]{12})\s*\|/)
        if (!m) bad.push(`最新快照 docs/flow/flow-v${topV}.md 元信息表缺「skill 文本指纹」行（当前指纹 ${fp}）`)
        else if (m[1] !== fp) bad.push(`skill 文本已变更（当前指纹 ${fp}），但最新版本 v${topV} 快照记的是 ${m[1]}：改了 skill 没升版或没写新快照 → 升版 → 新建 flow-v<新版本>.md（元信息表填当前指纹 ${fp}）+ 索引顶部加行 + README/HTML 标注同步 → mirror → check`)
      }
    }
  }
  if (bad.length) { console.log('❌ preflight 失败：'); bad.forEach(b => console.log('  ' + b)); process.exit(1) }
  console.log('✅ preflight 通过（版本 ' + version() + '，' + (walk(LOCAL).length + 1) + ' 个文件）')
}

// ---------- fingerprint（打印当前 skill 文本指纹） ----------
else if (cmd === 'fingerprint') console.log(skillFingerprint())

// ---------- mirror（仓库内 .agents 镜像，发版第一步） ----------
else if (cmd === 'mirror') {
  const agentsSkills = join(PKG_ROOT, '.agents', 'skills')
  if (!existsSync(agentsSkills)) { console.error('❌ 仓库内无 .agents/skills/，无镜像可做（首次用 skills add 安装后会生成）'); process.exit(1) }
  const agentsDir = join(agentsSkills, 'ui-prototype')
  rmSync(agentsDir, { recursive: true, force: true })
  copyDir(LOCAL, agentsDir)
  console.log(`✅ 已镜像 ${version()} → .agents/skills/ui-prototype（${walk(LOCAL).length + 1} 个文件）`)
  console.log('提示：.claude/skills/ui-prototype 是它的 junction，无需单独处理')
}

// ---------- status ----------
else if (cmd === 'status') {
  const t = resolveTarget(argv), GLOBAL = t.dst, BACKUP = BACKUP_OF(GLOBAL)
  const lf = walk(LOCAL), gf = existsSync(GLOBAL) ? walk(GLOBAL) : []
  const onlyLocal = lf.filter(f => !gf.includes(f)), onlyGlobal = gf.filter(f => !lf.includes(f))
  const diff = lf.filter(f => gf.includes(f) && md5(join(LOCAL, f)) !== md5(join(GLOBAL, f)))
  console.log(`安装源版本 ${version()}｜目标[${t.name}] ${existsSync(GLOBAL) ? '已安装' : '未安装'}｜备份目录 ${BACKUP}`)
  if (onlyLocal.length) console.log('仅安装源：', onlyLocal.join(', '))
  if (onlyGlobal.length) console.log('仅目标：', onlyGlobal.join(', '))
  if (diff.length) console.log('内容不同：', diff.join(', '))
  if (!onlyLocal.length && !onlyGlobal.length && !diff.length) console.log('✅ 安装源与目标一致')
}

// ---------- install（原 push） ----------
else if (cmd === 'install' || cmd === 'push') {
  const t = resolveTarget(argv), GLOBAL = t.dst, BACKUP = BACKUP_OF(GLOBAL)
  if (!GLOBAL) { console.error('❌ 未知安装目标（支持：' + Object.keys(TARGETS).join('、') + '，或用 --dir 指定目录）'); process.exit(1) }
  if (!existsSync(LOCAL)) { console.error('❌ 安装源不存在：' + LOCAL); process.exit(1) }
  if (existsSync(GLOBAL)) {
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
    mkdirSync(join(BACKUP, stamp), { recursive: true })
    copyDir(GLOBAL, join(BACKUP, stamp))
    console.log(`已备份目标旧版 → ${join(BACKUP, stamp)}`)
  }
  rmSync(GLOBAL, { recursive: true, force: true })  // 镜像语义：整删重建，安装源没有的旧残留一律清掉
  copyDir(LOCAL, GLOBAL)
  rmSync(join(GLOBAL, 'CHANGELOG.md'), { force: true })  // 开发仓元数据不进安装目录（官方约定：安装目录只含 skill 本体）
  console.log(`✅ 已安装 ${version()} → [${t.name}]（${GLOBAL}）`)
  console.log('下一步：agent 新会话实测（说「按这批分片做原型」「做个列表页原型」等触发）；不满意 → rollback')
}

// ---------- rollback ----------
else if (cmd === 'rollback') {
  const t = resolveTarget(argv), GLOBAL = t.dst, BACKUP = BACKUP_OF(GLOBAL)
  if (!existsSync(BACKUP)) { console.error('❌ 无备份可回滚'); process.exit(1) }
  const stamps = readdirSync(BACKUP).filter(d => statSync(join(BACKUP, d)).isDirectory()).sort()
  const last = stamps.at(-1)
  if (!last) { console.error('❌ 无备份可回滚'); process.exit(1) }
  copyDir(join(BACKUP, last), GLOBAL)
  console.log(`✅ 已回滚 [${t.name}] ← 备份 ${last}`)
}

// ---------- help ----------
else if (cmd === 'help' || cmd === '--help' || cmd === '-h' || cmd === undefined) {
  console.log(`ui-prototype skill CLI（命令名 uip）

用法：
  uip mirror                      镜像 skills/ → 仓库内 .agents/skills/ui-prototype（发版第一步）
  uip check                       推送前静态自检（文件齐全/无外部依赖/版本一致/镜像一致/流程图快照齐全/文本指纹锁）
  uip fingerprint                 打印当前 skill 文本指纹（写新快照元信息表要填这个值）
  uip status  [--target pi|claude] [--dir <目录>]   对比安装源 vs 目标
  uip install [--target pi|claude] [--dir <目录>]   备份目标旧版 → 镜像安装（默认 pi）
  uip rollback [--target pi|claude] [--dir <目录>]  回滚目标到最近一次备份

npx 用法（发布后）：npx ui-prototype-my install
本地开发：node bin/cli.mjs <命令>；安装源 = 本仓 skills/ui-prototype/（唯一编辑点）`)
}

else console.log(`未知命令：${cmd}（运行 uip help 查看用法）`)
