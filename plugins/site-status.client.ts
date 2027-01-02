import { statusRedirect, type SiteStatus } from '~/utils/siteStatus'

// Cakup tab belanja yang tetap terbuka ketika admin menutup situs.
export default defineNuxtPlugin(nuxt => {
  const route = useRoute()
  const announcement = () => /^\/(maintenance|launching|peresmian)\/?$/.test(route.path)
  if (announcement()) return

  let pending = false
  async function check() {
    if (pending || document.hidden || announcement()) return
    pending = true
    try {
      const state = await $fetch<SiteStatus>('/api/status-toko', { retry: 0, timeout: 6000 })
      const target = statusRedirect(route.path, state.mode)
      if (target) window.location.replace(target)
    } catch {
      // Pertahankan draf pengunjung saat jaringan browser terputus.
    } finally { pending = false }
  }

  const timer = window.setInterval(check, 30000)
  document.addEventListener('visibilitychange', check)
  nuxt.vueApp.onUnmount(() => {
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', check)
  })
})
