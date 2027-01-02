import { ceremonyAccess, clearSiteStatus } from '../utils/storeGate'

export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  const config = useRuntimeConfig(event)
  if (config.public.maintenance.enabled && config.maintenance.secret) {
    throw createError({ statusCode: 409, statusMessage: 'Pemeliharaan darurat aktif' })
  }
  if (getRequestHeader(event, 'x-requested-with') !== 'XMLHttpRequest' ||
      !(await ceremonyAccess(event, getCookie(event, 'hb_event'), true))) {
    throw createError({ statusCode: 403, statusMessage: 'Izin tidak berlaku' })
  }
  deleteCookie(event, 'hb_event', { path: '/' })
  clearSiteStatus()
  return { opened: true }
})
