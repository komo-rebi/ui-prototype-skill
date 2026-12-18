# 验收断言片段（devtools evaluate 直接粘贴执行）

> 用法：devtools MCP 连上页面后，`evaluate_script` 执行下列脚本。返回值即断言结果。

## 1. 横向溢出断言（新页面必做）

```js
// 单页：返回溢出像素数，必须 === 0
() => { const d = document.documentElement; return d.scrollWidth - d.clientWidth }
```

```js
// 全部页面轮测（hash 路由生效时）：每页必须 === 0
async () => {
  const results = {}
  for (const p of ['tasks', 'task', 'list', 'detail']) {
    window.location.hash = `#linear/${p}`
    await new Promise(r => setTimeout(r, 600))
    const doc = document.documentElement
    results[p] = doc.scrollWidth - doc.clientWidth
  }
  return results
}
```

## 2. 溢出元凶扫描（溢出 >0 时用）

```js
// 找出所有超出视口右缘 / 自身滚动宽超宽的元素，直读元凶
() => {
  const doc = document.documentElement
  const wide = []
  const walk = (el, depth) => {
    if (depth > 14 || wide.length > 15) return
    const r = el.getBoundingClientRect()
    if (r.right > doc.clientWidth + 2 || el.scrollWidth > el.clientWidth + 4) {
      wide.push({ tag: el.tagName, cls: String(el.className).slice(0, 36), right: Math.round(r.right), sw: el.scrollWidth, cw: el.clientWidth })
    }
    ;[...el.children].forEach(c => walk(c, depth + 1))
  }
  walk(document.body, 0)
  return { innerWidth: innerWidth, docScrollW: doc.scrollWidth, clientW: doc.clientWidth, wide }
}
```

## 3. console 错误汇总（reload 后执行）

```js
// 页面加载后应有 0 个未捕获错误；配合 devtools list_console_messages 使用
() => ({ errors: window.__errors || 0, title: document.title, hash: location.hash })
```

## 4. 风格档生效断言（切档后验证四层差异真的生效）

```js
// body 背景应等于当前档 pageBg（skinline 跟随）
() => {
  const bodyBg = getComputedStyle(document.body).background.slice(0, 60)
  const root = document.querySelector('#root > div, body > div')
  return { bodyBg, rootBg: root && getComputedStyle(root).background.slice(0, 60), font: getComputedStyle(document.body).fontFamily.slice(0, 40) }
}
```

## 5. 表格内滚断言（列表页小屏）

```js
// 表格应容器内横滚（scrollWidth > clientWidth）而非撑爆页面
() => {
  const t = document.querySelector('.ant-table-content table')
  const d = document.documentElement
  return { pageOverflow: d.scrollWidth - d.clientWidth, tableScrollW: t && t.scrollWidth, tableW: t && Math.round(t.getBoundingClientRect().width) }
}
```

## 6. 动态数据相对断言（不写死行数）

```js
// 两测法：先取全集行数（清筛选态），再筛选后取残集；断关系不断绝对数
async () => {
  const sel = 'tbody tr.ant-table-row'
  const total = document.querySelectorAll(sel).length
  // 触发筛选（点击筛选控件/输入关键字，按页面实际操作改）后等渲染
  // filterTrigger()
  await new Promise(r => setTimeout(r, 600))
  const filtered = [...document.querySelectorAll(sel)].filter(r => r.offsetParent).length
  // 相对断言：过滤后行数 < 全集，且不为 0（除非预期空态）
  return { total, filtered, pass: filtered > 0 && filtered < total }
}
```

> 断言写关系（交集 ≤ 全集、筛选后 < 筛选前、chip 存在与否），禁写死「=7 行」类绝对数；确需写死先跑探针实测，并在断言旁注明实测时间。

## 7. 下载类交互断言（expect_download，验真实文件落地）

> 用法：Python Playwright 直连/接管页面后执行。验证「点击后真的有文件产出」，防 `msg.success('已下载…')` 类假实现存活到用户手里。

```python
# Python Playwright：点击触发下载，断言真实文件落地（文件名 + 非空 + 可打开）
with pg.expect_download() as dl_info:
    page.click('text=下载导入模板')          # 触发下载的可点元素
d = dl_info.value
fname = d.suggested_filename                 # ① 文件名符合预期（含扩展名）
path = d.path()                              # ② 文件真实落地
assert path and os.path.getsize(path) > 0    # ③ 非空
# ④ 内容可用：xlsx/csv 用 openpyxl/pandas 打开试读首行，失败 = 缺陷
```

```js
// JS 变体（CDP / puppeteer-core 连共享 Chrome）：先开下载行为拦截再点击
// 事件没触发 = 无文件产出 = 假实现（不管 toast 说了什么）
await client.send('Browser.setDownloadBehavior', {
  behavior: 'allow', downloadPath: dlDir, eventsEnabled: true
})
const done = new Promise(res => client.on('Browser.downloadProgress', e =>
  (e.state === 'completed' || e.state === 'canceled') && res(e.state)))
await page.click('下载按钮选择器')
const state = await Promise.race([done, new Promise(r => setTimeout(() => r('timeout'), 10000))])
// 断言：state === 'completed' 且 dlDir 下出现非空文件（fs.readdirSync + getsize）
```

> 判定红线：点击后只有 toast 文案、无 download 事件/无文件落地 = **假实现 = 缺陷，不是完成**；文件落地了但打不开/空文件 = 缺陷。截图验不了这一类，不许以截图代替点击。

## 注意

- 同 document hash 导航**不触发 reload**——改代码后必须显式 `navigate_page reload` 再断言
- 逐页轮测依赖 App 的 hashchange 监听；若新工程没实现该监听，逐页 `navigate_page url + reload` 代替
- 截图复核（scrapling fullPage）是 DOM 断言之外的必做步骤——肉眼复核布局观感
