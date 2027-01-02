import { statusRedirect, type SiteStatus } from '~/utils/siteStatus'

export default defineNuxtRouteMiddleware(async (to, from) => {
  // Nitro sudah memeriksa setiap permintaan dokumen, termasuk izin peresmian.
  if (import.meta.server || useNuxtApp().isHydrating) return
  if (to.path.replace(/\/$/, '') === '/peresmian') return navigateTo('/', { external: true })
  if (to.path === from.path) return
  const state = await $fetch<SiteStatus>('/api/status-toko', { retry: 0 }).catch(() => null)
  if (!state) return navigateTo('/maintenance', { external: true })
  const target = statusRedirect(to.path, state.mode)
  if (target || state.mode !== 'open') return navigateTo(target || to.path, { external: true, replace: true })
})
