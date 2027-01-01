// Old and descriptive addresses only. No request input is interpolated into a page.
export const aliases = {
 'how-it-works':'technology', 'edr-siem-zeroframe':'compare-tools', 'capability-catalogue':'capabilities',
 'devices-identity':'identity', 'threat-detection':'detection', 'data-sovereignty':'sovereignty',
 'platform-health':'reliability', 'request-a-pilot':'contact','request-pilot':'contact', pilot:'contact',
 'trust-centre':'trust','trust-center':'trust','compliance-mappings':'compliance','website-privacy':'privacy',
 'about-zeroframe':'company',about:'company','console-cases':'cases','insider-trace':'insidertrace',
 'buyer-questions':'field-guide'
}
export function redirectFor(url){
 const m=/^\/(ar\/)?([a-z-]+)\/?$/.exec(url.pathname)
 if(!m || !Object.hasOwn(aliases,m[2]))return null
 const target=aliases[m[2]]
 return '/'+(m[1]||'')+target+url.search+(target==='contact'?'#request':m[2]==='buyer-questions'?'#buyer-questions':'')
}

export function missingPage(path) {
 const ar=path.startsWith('/ar/')
 const t=(en,arabic)=>ar?arabic:en
 const base=ar?'/ar':''
 const heading=t('Page not found','الصفحة غير موجودة')
 return `<!DOCTYPE html><html lang="${ar?'ar':'en'}" dir="${ar?'rtl':'ltr'}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <meta name="robots" content="noindex"><meta name="theme-color" content="#08090b">
 <title>${heading} · ${t('ZeroFrame','زيرو فريم')}</title><link rel="icon" href="/brand/zeroframe-mark.png">
 <link rel="stylesheet" href="/brand/missing.css"><script src="/settings.js"></script></head>
 <body><main><a class="word" dir="ltr" href="${base}/">${t('<img width="42" height="27" src="/brand/mark-nav.png" alt=""> ZEROFRAME','<img width="42" height="27" src="/brand/mark-nav.png" alt=""><img width="146" height="21" src="/brand/zeroframe-ar.svg" alt="زيرو فريم">')}</a>
 <p class="status" dir="ltr">404</p><h1>${heading}</h1>
 <p>${t('This link may be out of date. Choose where to continue.','قد يكون هذا الرابط قديماً. اختر وجهتك التالية.')}</p>
 <nav><a href="${base}/">${t('Home','الرئيسية')}</a> <a href="${base}/features">${t('Explore features','استكشف المزايا')}</a> <a href="${base}/contact">${t('Request a pilot','اطلب تقييماً')}</a> <a lang="${ar?'en':'ar'}" href="${ar?'/':'/ar/'}">${t('العربية','English')}</a></nav>
 </main></body></html>`
}
