import { redirectFor, missingPage } from './site-pages.mjs'
import { responsePolicy, redirectHeaders } from './policy.mjs'

const primary = 'zeroframe.network'
const servicePaths = new Set(['/training/session', '/pilot/request'])

function redirect(url, target) {
  return new Response(null, { status: 308, headers: redirectHeaders(url, target) })
}

// The static asset binding can ignore a Range request. A 200 for bytes=0-
// makes the first play non-seekable in Chromium. Short hero loops and chapter cuts
// use this fallback. Preserve native partial responses.
async function shortVideo(request, assets) {
  const asset = await assets.fetch(request)
  if (asset.status !== 200 || asset.headers.has('Content-Encoding')) return asset
  const headers = new Headers(asset.headers)
  headers.set('Accept-Ranges', 'bytes')
  const whole = () => new Response(asset.body, { headers })
  if (request.method !== 'GET') return whole()
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') || '')
  if (!range || (!range[1] && !range[2])) return whole()
  const validator = request.headers.get('If-Range')
  if (validator && validator !== headers.get('ETag') && validator !== headers.get('Last-Modified')) return whole()
  // Only the explicitly listed clips use this bounded fallback. Other video assets stream as usual.
  if (Number(headers.get('Content-Length')) > 1024 * 1024) return whole()
  const bytes = new Uint8Array(await asset.arrayBuffer())
  const size = bytes.byteLength
  const first = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
  const last = !range[1] || !range[2] ? size - 1 : Math.min(Number(range[2]), size - 1)
  if (first >= size || last < first) {
    headers.set('Content-Range', 'bytes */' + size)
    headers.set('Content-Length', '0')
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', `bytes ${first}-${last}/${size}`)
  headers.set('Content-Length', String(last - first + 1))
  return new Response(bytes.subarray(first, last + 1), { status: 206, headers })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const { pathname, hostname } = url
    const alias = hostname === 'www.' + primary ||
      (hostname.startsWith('zeroframe-website.') && hostname.endsWith('.workers.dev'))
    if (alias || (hostname === primary && url.protocol !== 'https:')) {
      url.protocol = 'https:'
      url.host = primary
      url.port = ''
      return redirect(url, url.href)
    }

    if (servicePaths.has(pathname) || pathname === '/metrics/visit' ||
        pathname === '/insights' || pathname.startsWith('/insights/')) {
      return env.WEBSITE_SERVICE.fetch(request)
    }
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response(null, {status:405, headers:{ Allow:'GET, HEAD' }})

    const destination = redirectFor(url)
    if (destination) return redirect(url, destination)
    // Preserve deep links and queries without a second request for the directory.
    const document = !pathname.includes('.') || pathname.endsWith('/index.html')
    if (/^\/recordings\/story\/[a-z-]+-(en|ar)-(dark|light)\.mp4$/.test(pathname) ||
        /^\/cinema\/(office|chip|analyst)((-compact)?\.mp4|\.webm)$/.test(pathname))
      return shortVideo(request, env.ASSETS)
    if (!document) return env.ASSETS.fetch(request)
    const file = new URL(url)
    if (!pathname.endsWith('/index.html'))
      file.pathname = pathname.replace(/\/$/, '') + '/index.html'
    const asset = await env.ASSETS.fetch(new Request(file, request))
    const headers = new Headers(asset.headers)
    for (const [key,value] of Object.entries(responsePolicy(pathname, url.protocol === 'https:')))
      headers.set(key, value)
    if (asset.status === 404) {
      headers.delete('Content-Length')
      headers.delete('Content-Encoding')
      headers.set('Content-Type','text/html; charset=utf-8')
      headers.set('Cache-Control','private, no-store')
      return new Response(request.method === 'HEAD' ? null : missingPage(pathname), {status:404,headers})
    }
    headers.set('Cache-Control',(headers.get('Cache-Control') || 'no-cache') + ', no-transform')
    return new Response(asset.body, {status: asset.status, headers})
  }
}
