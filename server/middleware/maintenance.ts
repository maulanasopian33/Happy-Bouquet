import { ceremonyAccess, storeGate } from '../utils/storeGate'
import { statusRedirect } from '../../utils/siteStatus'

export default defineEventHandler(async event => {
  const path = getRequestURL(event).pathname.replace(/\/$/, '') || '/'
  if (/^\/(?:_nuxt|__nuxt_error|__nuxt_devtools__|api|_ipx)(?:\/|$)/.test(path)
      || /\.(?:css|js|woff2?|png|ico|jpe?g|webp|svg|avif|webmanifest)$/i.test(path)
      || path === '/robots.txt') return

  const state = await storeGate(event)
  event.context.siteStatus = state
  if (path === '/peresmian') {
    setHeader(event, 'Cache-Control', 'private, no-store')
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
    if (state.mode !== 'prelaunch' || !(await ceremonyAccess(event, getCookie(event, 'hb_event'), false))) {
      return sendRedirect(event, '/', 302)
    }
    event.context.canLaunch = true
    return
  }
  const target = statusRedirect(path, state.mode)
  if (target || state.mode !== 'open') {
    setHeader(event, 'Cache-Control', 'private, no-store')
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
    if (/^\/(sitemap\.xml|llms(-full)?\.txt)$/.test(path)) {
      setResponseStatus(event, 503)
      return 'Situs belum dibuka.'
    }
    if (target) return sendRedirect(event, target, 302)
    if (state.mode === 'maintenance') {
      setHeader(event, 'Retry-After', '300')
      setResponseStatus(event, 503)
    }
  }
})
