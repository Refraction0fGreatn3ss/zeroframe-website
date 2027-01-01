(() => {
  const $ = (query, base = document) => base.querySelector(query)
  const host = $('#zf-film')
  if (!host) return
  const root = document.documentElement
  const own = document.body.classList.contains('zf-reel')
  const base = own ? '' : '/cinema/beyond/'
  const list = window.zeroFrameCuts.filter(c => c.enabled)
  if (!list.length) { host.hidden = true; return }
  const intro = {
    id: 'opening', name:'ZeroFrame NDR',
    title:['Beyond the alert.', 'ما بعد التنبيه'],
    answer:['What did the network actually see?', 'ما الذي رصدته الشبكة فعلاً؟'],
    alt:['A pulse travels through a glass fibre to a network coupler.', 'تنتقل نبضة ضوئية عبر ليف زجاجي إلى موصّل الشبكة.'],
    body:['When a connection looks suspicious, your team needs to know what the sensor saw, what it missed and what could happen if you intervene.', 'عندما يثير اتصالٌ الشكّ، يحتاج فريقك إلى معرفة ما رصده المستشعر وما فاته وما قد يحدث إذا تدخّلتم.'],
    detail:['ZeroFrame watches a copy of traffic on your premises. Follow one illustrated investigation, from a gap in a recording to a review of a mistaken assumption. The tools here advise. Your team decides.', 'يراقب ZeroFrame نسخة من حركة الشبكة داخل مؤسستك. تتبّع تحقيقاً توضيحياً يبدأ بفجوة في التسجيل وينتهي بمراجعة افتراض خاطئ. تقدّم هذه الأدوات المشورة، والقرار لفريقك.']
  }
  const items = [intro,...list]
  const read = name => { try{return localStorage.getItem(name)}catch{return null} }
  const save = (name,value) => { try{localStorage.setItem(name,value)}catch{} }
  if (own) {
    const params = new URLSearchParams(location.search)
    root.lang = (params.get('lang')||read('zf-film-language'))==='ar'?'ar':'en'
    root.dir = root.lang==='ar'?'rtl':'ltr'
    root.dataset.theme=(params.get('theme')||read('zf-theme'))==='light'?'light':'dark'
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => root.dataset.motion==='off'||(!root.dataset.motion && (read('zf-motion')==='off'||motion.matches))
  const light = () => root.dataset.theme==='light'
  const language = () => +(root.lang==='ar')
  const t = (en,ar) => language()?ar:en
  const heading = own?'h1':'h2'
  const icon = name => '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+({
    play:'<path d="M7 4.8 19 12 7 19.2Z" fill="currentColor"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    moon:'<path d="M21 13a9 9 0 1 1-10-10A8 8 0 0 0 21 13Z"/>',
    previous:'<path d="m15 6-6 6 6 6"/>',
    next:'<path d="m9 6 6 6-6 6"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    shrink:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3"/>'
  })[name]+'</svg>'
  host.classList.add('zf-film')
  host.innerHTML=`<section class="zf-player" aria-labelledby="zf-title">
    <div class="zf-stage">
      <div class="zf-picture"><img alt=""><video muted playsinline preload="none" disablepictureinpicture></video>
        <button class="zf-expand" type="button"></button>
      </div>
      <div class="zf-caption">
        <div class="zf-scene"><bdi></bdi><span></span></div>
        <${heading} id="zf-title"></${heading}>
        <p></p>
      </div>
    </div>
    <div class="zf-bar">
      <button class="zf-previous" type="button"></button>
      <button class="zf-run" type="button"></button>
      <button class="zf-next" type="button"></button>
      <div class="zf-meter"></div>
      <output dir="ltr"></output>
    </div>
    <nav class="zf-track"></nav>
    <details class="zf-detail">
      <summary><span></span><i aria-hidden="true">+</i></summary>
      <div><p></p><p></p></div>
    </details>
  </section>`
  const q = s => $(s,host), run=q('.zf-run'), rail=q('.zf-track'), stage=q('.zf-stage')
  const still=q('.zf-picture img'), vid=q('video'), detail=q('details'), zoom=q('.zf-expand')
  const hashIndex=()=>items.findIndex(c=>c.id===location.hash.slice(1).replace(/^zf-/,''))
  let index=Math.max(0,hashIndex()), expanded=false, onScreen=false, played=false, reset=false, failed=false, pending=0
  vid.muted=true
  let active=false,autonext=false,manual=own||location.hash.startsWith("#zf-")
  const file = cut => base+cut.id+(cut===intro?'':light()?'-light':'-dark')
  const tabs=items.map((cut,i)=>{
    const b=document.createElement('button')
    b.type='button'; b.innerHTML='<img width="256" height="144" loading="lazy" alt=""><span></span><bdi></bdi>'
    b.onclick=()=>{select(i,!reduced(),false); b.focus({preventScroll:true})}
    rail.append(b)
    const tick=document.createElement('button')
    tick.type='button'; tick.innerHTML='<i></i>'
    tick.onclick=()=>select(i,!reduced(),false)
    q('.zf-meter').append(tick)
    return {b,tick}
  })
  const setLabel=(b,v)=>{b.setAttribute('aria-label',v);b.title=v}
  const two=n=>String(Math.max(0,Math.floor(n))).padStart(2,'0')
  function progress(){
    const at=Math.min(6,vid.currentTime||pending||0)
    for(const [i,{tick}] of tabs.entries())tick.firstChild.style.transform='scaleX('+(i<index?1:i===index?at/6:0)+')'
    const fmt=n=>two(n/60)+':'+two(n%60)
    q('output').value=fmt(index*6+at)+' / '+fmt(items.length*6)
  }
  function state(){
    run.innerHTML=icon(active?'pause':'play')
    setLabel(run,active?t('Pause','إيقاف مؤقت'):failed?t('Retry video','أعد المحاولة'):reset?t('Replay from start','إعادة العرض من البداية'):t('Play through all scenes','تشغيل المشاهد بالتتابع'))
    setLabel(zoom,expanded?t('Show text','إظهار النص'):t('View scene without text','عرض المشهد دون نص'))
    zoom.innerHTML=icon(expanded?'shrink':'expand')
    stage.classList.toggle('zf-clean',expanded)
    progress()
  }
  function words(){
    const c=items[index],L=language()
    if(own){
      document.title=intro.title[L]+' · ZeroFrame'
      for(const b of document.querySelectorAll('[data-film-lang]'))b.setAttribute('aria-pressed',String(root.lang===b.dataset.filmLang))
      $('#zf-lamp').innerHTML=icon(light()?'moon':'sun')
      setLabel($('#zf-lamp'),light()?t('Use dark theme','المظهر الداكن'):t('Use light theme','المظهر الفاتح'))
    }
    q('#zf-title').textContent=c.title[L]
    q('.zf-caption p').textContent=c.answer[L]
    const more=document.querySelector('.film-continue a')
    if(more){
      more.hash=c===intro?'':'#zf-'+c.id
      more.textContent=c===intro?t('Explore features','استكشف المزايا'):t('See how '+c.name+' works','كيف تعمل ميزة '+c.name+'؟')
    }
    q('.zf-scene bdi').textContent=c.name
    q('.zf-scene span').textContent=c===intro?t('Case walkthrough','شرح الحالة'):['lab','survival'].includes(c.id)?t('Simulation','محاكاة'):t('Illustration','مثال توضيحي')
    q('summary span').textContent=c===intro?t('About this investigation','عن هذا التحقيق'):t('How it works','كيف تعمل الميزة')
    q('details p').textContent=c.body[L];q('details p+p').textContent=c.detail[L]
    if (failed)q('.zf-caption p').textContent=t('Showing a still. Select play to retry.','تُعرض صورة ثابتة. اضغط على التشغيل لإعادة المحاولة.')
    still.alt=c.alt[L]
    vid.setAttribute('aria-label',c.alt[L])
    for (const [i,{b,tick}] of tabs.entries()){
      const item=items[i], name=i?item.name:t('Opening','المقدمة')
      $('bdi',b).textContent=name
      $('span',b).textContent=item.title[L]
      setLabel(b,name+' · '+item.title[L]);setLabel(tick,b.title)
      for(const control of [b,tick])control.setAttribute('aria-current',i===index?'step':'false')
    }
    setLabel(q('.zf-previous'),t('Previous scene','المشهد السابق'));setLabel(q('.zf-next'),t('Next scene','المشهد التالي'))
    q('.zf-previous').innerHTML=icon('previous');q('.zf-next').innerHTML=icon('next')
    rail.setAttribute('aria-label',t('Scenes','المشاهد'))
    state()
  }
  function center(){
    const a=rail.getBoundingClientRect(),b=tabs[index].b.getBoundingClientRect()
    rail.scrollBy({left:b.left-a.left-(a.width-b.width)/2,behavior:reduced()?'instant':'smooth'})
  }
  function updateHash(){
    const hash='#'+(own?'':'zf-')+items[index].id
    if(location.hash===hash)return
    try{
      history.replaceState(null,'',hash)
      const link=$('a[data-lang]')
      if(link)link.hash=hash
    }catch{}
  }
  function pause(){
    active=false;vid.pause();state()
  }
  function play(){
    if(!onScreen||document.hidden)return
    if(!vid.getAttribute('src')||failed){
      failed=false;vid.src=file(items[index])+'.mp4';words()
    }
    active=true;played=true;state()
    vid.play().catch(err=>{if(err.name!=='AbortError'){active=false;state()}})
  }
  function select(i,go,next,seek=0,hash=true){
    if(detail.open)detail.open=false
    pause()
    pending=seek;failed=false;reset=false;index=(items.length+i)%items.length
    autonext=next;active=false
    vid.classList.remove('show')
    vid.removeAttribute('src');vid.load()
    const f=file(items[index]);still.src=f+'.webp'
    stage.classList.toggle('zf-intro',!index)
    if(hash){manual=true;updateHash()}
    words();center()
    if(!reduced()&&onScreen){
      q('.zf-caption').animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0px)'}],{duration:395,easing:'ease-out'})
    }
    if(go||seek>0){
      vid.src=f+'.mp4'
      if(go)play()
      else vid.load()
    }
  }
  function toggle(){
    if(active){pause();return}
    detail.open=false;autonext=true;manual=true
    if(reset)select(0,true,true)
    else {if(vid.ended)vid.currentTime=0;play()}
  }
  function pictures(){
    for(const [i,{b}] of tabs.entries())$('img',b).src=file(items[i])+'.webp'
  }
  function palette(){
    const completed=reset
    pictures()
    if(index)select(index,active,autonext,vid.currentTime||pending,false)
    else words()
    if(completed){reset=true;state()}
  }
  vid.onloadedmetadata=()=>{if(pending>0){vid.currentTime=Math.min(pending,5.94);pending=0}}
  vid.onseeked=()=>{if(vid.readyState>=2)vid.classList.add('show');progress()}
  vid.onplaying=()=>{if(!vid.paused){active=true;vid.classList.add('show');state()}}
  vid.onpause=()=>{if(vid.paused&&!vid.ended){active=false;state()}}
  vid.ontimeupdate=progress
  vid.onended=()=>{
    if(autonext&&index+1<items.length){select(index+1,true,true,0,manual);return}
    if(!autonext&&!reduced()&&onScreen){vid.currentTime=0;play();return}
    active=false;reset=index===items.length-1;state()
  }
  vid.onerror=()=>{if(vid.getAttribute('src')){failed=true;active=false;vid.classList.remove('show');words()}}
  run.onclick=toggle
  zoom.onclick=()=>{expanded=!expanded;state()}
  q('.zf-previous').onclick=()=>select(index-1,!reduced(),false)
  q('.zf-next').onclick=()=>select(index+1,!reduced(),false)
  detail.ontoggle=()=>{if(detail.open)pause()}
  host.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='Escape'&&expanded){expanded=false;state();zoom.focus()}
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return
    e.preventDefault()
    select(index+((e.key==='ArrowRight')!==!!language()?1:-1),!reduced(),false)
    if(rail.contains(e.target))tabs[index].b.focus({preventScroll:true})
  })
  if (!own) {
    const languageLink=$('[data-lang]')
    languageLink?.addEventListener('click',()=>{
      if(onScreen)languageLink.hash='zf-'+items[index].id
    })
  }
  if(own){
    for(const b of document.querySelectorAll('[data-film-lang]'))b.onclick=()=>{
      root.lang=b.dataset.filmLang;root.dir=language()?'rtl':'ltr'
      save('zf-film-language',root.lang);words();center()
    }
    $('#zf-lamp').onclick=()=>{root.dataset.theme=light()?'dark':'light';save('zf-theme',root.dataset.theme)}
  }
  new MutationObserver(changes=>{
    if(changes.some(r=>r.attributeName==='data-theme'))palette()
    if(changes.some(r=>r.attributeName==='data-motion')){if(reduced())pause();else if(onScreen&&!active&&!detail.open)play()}
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  addEventListener('hashchange',()=>{const i=hashIndex();if(i>=0)select(i,!reduced(),false)})
  motion.addEventListener('change',()=>{if(reduced())pause()})
  pictures()
  select(index,false,index===0,0,false)
  if(!own&&location.hash.startsWith('#zf-')&&hashIndex()>=0)requestAnimationFrame(()=>host.scrollIntoView({block:'start'}))
  new IntersectionObserver(([entry])=>{
    onScreen=entry.intersectionRatio>=.25
    if(!onScreen)pause()
    else if(!played&&!reduced()&&!detail.open&&!navigator.connection?.saveData)play()
  },{threshold:[0,.25]}).observe(stage)
})()
