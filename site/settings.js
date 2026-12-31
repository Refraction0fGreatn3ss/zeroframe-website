;(function () {
  const d = document.documentElement
  const ar = /^\/ar(\/|$)/.test(location.pathname)
  d.lang = ar ? 'ar' : 'en'
  d.dir = ar ? 'rtl' : 'ltr'
  try {
    d.dataset.theme = localStorage.getItem('zf-theme') === 'light' ? 'light' : 'dark'
    d.dataset.motion =
      localStorage.getItem('zf-motion') ||
      (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on')
  } catch {
    d.dataset.motion = 'off'
  }
  document.querySelector('meta[name=theme-color]').content =
    d.dataset.theme === 'light' ? '#f6f6f6' : '#08090b'
})()
