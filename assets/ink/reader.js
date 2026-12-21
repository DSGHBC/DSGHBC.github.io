(() => {
const query = selector => document.querySelector(selector)
const article = query('article')
const toc = query('#toc')
const chapters = query('#chapters')
const compact = matchMedia('(max-width:1240px)')
const headings = [...article.querySelectorAll('h1,h2,h3')]
const icon = name => '<img class="tool-icon" src="/assets/ink/'+name+'.svg" width="18" height="18" alt="">'

chapters.hidden = !headings.length
chapters.open = !compact.matches
compact.addEventListener('change', () => { chapters.open = !compact.matches })

const marker = document.createElement('span')
marker.className = 'marker'
toc.append(marker)

async function copySection(link) {
  try {
    await navigator.clipboard.writeText(link.href)
  } catch {
    const field = document.createElement('textarea')
    field.value = link.href
    field.style.cssText = 'position:fixed;left:-9999px;top:0'
    document.body.append(field)
    field.select()
    let copied = false
    try { copied = document.execCommand('copy') } finally {
      field.remove()
      link.focus({preventScroll:true})
    }
    if (!copied) return false
  }
  return true
}
const entries = headings.map((h,i) => {
  if (!h.id) h.id = 'part-'+i
  const title = h.textContent.trim()
  const item = document.createElement('a')
  item.href = '#'+encodeURIComponent(h.id)
  item.textContent = title
  item.className = h.localName
  item.onclick = () => {
    for (let node=h.parentElement;node!==article;node=node.parentElement) {
      if (node.tagName==='DETAILS') node.open = true
    }
    if (compact.matches) chapters.open = false
  }
  toc.append(item)
  const link = document.createElement('a')
  link.href = item.href
  link.className = 'permalink'
  link.title = '复制本节链接'
  link.setAttribute('aria-label', '复制本节链接，'+title)
  link.innerHTML = icon('link')+'<span role="status"></span>'
  let timer
  link.onclick = async e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const copied = await copySection(link).catch(()=>false)
    if (!copied) location.hash = link.hash
    link.querySelector('span').textContent = copied ? '已复制' : '请复制地址栏链接'
    if (copied) link.querySelector('img').src = '/assets/ink/check.svg'
    link.classList.add('feedback')
    clearTimeout(timer)
    timer = setTimeout(()=>{
      link.classList.remove('feedback')
      link.querySelector('span').textContent = ''
      link.querySelector('img').src = '/assets/ink/link.svg'
    },1600)
  }
  h.append(link)
  return item
})

const progressBar = query('progress')
let active = -1
function track() {
  const end = article.getBoundingClientRect().bottom
  progressBar.value = scrollY / Math.max(1, scrollY+end-innerHeight)
  if (!chapters.open || !entries.length) return
  const visible = h => h.getClientRects().length > 0
  const index = scrollY+innerHeight >= document.documentElement.scrollHeight-1 && scrollY>0
    ? headings.findLastIndex(visible)
    : Math.max(0,headings.findLastIndex(h=>visible(h) && h.getBoundingClientRect().top<120))
  const item = entries[index]
  if (!item) return
  if (active!==index) {
    entries[active]?.removeAttribute('aria-current')
    item.setAttribute('aria-current','location')
    active = index
  }
  const y = item.offsetTop
  marker.style.transform = 'translateY('+y+'px)'
  marker.style.height = item.offsetHeight+'px'
  if (!compact.matches && !toc.matches(':hover,:focus-within') &&
      (y<toc.scrollTop || y+item.offsetHeight>toc.scrollTop+toc.clientHeight)) {
    toc.scrollTop = y-toc.clientHeight/2
  }
}
addEventListener('scroll',track,{passive:true})
addEventListener('resize',track)
chapters.addEventListener('toggle',track)
const resize = new ResizeObserver(track)
resize.observe(article)
resize.observe(toc)
track()

const pager = query('.reader #closing')
const tree = pager.querySelector('.back-top')
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  tree.classList.add('waiting')
  const arrival = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .9) return
    tree.classList.remove('waiting')
    arrival.disconnect()
  }, { threshold: .9 })
  arrival.observe(tree)
}

for (const heading of headings) {
  const first = heading.firstChild
  if (first?.nodeType !== Node.TEXT_NODE) continue
  const number = first.data.match(/^\d{1,2}(?= )/)
  if (!number) continue
  first.deleteData(0, number[0].length + 1)
  heading.insertAdjacentHTML('afterbegin','<span class="num">'+number[0]+'<img src="/assets/ink/circle.svg" alt=""></span>')
}
for (const link of article.querySelectorAll('a[href^="http"]')) {
  if (link.origin !== location.origin && !link.querySelector('img,svg') && link.textContent.trim()) {
    link.insertAdjacentHTML('beforeend','<img class="sketch" src="/assets/ink/external.svg" alt="">')
  }
}
})()
