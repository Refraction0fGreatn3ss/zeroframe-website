import { redirectFor, missingPage } from './site-pages.mjs'
import { responsePolicy, redirectHeaders } from './policy.mjs'

const primary = 'zeroframe.network'
const servicePaths = new Set(['/training/session', '/pilot/request'])

function redirect(url, target) {
  return new Response(null, { status: 308, headers: redirectHeaders(url, target) })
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

    if (servicePaths.has(pathname)) {
      return env.WEBSITE_SERVICE.fetch(request)
    }
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response(null, {status:405, headers:{ Allow:'GET, HEAD' }})

    const destination = redirectFor(url)
    if (destination) return redirect(url, destination)
    // Preserve deep links and queries without a second request for the directory.
    const document = !pathname.includes('.') || pathname.endsWith('/index.html')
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
