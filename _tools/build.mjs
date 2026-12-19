import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { highlight } from './highlight.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, '_build/site')
await rm(output, { recursive: true, force: true })
await cp(join(root, '_site'), output, { recursive: true })
let total = 0
for (const path of await readdir(output, { recursive: true })) {
  if (!path.endsWith('.html')) continue
  const file = join(output, path)
  const result = await highlight(await readFile(file, 'utf8'), msg => console.warn(path, msg))
  if (!result.count) continue
  const assets = '<link rel="stylesheet" href="/assets/css/code.css">\n<script defer src="/assets/js/code.js"></script>\n'
  if (!result.html.includes('</head>')) throw new Error('Missing head in ' + path)
  await writeFile(file, result.html.replace('</head>', assets + '</head>'))
  total += result.count
  console.log(path, result.count)
}
if (!total) throw new Error('未找到任何代码块，请检查 Jekyll 输出')
console.log('Shiki blocks:', total)
