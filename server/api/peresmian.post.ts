import { ceremonyAccess, clearSiteStatus } from '../utils/storeGate'

export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  const body = await readBody(event)
  if (typeof body?.code !== 'string' || !(await ceremonyAccess(event, body.code, false))) {
    throw createError({ statusCode: 403, statusMessage: 'Izin tidak berlaku' })
  }
  clearSiteStatus()
  setCookie(event, 'hb_event', body.code, {
    path: '/', httpOnly: true, sameSite: 'lax', maxAge: 300, secure: process.env.NODE_ENV === 'production',
  })
  return sendRedirect(event, '/peresmian', 303)
})
