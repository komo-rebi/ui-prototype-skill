#!/usr/bin/env node
// UI 原型风格合规静态检查（check-style.mjs）
// 用法：node scripts/check-style.mjs  → 违规退出码 1，全过 0
// 原则：页面代码不允许裸样式值——颜色/阴影必须走 tokens.js 引用（UI./SEMANTIC./SKINS./TOKENS./PRIMARY./GRADS./makeStatus），
//       z-index 必须走 LAYER，时长必须走 DURATION。凡「能写成代码的约束就不写成文档」。
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'src')
const SKIP = new Set(['tokens.js']) // token 唯一出口：定义处豁免
const files = []
const walk = (dir) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) walk(join(dir, f.name))
    else if (/\.(jsx?|tsx?)$/.test(f.name) && !SKIP.has(f.name)) files.push(join(dir, f.name))
  }
}
walk(srcDir)

const rel = (p) => p.slice(root.length + 1)
const violations = []
const warns = []
let checks = 0

for (const file of files) {
  const lines = readFileSync(file, 'utf-8').split('\n')
  const name = rel(file)
  lines.forEach((line, i) => {
    const n = i + 1
    // R1 裸颜色：hex / rgb() / rgba() 字符串字面量（tokens.js 已豁免）
    checks++
    const mColor = line.match(/(['"`])((?:#[0-9a-fA-F]{3,8})|(?:rgba?\([^)]+\)))\1/)
    if (mColor && !/\/\/\s*token-ok/.test(line)) {
      violations.push(`R1 裸颜色 ${name}:${n} → ${line.trim().slice(0, 90)}`)
    }
    // R2 裸 z-index：必须 LAYER.xxx
    checks++
    if (/zIndex:\s*['"`]?\d/.test(line)) {
      violations.push(`R2 裸 z-index ${name}:${n} → 用 LAYER.*（tokens.js）`)
    }
    // R3 裸动效时长：transition 时长必须 DURATION.*
    checks++
    if (/transition[^\n]*\d+\.?\d*m?s/.test(line) && !/DURATION|EASING|token-ok/.test(line)) {
      violations.push(`R3 裸动效时长 ${name}:${n} → 用 DURATION/EASING（tokens.js）`)
    }
    // W1 nowrap 弹性子项：whiteSpace:'nowrap' 且同行/邻行无 minWidth 与 flexShrink → 高危溢出模式
    if (/whiteSpace:\s*'nowrap'/.test(line)) {
      const ctx = lines.slice(i, i + 4).join('\n')
      checks++
      if (!/minWidth|flexShrink/.test(ctx)) {
        warns.push(`W1 nowrap 缺 minWidth/flexShrink ${name}:${n} → ${line.trim().slice(0, 90)}`)
      }
    }
  })
  // R4 表格必须带 scroll.x（列宽总和>容器即撑爆页面）
  const src = readFileSync(file, 'utf-8')
  if (/<Table\b/.test(src) && !/scroll=\{\{/.test(src)) {
    checks++
    violations.push(`R4 <Table> 缺 scroll={{ x }} ${name} → 小屏会撑出页面横向滚动`)
  }
}

console.log(`扫描 ${files.length} 个文件，${checks} 项检查`)
for (const w of warns) console.log(`⚠ ${w}`)
if (violations.length) {
  console.log(`\n❌ ${violations.length} 处违规：`)
  for (const v of violations) console.log(`  ${v}`)
  console.log(`\n修复方式：颜色/阴影改引 tokens（UI./SEMANTIC./GRADS.），z-index 用 LAYER.*，确属 token 边缘情况可行尾加 // token-ok 豁免`)
  process.exit(1)
}
console.log('✅ 风格合规：全部通过')
