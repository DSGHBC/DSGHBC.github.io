import { parse } from 'parse5'
import { bundledLanguagesInfo, createHighlighter } from 'shiki'

// Map TextMate scopes to CSS classes so both site palettes share one token stream.
const scopes = {
  base: 'variable,source',
  muted: 'comment',
  keyword: 'keyword,storage.modifier,storage.type.function,entity.name.tag',
  type: 'storage.type,support.type,support.class,entity.name.type,entity.other.attribute-name,support.type.property-name',
  function: 'entity.name.function,support.function,variable.function',
  string: 'string,constant.character,markup.inserted',
  number: 'constant.numeric,constant.language',
  macro: 'constant.other,entity.name.function.preprocessor,entity.name.function.macro,variable.other.constant,variable.language',
  operator: 'keyword.operator,markup.deleted',
  punct: 'punctuation'
}
const classes = new Map()
const tokenColors = Object.entries(scopes).map(([name, scope], i) => {
  const foreground = '#' + i.toString(16).padStart(6, '0')
  classes.set(foreground, name)
  return { scope: scope.split(','), settings: { foreground } }
})
const engine = await createHighlighter({
  themes: [{ name: 'dsgh', type: 'dark', colors: { 'editor.foreground': '#000000' }, tokenColors }],
  langs: []
})
const languages = new Map()
for (const info of bundledLanguagesInfo) {
  for (const key of [info.id, ...(info.aliases || [])]) languages.set(key.toLowerCase(), info)
}
const plain = new Set(['', 'plain', 'plaintext', 'text', 'txt'])
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const classList = node => node.attrs?.find(a => a.name === 'class')?.value.split(/\s+/) || []
const language = node => classList(node).find(c => c.startsWith('language-'))?.slice(9).toLowerCase()
export const textOf = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(textOf).join('')

function find(node, predicate) {
  if (predicate(node)) return node
  for (const child of node.childNodes || []) {
    const match = find(child, predicate)
    if (match) return match
  }
}

async function listing(source, tag, warn) {
  const info = languages.get(tag === 'cuda' ? 'cpp' : tag)
  if (!info && !plain.has(tag)) warn('未知代码语言 ' + tag + '，已保留为纯文本')
  let lines
  if (info) {
    await engine.loadLanguage(info.id)
    const tokens = engine.codeToTokens(source, { lang: info.id, theme: 'dsgh' }).tokens
    lines = tokens.map(line => line.map(token => {
      const name = classes.get(token.color?.toLowerCase())
      const value = escape(token.content)
      return name && name !== 'base' && value.trim() ? '<span class="tok-' + name + '">' + value + '</span>' : value
    }).join(''))
  } else {
    lines = source.split('\n').map(escape)
  }
  const end = source.endsWith('\n')
  if (end) lines.pop()
  const rows = lines.map(line => '<span class="source-line"><span class="source-text">' + line + '</span></span>').join('\n')
  const label = tag === 'cuda' ? 'CUDA (C++)' : tag === 'bash' ? 'Bash' : info?.name || '纯文本'
  const html = '<figure class="listing"><figcaption><b>' + escape(label) + '</b><span class="total">' +
    lines.length + ' 行</span></figcaption><pre tabindex="0"><code>' + rows + (end ? '\n' : '') + '</code></pre></figure>'
  if (textOf(find(parse(html), n => n.tagName === 'code')) !== source) {
    throw new Error('高亮前后代码不一致，停止构建 ' + tag)
  }
  return html
}

export async function highlight(html, warn = console.warn) {
  const replacements = []
  async function visit(node) {
    const rouge = node.tagName === 'div' && classList(node).includes('highlighter-rouge')
    if (classList(node).includes('listing')) return
    if (rouge || node.tagName === 'pre') {
      const cell = find(node, n => classList(n).includes('rouge-code'))
      const code = find(node, n => n.tagName === 'code')
      const raw = cell ? find(cell, n => n.tagName === 'pre') : code
      const tag = language(node) || (code && language(code)) || ''
      if (tag === 'mermaid' || (!rouge && !code)) return
      if (!raw || (!cell && find(node, n => n.tagName === 'table'))) throw new Error('无法提取代码块')
      const { startOffset, endOffset } = node.sourceCodeLocation
      replacements.push({ startOffset, endOffset, value: await listing(textOf(raw), tag, warn) })
      return
    }
    for (const child of node.childNodes || []) await visit(child)
  }
  await visit(parse(html, { sourceCodeLocationInfo: true }))
  // Preserve unrelated markup, including math, inline code and embedded scripts.
  for (const { startOffset, endOffset, value } of replacements.reverse()) {
    html = html.slice(0, startOffset) + value + html.slice(endOffset)
  }
  return { html, count: replacements.length }
}
