import type { H3Event } from 'h3'
import { createHmac } from 'node:crypto'
import type { SiteStatus } from '../../utils/siteStatus'

const unavailable: SiteStatus = {
  mode: 'maintenance', title: 'Toko belum dapat diakses', message: 'Silakan coba lagi sebentar lagi.',
  expectedAt: null, revision: -1,
}

// Hanya status publik. Batasi permintaan dari satu server SSR ke API di tengah lonjakan pengunjung.
let cached: { expires: number; result: Promise<SiteStatus> } | undefined
export function clearSiteStatus() { cached = undefined }

export async function storeGate(event: H3Event): Promise<SiteStatus> {
  const config = useRuntimeConfig(event)
  const secret = config.maintenance.secret
  if (config.public.maintenance.enabled && secret) {
    const token = createHmac('sha256', secret).update('happybouquet-maintenance-bypass').digest('hex')
    const validHeader = getRequestHeader(event, 'x-maintenance-secret') === secret
    if (validHeader) {
      setCookie(event, 'maintenance_bypass', token, {
        path: '/', maxAge: 604800, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
      })
    }
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
    if (!validHeader && getCookie(event, 'maintenance_bypass') !== token) {
      return { ...unavailable, title: 'Kami sedang memperbarui toko' }
    }
  }
  if (!cached || cached.expires <= Date.now()) {
    const result = $fetch<{ data: SiteStatus }>(config.public.apiUrl + '/site-status', { timeout: 3500, retry: 0 })
      .then(({ data }) => ['open', 'maintenance', 'prelaunch'].includes(data.mode) ? data : unavailable)
      .catch(() => unavailable)
    cached = { expires: Date.now() + 2000, result }
  }
  return cached.result
}

export async function ceremonyAccess(event: H3Event, code: string | undefined, launch: boolean) {
  if (!code || !/^[a-f0-9]{64}$/.test(code)) return false
  try {
    const result = await $fetch<{ data: SiteStatus }>(useRuntimeConfig(event).public.apiUrl + '/site-status/ceremony', {
      method: 'POST', body: { code, launch }, retry: 0, timeout: 5000,
    })
    return result.data.mode === (launch ? 'open' : 'prelaunch')
  } catch {
    return false
  }
}
