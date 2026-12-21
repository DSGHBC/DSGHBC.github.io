(() => {
const article = document.querySelector('article, .page-container--page')
if (!article) return
for (const heading of article.querySelectorAll('h1,h2,h3')) {
  const first = heading.firstChild
  if (first?.nodeType !== Node.TEXT_NODE) continue
  const number = first.data.match(/^\d{1,2}(?= )/)
  if (!number) continue
  first.deleteData(0, number[0].length + 1)
  heading.insertAdjacentHTML('afterbegin','<span class="num">'+number[0]+'<img src="/assets/ink/circle.svg" alt=""></span>')
}
for (const link of article.querySelectorAll('a[href^="http"]')) {
  if (!link.closest('pre,code,.katex,.mermaid,footer') && link.origin !== location.origin && !link.querySelector('img,svg') && link.textContent.trim()) {
    link.insertAdjacentHTML('beforeend','<img class="sketch" src="/assets/ink/external.svg" alt="">')
  }
}
})()
