(() => {
  const compact=matchMedia('(max-width: 760px)')
  const symbols = {
    copy:'M9 8h11v13H9z M15 5V3H4v13h2',
    wrap:'M3 5h18M3 11h14a4 4 0 0 1 0 8h-6m3-3-3 3 3 3M3 18h4',
    check:'m4 12 5 5L20 6'
  }
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[key]}"/></svg>`
  async function copyText(source){
    try { await navigator.clipboard.writeText(source); return true }
    catch {
      const previous=document.activeElement
      const field=document.createElement('textarea')
      field.value=source
      field.style.cssText='position:fixed;left:-9999px;top:0'
      document.body.append(field)
      field.select()
      try { return document.execCommand('copy') }
      catch { return false }
      finally { field.remove(); previous.focus({preventScroll:true}) }
    }
  }

  document.querySelectorAll("figure.listing").forEach(box=>{
    const code=box.querySelector("code")
    const source=code.textContent
    box.querySelector("figcaption").insertAdjacentHTML("beforeend",`
      <button type="button" class="soft-wrap" title="自动换行" aria-label="自动换行">${icon('wrap')}<span>换行</span></button>
      <button type="button" class="copy-source" aria-live="polite">${icon('copy')}复制</button>
    `)
    const wrap=box.querySelector('.soft-wrap')
    const copy=box.querySelector('.copy-source')
    const numbers=[]
    let anchor=-1
    function select(from,to){
      numbers.forEach((b,i)=>{
        const active=i>=Math.min(from,to)&&i<=Math.max(from,to)
        b.parentElement.classList.toggle('marked',active)
        b.setAttribute('aria-pressed',String(active))
      })
    }
    code.querySelectorAll(".source-line").forEach((row,i)=>{
      const gutter=document.createElement('button')
      gutter.type='button'
      gutter.className='gutter'
      gutter.dataset.number=i+1
      gutter.tabIndex=i===0?0:-1
      gutter.title='突出显示这一行，按住 Shift 连选'
      gutter.setAttribute('aria-label',`第 ${i+1} 行`)
      gutter.setAttribute('aria-pressed','false')
      gutter.onclick=e=>{
        if(!e.shiftKey||anchor<0)anchor=anchor===i?-1:i
        select(anchor,anchor<0?-1:i)
      }
      gutter.onkeydown=e=>{
        if(e.key==='Escape'){anchor=-1;select(-1,-1);return}
        if(!['ArrowUp','ArrowDown'].includes(e.key))return
        e.preventDefault()
        const j=i+(e.key==='ArrowDown'?1:-1)
        if(!numbers[j])return
        if(e.shiftKey){if(anchor<0)anchor=i;select(anchor,j)}
        numbers[j].focus()
      }
      gutter.onfocus=()=>{for(const n of numbers)n.tabIndex=n===gutter?0:-1}
      numbers.push(gutter)
      row.prepend(gutter)
    })
    function setWrap(on){
      box.classList.toggle('wrap',on)
      wrap.setAttribute('aria-pressed',String(on))
    }
    const autoWrap=()=>setWrap(compact.matches)
    autoWrap()
    compact.addEventListener('change',autoWrap)
    wrap.onclick=()=>{
      compact.removeEventListener('change',autoWrap)
      setWrap(!box.classList.contains('wrap'))
    }
    let timer
    copy.onclick=async()=>{
      const ok=await copyText(source)
      copy.innerHTML=ok?icon('check')+'已复制':'请手动复制'
      if(!ok)window.getSelection().selectAllChildren(code)
      clearTimeout(timer)
      timer=setTimeout(()=>{copy.innerHTML=icon('copy')+'复制'},1800)
    }
  })
})()
