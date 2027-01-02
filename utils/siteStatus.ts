export interface SiteStatus {
  mode: 'open' | 'prelaunch' | 'maintenance'
  title: string
  message: string
  expectedAt: string | null
  revision: number
}

export function statusPage(mode: SiteStatus['mode']) {
  if (mode === 'prelaunch') return '/launching'
  if (mode === 'maintenance') return '/maintenance'
  return '/'
}

export function statusRedirect(path: string, mode: SiteStatus['mode']) {
  const target = statusPage(mode)
  const current = path.replace(/\/$/, '') || '/'
  if (target === current || current === '/peresmian') return
  if (mode !== 'open' || current === '/maintenance' || current === '/launching') return target
}
