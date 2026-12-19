import test from 'node:test'
import assert from 'node:assert/strict'
import { highlight } from './highlight.mjs'

const samples = {
  c: '#define TWICE(x) \\\n  ((x) + (x)) /* 说明 */\n',
  'c++': 'template&lt;class T&gt; T twice(T x) { return x * 2; }',
  rust: 'fn main() { println!("你好"); }',
  python: 'def hello():\n\treturn """a\n\nb"""\n\n',
  bash: 'echo "$HOME" # hi',
  powershell: 'Write-Host "Hello" -ForegroundColor Green',
  glsl: 'uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }',
  hlsl: 'float4 main() : SV_Target { return float4(1,0,0,1); }',
  cuda: '__global__ void add(int *x) { x[0] += 1; }',
  html: '&lt;div class="a"&gt;Hello&lt;/div&gt;',
  css: '.note { color: red; }',
  yml: 'title: "测试"\nenabled: true',
  js: 'const message = "🎮"; // hello'
}
for (const [lang, source] of Object.entries(samples)) {
  test(lang, async () => {
    const { html, count } = await highlight('<pre><code class="language-' + lang + '">' + source + '</code></pre>', assert.fail)
    assert.equal(count, 1)
    assert.match(html, /class="tok-/)
    if (lang === 'c') assert.match(html, /tok-macro">TWICE/)
    if (lang === 'python') assert.match(html, /tok-string">b/)
    assert.equal((await highlight(html)).count, 0)
  })
}

test('Rouge line numbers never become source', async () => {
  const input = '<div class="language-c highlighter-rouge"><pre><code><table><tbody><tr>' +
    '<td class="rouge-gutter"><pre>101</pre></td><td class="rouge-code"><pre><span>int</span> x;\n</pre></td>' +
    '</tr></tbody></table></code></pre></div>'
  const { html, count } = await highlight('<!--a-->' + input + input + '<!--b-->')
  assert.equal(count, 2)
  assert.doesNotMatch(html, /101|rouge-gutter/)
  assert.match(html, /^<!--a-->.*tok-type">int.*<!--b-->$/s)
})

test('unknown and unlabelled code stay escaped, diagrams and inline code stay intact', async () => {
  const other = '<p><code>x</code></p><div class="language-mermaid highlighter-rouge"><pre>graph</pre></div>'
  const warnings = []
  const { html, count } = await highlight(other + '<pre><code class="language-future">&lt;script&gt;&amp;</code></pre><pre><code>\n\n  </code></pre>', msg => warnings.push(msg))
  assert.equal(count, 2)
  assert.ok(html.startsWith(other))
  assert.match(html, /&lt;script&gt;&amp;/)
  assert.equal(warnings.length, 1)
  await assert.rejects(highlight('<div class="highlighter-rouge"><pre></pre></div>'))
})
