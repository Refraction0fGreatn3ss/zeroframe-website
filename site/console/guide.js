// Transport and display only. The training server owns the timer, data,
// rendered console controls and every change to the training case.
const $ = (s) => document.querySelector(s),
  root = document.documentElement,
  ws = $('#workspace'),
  clock = $('#time')
let unmountOffice = () => {}, replayAt = 900, replayRecord = null, replayList = false
let lang = new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en'
const payroll=new URLSearchParams(location.search).get('case')==='payroll'
const returnRows = new Map()
{
 const topBar=$('header')
 const sizeNav=()=>ws.style.setProperty('--bar-height',Math.ceil(topBar.getBoundingClientRect().height)+'px')
 new ResizeObserver(sizeNav).observe(topBar)
 sizeNav()
}
const address=()=>'?lang='+lang+(payroll?'&case=payroll':'')
let endRequested = false
let mode = 'graphite',
  busy = false,
  active = false,
  deadline = 0,
  version,
  query = '',
  tab = '',
  note = null,
  request = 0,
  warned = false
const t = (en, ar) => (lang === 'ar' ? ar : en)
try {
  if (localStorage.getItem('zf-theme') === 'light') mode = 'paper'
} catch {}
// Use the same mark on initial entry and when the analyst switches during a session.
const brand = $('#brand')
const englishMark = Array.from(brand.children)
const arabicMark = new Image(146, 21)
arabicMark.alt = 'زيرو فريم'
arabicMark.className = 'arabic-mark'
function labels() {
  document.title = t('ZeroFrame | Training console', 'زيرو فريم | منصة التدريب')
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
  root.lang = lang
  root.dataset.theme = mode
  if (lang === 'ar' && !arabicMark.src) arabicMark.src = '/brand/zeroframe-ar.svg'
  if (brand.dataset.locale !== lang) {
    brand.replaceChildren(...(lang === 'ar' ? [englishMark[0],arabicMark] : englishMark))
    brand.dataset.locale = lang
    brand.setAttribute('aria-label', t('ZeroFrame', 'زيرو فريم'))
    const startup = $('#startup-brand')
    if (startup) startup.textContent = t('ZeroFrame', 'زيرو فريم')
  }
  brand.href = t('/demo/#live', '/ar/demo/#live')
  $('#status').textContent = t('Training console', 'منصة التدريب')
  const theme = $('#theme')
  theme.title = mode === 'graphite'
    ? t('Use light theme', 'استخدم المظهر الفاتح')
    : t('Use dark theme', 'استخدم المظهر الداكن')
  theme.setAttribute('aria-label', theme.title)
  const current = $('.locale-pair [aria-current]')
  current.lang = lang
  current.title = t('English', 'العربية')
  current.textContent = t('EN', 'ع')
  $('.locale-pair').setAttribute('aria-label', t('Language', 'اللغة'))
  const language = $('#language')
  language.lang = t('ar', 'en')
  language.title = t('العربية', 'English')
  language.setAttribute('aria-label', language.title)
  language.textContent = t('ع', 'EN')
  $('#end').setAttribute('aria-label', t('End session', 'إنهاء الجلسة'))
  $('#end').textContent = t('End session', 'إنهاء')
  if (lang==='ar') {
    const session = document.createElement('span')
    session.textContent = ' الجلسة'
    $('#end').append(session)
  }
  clock.setAttribute('aria-label', t('Time left', 'الوقت المتبقي'))
}
const issue = (msg) => {
  $('#notice').textContent = msg
  $('#notice').hidden = !msg
}
function closeView(kind) {
  unmountOffice()
  replayAt = 900
  replayRecord = null
  replayList = false
  returnRows.clear()
  active = false
  endRequested = false
  note = null
  version = undefined
  query = ''
  deadline = 0
  warned = false
  issue('')
  clock.hidden = true
  $('#end').hidden = true
  const expired = kind === 'expired',
    offline = kind === 'offline',
    ended = kind === 'ended'
  ws.innerHTML = `<section class="finish"><small>ZeroFrame · 15 min</small>
 <h1>${expired ? t('Time’s up', 'انتهى الوقت') : ended ? t('Session ended', 'انتهت الجلسة') : offline ? t('Connection interrupted', 'انقطع الاتصال') : t('Your first investigation', 'تحقيقك الأول')}</h1>
 <p>${offline ? t('Reconnect to continue if your session is still active.', 'أعد الاتصال للمتابعة إذا كانت الجلسة لا تزال نشطة.') : expired || ended ? t('This session is closed. You can start again with fresh sample data.', 'أُغلقت الجلسة. يمكنك البدء مجدّدًا ببيانات توضيحية جديدة.') : t('Investigate sample traffic in a 15-minute session. Nothing is connected to your network.', 'حقّق في حركة توضيحية خلال جلسة مدّتها 15 دقيقة. لن يتّصل شيء بشبكتك.')}</p>
 <button class="primary" data-start>${offline ? t('Reconnect', 'إعادة الاتصال') : t('Start demo', 'ابدأ التجربة')}</button>
 <a href="${t('/demo/#practice', '/ar/demo/#practice')}">${t('Use untimed practice', 'تدرّب دون مؤقّت')}</a>${expired||ended?`<div class="exit-links"><a href="${payroll?t('/contact/?interest=fabric&amp;case=payroll#request','/ar/contact/?interest=fabric&amp;case=payroll#request'):t('/contact/?interest=general#request','/ar/contact/?interest=general#request')}">${t('Request a private pilot','اطلب تقييمًا خاصًا')}</a><a href="${t('/','/ar/')}">${t('Back to ZeroFrame','العودة إلى ZeroFrame')}</a></div>`:''}</section>`
  if(!payroll && !offline) {
    const link = document.createElement('a')
    link.href = '?lang='+lang+'&case=payroll#start'
    link.textContent = t('Investigate PC-17 in the simulated office','حقّق في نشاط PC-17 داخل المكتب الافتراضي')
    ws.querySelector('[data-start]').after(link)
  }
  if(expired||ended) ws.querySelector(".exit-links").before(scopeNote())
  ws.dataset.closed = kind
}
function scopeNote(){
  const block = document.createElement('div')
  block.className = 'pilot-scope'
  const anchor = document.createElement('a')
  anchor.href = t('/pricing#flagship','/ar/pricing#flagship')
  anchor.textContent = t('See which edition covers your pilot','راجع الإصدار المناسب لتقييمك')
  block.append(payroll ? t('Defend and Fabric include InsiderTrace. Fabric also includes ProofTwin and impact modelling. ', 'يشمل إصدارا Defend وFabric ميزة InsiderTrace. ويشمل Fabric أيضًا ميزة ProofTwin ونمذجة الأثر. ') : t('Your handover used sample records. ', 'استُخدمت بيانات توضيحية في تقريرك. '))
  const investor=document.createElement('a')
  investor.href=t('/investors','/ar/investors')
  investor.textContent=t('Investor centre','مركز المستثمرين')
  const links=document.createElement('div')
  links.className='scope-links'
  links.append(anchor, investor)
  block.append(links)
  return block
}
function tick() {
  if (!active) return
  const left = Math.ceil((deadline - Date.now()) / 1000)
  if (left <= 0) {
    request++
    busy = false
    closeView('expired')
    ws.setAttribute('aria-busy', 'false')
    return
  }
  clock.textContent =
    String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0')
  clock.classList.toggle('short', left <= 120)
  if (left <= 120 && !warned) {
    warned = true
    issue(
      t(
        'Less than two minutes left. Save your case and download the handover.',
        'تبقّت أقل من دقيقتين. احفظ القضية ونزّل التقرير.',
      ),
    )
  }
}
async function run(action, value = '') {
  if (busy) return
  const id = ++request,
    requestedLang = lang,
    before = Date.now()
  busy = true
  ws.setAttribute('aria-busy', 'true')
  if (['tab', 'resetView', 'filter', 'start'].includes(action)) query = ''
  const narrow = matchMedia('(max-width:680px)').matches
  try {
    const r = await fetch('/training/session', {
      method: 'POST',
      cache: 'no-store',
      credentials: 'same-origin',
      mode: 'same-origin',
      redirect: 'error',
      referrerPolicy: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-ZeroFrame-Demo': '1',
        ...(!navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack!=='1' && document.visibilityState==='visible'
          ? {'X-ZeroFrame-Measure':'1'} : {}) },
      body: JSON.stringify({ lang, scenario: payroll ? "payroll" : "timing", version, action, value, query, compact: narrow }),
      signal: AbortSignal.timeout(15000),
    })
    if (!/^application\/json\b/i.test(r.headers.get('Content-Type'))) throw Error()
    const data = await r.json()
    if (id !== request) return
    if (r.status === 410) {
      closeView(action === 'resume' && !active ? 'ready' : 'expired')
      return
    }
    if (r.status === 409) {
      busy = false
      return run('resume')
    }
    if (!r.ok) throw Error()
    if (data.ended) {
      closeView('ended')
      return
    }
    if (typeof data.html !== 'string' || !Number.isSafeInteger(data.version) || data.version < 0 ||
        !Number.isFinite(data.remaining) || data.remaining <= 0 || data.remaining > 900000) throw Error()
    if (!active) warned = false
    delete ws.dataset.closed
    active = true
    version = data.version
    const sameTab = action === 'resume' && tab === data.tab
    const draft = sameTab ? ws.querySelector('input[type=search]')?.value : undefined
    // The repeated-connection chart uses UTC labels in both languages.
    // Restore only matching expanded samples, never unrelated case details.
    const openTimes = sameTab && !payroll && tab === 'traffic'
      ? new Set([...ws.querySelectorAll('.strip details[open] summary')].map(n=>n.textContent))
      : null
    tab = data.tab
    if(action==='start')performance.mark('zeroframe:demo-start')
    if(data.download && !note && action!=='resume')performance.mark('zeroframe:decision-saved')
    note = data.download
    deadline = before + data.remaining
    clock.hidden = false
    $('#end').hidden = false
    const playing = action === 'resume' && !!ws.querySelector('.office.playing')
    unmountOffice()
    ws.innerHTML = data.html
    if(openTimes?.size) for(const item of ws.querySelectorAll('.strip details')){
      if(openTimes.has(item.querySelector('summary')?.textContent))item.open=true
    }
    // Keep the UTC timeline in chronological order. Reading the repeating
    // interval shouldn't require opening eleven disclosures one by one.
    const strip=ws.querySelector('.strip')
    if(strip){
      const entries=[...strip.querySelectorAll('details')]
      const toggle=document.createElement('button')
      toggle.type='button'
      toggle.className='interval-toggle'
      strip.id='flow-intervals'
      toggle.setAttribute('aria-controls',strip.id)
      const update=()=>{
        const expanded=entries.every(item=>item.open)
        toggle.setAttribute('aria-expanded',String(expanded))
        toggle.textContent=expanded?t('Hide intervals','إخفاء الفواصل الزمنية'):t('Show all intervals','عرض كل الفواصل الزمنية')
      }
      toggle.onclick=()=>{
        const open=entries.some(item=>!item.open)
        for(const item of entries)item.open=open
        update()
      }
      strip.addEventListener('toggle',update,true)
      strip.before(toggle)
      update()
    }
    const office = ws.querySelector('.office')
    if (office) unmountOffice = connectOffice(office, playing)
    if (!payroll && tab==='alerts') {
      const link=document.createElement('a')
      link.className='office-invite'
      link.href= '?lang='+lang+'&case=payroll#start'
      link.textContent=t('Explore the 200-device office replay', 'استكشف محاكاة المكتب المكوّن من ٢٠٠ جهاز')
      ws.querySelector(narrow ? '.coach details' : '.coach')?.append(link)
      const severity=ws.querySelector('.choices [data-do="filter"]')?.parentElement
      if(narrow && severity) {
        const filter = document.createElement('select')
        filter.className='quick-severity'
        filter.setAttribute('aria-label',t('Filter by severity','تصفية حسب درجة الخطورة'))
        for(const button of severity.querySelectorAll('button')){
          const choice = new Option(button.textContent,button.dataset.value)
          choice.selected = button.getAttribute('aria-pressed')==='true'
          filter.add(choice)
        }
        filter.onchange=()=>run('filter', filter.value)
        severity.before(filter)
      }
      const sorting=ws.querySelector('.al-cardsort')
      if(narrow && sorting){
        const menu = document.createElement('details')
        menu.className='sorting-options'
        const label = document.createElement('summary')
        const selected=sorting.querySelector('.al-sortbtn[data-sorted], .al-sortbtn[aria-pressed="true"], .al-sortbtn[aria-sort="ascending"], .al-sortbtn[aria-sort="descending"]')
        const sortTitle=t('Sort alerts','ترتيب التنبيهات')
        label.textContent=sortTitle
        if(selected){
          const order=selected.dataset.sorted||selected.getAttribute('aria-sort')||''
          const arrow=order.startsWith('asc')?' ↑':order.startsWith('desc')?' ↓':''
          label.textContent=selected.textContent.trim()+arrow
          label.setAttribute('aria-label',sortTitle+' · '+(selected.getAttribute('aria-label')||label.textContent))
        }
        sorting.before(menu)
        menu.append(label,sorting)
      }
    }
    if(note) ws.querySelector("[data-download]")?.before(scopeNote())
    const menu = ws.querySelector('nav'),
      selected = menu?.querySelector('[aria-pressed=true]')
    if(menu&&payroll){
      menu.querySelectorAll('.tab').forEach(button=>{
        const number=button.querySelector('.step-id')?.textContent||''
        const title=button.querySelector('span')?.textContent||''
        button.setAttribute('aria-label',number+' · '+title+(button.classList.contains('seen')?t(' · Complete',' · مكتمل'):''))
        if(button===selected)button.setAttribute('aria-current','step')
      })
    }
    if (menu && selected && menu.scrollWidth > menu.clientWidth)
      menu.scrollLeft =
        selected.offsetLeft - menu.offsetLeft - (menu.clientWidth - selected.offsetWidth) / 2
    const input = ws.querySelector('input[type=search]')
    if (input) {
      input.value = draft ?? query
      if(narrow && !payroll) input.placeholder = tab === 'alerts'
        ? t('Find alerts','ابحث عن تنبيه') : t('Find traffic','ابحث عن اتصال')
    }
    if (!warned) issue('')
    tick()
    if (payroll && !['tab','start','resume'].includes(action)) {
      const editing=ws.querySelector('main [data-do="replace"]')
      const next = editing?ws.querySelector('main .detail'):ws.querySelector('[data-download]') || ws.querySelector('main [data-do="save"]') || ws.querySelector('main .detail') || ws.querySelector('main')
      if (next) {
        if(!next.matches('button'))next.tabIndex=-1
        next.focus({preventScroll:true})
        const continuation=ws.querySelector('.pay-next')
        if(narrow && continuation?.offsetWidth && next.matches('.detail')){
          // Open the requested record directly beneath the step navigation.
          next.scrollIntoView({block:'start',behavior:'instant'})
        } else if ((continuation && continuation.offsetWidth) || (narrow && (editing || next.hasAttribute('data-download')))) {
          // Align each reviewed record with the step bar, even on the shortest screens.
          ws.querySelector('main').scrollIntoView({block:'start',behavior:'instant'})
        } else next.scrollIntoView({block:'nearest',behavior:'instant'})
      }
    } else if (!payroll && action==='dismiss') {
      const row = Array.from(ws.querySelectorAll('[data-row-key]')).find(el=>el.dataset.rowKey===returnRows.get(tab))
      const destination = row || input || ws.querySelector('main')
      destination?.focus({preventScroll:true})
      destination?.scrollIntoView({block:'center',behavior:'instant'})
      returnRows.delete(tab)
    } else if (!payroll && ['open','flow'].includes(action)) {
      // The guide and filters can fill an entire phone. Land on the selected record.
      returnRows.set(tab,value)
      ws.querySelector('main .detail')?.scrollIntoView({block:'start',behavior:'instant'})
    } else if (!payroll && narrow && ['search','filter','resetView','sort','peer','model','claim','note','owner','save'].includes(action)) {
      const target = action==='save' ? ws.querySelector('main .detail') : ws.querySelector('main')
      target?.scrollIntoView({block:'start',behavior:'instant'})
      const control = action==='sort' ? ws.querySelector('.sorting-options summary') : action==='search' ? ws.querySelector('[data-row-key]') :
        Array.from(ws.querySelectorAll('main button[data-do]')).find(b=>b.dataset.do===action && (b.dataset.value||'')===value)
      if(action==='filter' && ws.querySelector('.quick-severity')?.offsetWidth)
        ws.querySelector('.quick-severity').focus({preventScroll:true})
      else control?.focus({preventScroll:true})
    } else if (action !== 'resume') scrollTo({ top: 0, behavior: 'instant' })
    if (['open', 'flow', 'tab', 'start'].includes(action)) {
      const anchor = ['open','flow'].includes(action) ? ws.querySelector('.detail h2') : ws.querySelector('main h1')
      if (anchor) {
        anchor.tabIndex = -1
        anchor.focus({ preventScroll: true })
      }
    }
  } catch {
    if (id === request) closeView('offline')
  } finally {
    if (id === request) {
      busy = false
      // A language or layout change during a command needs a fresh view, never a second command.
      if (active && endRequested) {
        endRequested = false
        run('end')
      } else if (active && (requestedLang !== lang || narrow !== resize.matches)) run('resume')
      else ws.setAttribute('aria-busy', 'false')
    }
  }
}
function selectRow(row) {
  if (row) run(tab === 'traffic' ? 'flow' : 'open', row.dataset.rowKey)
}
ws.addEventListener('click', (e) => {
  if (e.target.closest('[data-start]'))
    return run(ws.dataset.closed === 'offline' ? 'resume' : 'start')
  if (!active || busy) return
  const cmd = e.target.closest('[data-do]')
  if (cmd) return run(cmd.dataset.do, cmd.dataset.value)
  const sort = e.target.closest('.al-sortbtn')
  if (sort)
    return run(
      'sort',
      ['severity', 'category', 'observed'][[...ws.querySelectorAll('.al-sortbtn')].indexOf(sort)],
    )
  if (e.target.closest('[data-download]') && note) {
    const a = document.createElement('a')
    a.download = payroll ? 'ZeroFrame-PAY-017.txt' : 'ZeroFrame-training-910001.txt'
    a.href = URL.createObjectURL(new Blob(['\ufeff', note], { type: 'text/plain;charset=utf-8' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    return
  }
  selectRow(e.target.closest('[data-row-key]'))
})
ws.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!active || busy) return
  query = e.target.querySelector('input').value.trim()
  run('search')
})
ws.addEventListener('keydown', (e) => {
  const row = e.target.closest('tr[data-row-key]')
  if (!row) return
  if (e.key === 'Enter') {
    e.preventDefault()
    selectRow(row)
  }
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    ;(e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling)?.focus()
  }
})
$('#end').onclick = () => {
  if (!active) return
  if (busy) endRequested = true
  else run('end')
}
$('#theme').onclick = () => {
  mode = mode === 'paper' ? 'graphite' : 'paper'
  labels()
  try {
    localStorage.setItem('zf-theme', mode === 'paper' ? 'light' : 'dark')
  } catch {}
}
$('#language').onclick = () => {
  lang = lang === 'ar' ? 'en' : 'ar'
  labels()
  history.replaceState(null, '', address())
  warned = false
  if (busy) return
  if (active) run('resume')
  else closeView(ws.dataset.closed)
}
const resize = matchMedia('(max-width:680px)')
resize.addEventListener('change', () => {
  if (active) run('resume')
})
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && active) {
    tick()
    if (active) run('resume')
  }
})
addEventListener('pagehide', () => {
  unmountOffice()
  ws.replaceChildren()
  note = null
})
addEventListener('pageshow', (event) => {
  if (event.persisted) run('resume')
})
labels()
const start = location.hash === '#start'
history.replaceState(null, '', address())
setInterval(tick, 500)
run(start ? 'start' : 'resume')

// The case and timer remain on the training server. This player only
// moves between supplied records, never requests local office services.
function connectOffice(el, playing) {
  const one = sel => el.querySelector(sel)
  const records = [...el.querySelectorAll('[data-frame]')]
  const nodes = new Map([...el.querySelectorAll('[data-pc]')].map(n=>[n.dataset.pc,n]))
  const scrub = one('[data-scrub]'), play = one('[data-play]'), dot=one('[data-pointer]')
  const details = one('details'), list = one('.office-list')
  const last = records.length-1
  let displayed = -1, handle = 0, started = 0, disposed=false
  details.open = replayList
  details.ontoggle = () => {
    if (disposed) return
    replayList = details.open
    if (details.open) reveal()
  }
  function reveal(){
    const r=records[displayed]
    if (r && details.open) list.scrollTop = r.offsetTop - list.clientHeight/2 + r.offsetHeight/2
  }
  function draw(second, selected=null){
    replayAt = second
    const at = selected ?? records.findLastIndex(r=>Number(r.dataset.sec)<=second)
    replayRecord=at
    scrub.value = String(second)
    scrub.setAttribute('aria-valuetext',new Date((9*3600+12*60+second)*1000).toISOString().slice(11,19)+' UTC')
    if (at===displayed) return
    displayed=at
    const row=records[at]
    nodes.forEach(n=>n.classList.remove('seen'))
    records.forEach((r,i)=>{
      r.setAttribute('aria-pressed',String(i===at))
      if (Number(r.dataset.sec)<=second) nodes.get(r.dataset.host)?.classList.add('seen')
    })
    const [time, name, event]=row.children
    one('[data-name]').textContent=name.textContent
    one('[data-when]').textContent=time.textContent+' UTC'
    one('[data-event]').textContent=event.textContent
    one('[data-first]').hidden=at!==0
    one('[data-final]').hidden=at!==last
    one('[data-usual]').hidden=at===0||at===last
    one('[data-total]').textContent=String(records.filter(r=>r.dataset.host!=='17' && Number(r.dataset.sec)<=second).length)
    el.classList.toggle('is-payroll',row.dataset.host==='17')
    dot.setAttribute('cx',row.dataset.x)
    dot.setAttribute('cy',row.dataset.y)
    reveal()
  }
  function button(){
    el.classList.toggle('playing',Boolean(handle))
    play.querySelector('span').textContent=handle?t('Pause','إيقاف مؤقت'):
      replayAt>0&&replayAt<900?t('Resume','متابعة'):t('Play 30s','شغّل ٣٠ ث')
  }
  function pause(){
    clearInterval(handle)
    handle=0
    button()
  }
  function step(){
    const at=Math.min(900,Math.floor((performance.now()-started)*.03))
    draw(at)
    if(at===900)pause()
  }
  function startPlayback(){
    started=performance.now()-(replayAt===900?0:replayAt/.03)
    handle=setInterval(step,100)
    step()
    button()
  }
  play.onclick=()=>{
    if(handle) return pause()
    if (el.getBoundingClientRect().top > window.innerHeight*.24) el.scrollIntoView({block:'start',behavior:'instant'})
    startPlayback()
  }
  function jump(i){
    draw(Number(records[i].dataset.sec),i)
    pause()
  }
  // The log offers the same actions with full-sized keyboard and touch targets.
  one('.office-map').onclick=e=>{
    const host=e.target.closest('[data-pc].seen, .target-pin')
    if(!host) return
    const pc=host.dataset.pc||'17'
    const target=pc==='17'?last:records.findIndex(r=>r.dataset.host===pc)
    if(target>=0)jump(target)
  }
  one('[data-first-frame]').onclick=()=>jump(0)
  one('[data-last-frame]').onclick=()=>jump(last)
  scrub.oninput=()=>{draw(Number(scrub.value)); pause()}
  list.onclick=e=>{
    const r=e.target.closest('[data-frame]')
    if(!r)return
    jump(Number(r.dataset.frame))
    // Keep the selected record and its visual result together on short screens.
    const panel = one('.office-readout')
    if(panel.getBoundingClientRect().top<120) {
      panel.tabIndex=-1
      panel.focus({preventScroll:true})
      one('.office-body').scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  function visibility(){ if(document.hidden)pause() }
  document.addEventListener('visibilitychange',visibility)
  draw(replayAt,replayRecord)
  if (playing) startPlayback()
  else button()
  return ()=>{
    disposed=true
    pause()
    document.removeEventListener('visibilitychange',visibility)
  }
}
