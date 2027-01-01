// Used by the preview, the asset-serving Worker and the static HTML build.
// Markup uses inline values for positioning; all scripts and CSS files are local.
// Navigation opt-in must be present when Chromium reaches the start of the body.
// Pin just this critical rule. Keep script and stylesheet restrictions intact.
export const transitionRule = '@view-transition{navigation:auto}'
// Only the two pages with the seekable console recording create local media objects.
export const playsRecording = path => /^\/(?:ar\/)?(?:demo(?:\/index\.html|\/)?|index\.html)?$/.test(path) || path==='/ar'
export function documentPolicy(consolePage = false, recording = false) {
  return [
    "default-src 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-src 'none'",
    consolePage ? "script-src 'self'" : "script-src 'self' 'wasm-unsafe-eval'",
    "script-src-attr 'none'",
    "style-src 'self' 'sha256-SREix9zPMZHrSuo8zRSjb672r1gsHIh96MJuaZq6iJo='",
    "style-src-attr 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    recording && !consolePage ? "media-src 'self' blob:" : "media-src 'self'",
    // The mesh decoder and embedded model textures use local blobs.
    consolePage ? "connect-src 'self'" : "connect-src 'self' blob:",
    consolePage ? "worker-src 'none'" : "worker-src 'self' blob:",
  ].join('; ')
}

const common = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  // Films use fullscreen and normal playback. The WebGL scenes need no device sensors.
  'Permissions-Policy': [
    'camera=()', 'microphone=()', 'geolocation=()', 'payment=()', 'display-capture=()',
    'usb=()', 'serial=()', 'hid=()', 'midi=()',
    'accelerometer=()', 'gyroscope=()', 'magnetometer=()', 'xr-spatial-tracking=()',
    'screen-wake-lock=()', 'fullscreen=(self)',
  ].join(', '),
  'X-Permitted-Cross-Domain-Policies': 'none',
}

export function responsePolicy(path, https = false, api = false) {
  const demo = /^\/console(?:\/|$)/.test(path)
  const headers = { ...common }
  const policy = api ? "default-src 'none'; base-uri 'none'; form-action 'none'" : documentPolicy(demo,playsRecording(path))
  headers['Content-Security-Policy'] = policy + "; frame-ancestors 'none'"
  if (https) headers['Strict-Transport-Security'] = 'max-age=86400'
  if (api || /^\/(?:ar\/)?contact(?:\/|$)|^\/console(?:\/index\.html|\/)?$/.test(path))
    headers['Cache-Control'] = 'private, no-store'
  return headers
}

// Preserve the destination's privacy rules on aliases in preview and production.
export function redirectHeaders(url, location) {
  const target = new URL(location, url)
  return {
    'Cache-Control': 'public, max-age=300',
    ...responsePolicy(target.pathname, target.protocol === 'https:'),
    Location: location,
  }
}
