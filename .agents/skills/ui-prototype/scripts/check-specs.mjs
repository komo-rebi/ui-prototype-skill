#!/usr/bin/env node
/**
 * specs 完整性机械检查（spec-breakdown.md §8）
 * 用法：node check-specs.mjs <specs目录>   （默认 ./specs）
 * 校验：文件命名 REQ-NN_name.md、三节齐全、强制级别标注、规则来源标注；
 *       统计 TC 数与检查点数。缺节文件列出路径，退出码 1。
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const dir = process.argv[2] || 'specs';
if (!existsSync(dir)) {
  console.error(`[FAIL] 目录不存在: ${dir}`);
  process.exit(1);
}

const files = readdirSync(dir).filter(f => f.endsWith('.md'));
const nameOk = /^REQ-\d{2}_[\w-]+\.md$/;
const sections = [
  ['基础信息', '## 1. 基础信息'],
  ['交互规格', '## 2. 交互流程'],
  ['验收用例', '## 3. 验收测试用例'],
];

let bad = [], totalTC = 0, totalChk = 0, noLevel = [], noSource = [];
const rows = [];
for (const f of files.sort()) {
  const text = readFileSync(join(dir, f), 'utf8');
  const missing = sections.filter(([, head]) => !text.includes(head)).map(([label]) => label);
  if (!nameOk.test(f)) bad.push(`${f}（命名不符合 REQ-NN_name.md）`);
  if (missing.length) bad.push(`${f}（缺节: ${missing.join('、')}）`);
  const level = /强制级别.{0,8}(MUST|SHOULD)/.test(text);
  if (!level) noLevel.push(f);
  const source = /规则来源|规范条款|§\d/.test(text);
  if (!source) noSource.push(f);
  const tc = (text.match(/^### TC-/gm) || []).length;
  const chk = (text.match(/^\s*\*\s*\[ \]/gm) || []).length;
  totalTC += tc; totalChk += chk;
  rows.push(`${f.padEnd(34)} TC:${String(tc).padStart(2)}  检查点:${String(chk).padStart(3)}`);
}

console.log(rows.join('\n'));
console.log('-'.repeat(56));
console.log(`文件: ${files.length} | TC 用例: ${totalTC} | 检查点: ${totalChk}`);

if (bad.length) {
  console.log('\n[FAIL] 结构问题:');
  bad.forEach(b => console.log('  - ' + b));
}
if (noLevel.length) console.log(`[WARN] 缺强制级别标注: ${noLevel.join(', ')}`);
if (noSource.length) console.log(`[WARN] 缺规则来源标注: ${noSource.join(', ')}`);
if (!bad.length) console.log('[OK] 三节齐全、命名合规');
process.exit(bad.length ? 1 : 0);
