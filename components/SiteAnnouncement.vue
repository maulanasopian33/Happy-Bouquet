<script setup lang="ts">
import { statusPage, type SiteStatus } from '~/utils/siteStatus'

const state = useState<SiteStatus>('site-status', () => useRequestEvent()?.context.siteStatus)
const { settings, error } = useStoreSettings()
const contact = computed(() => whatsAppLink(settings.value.whatsapp_number))
const launch = computed(() => state.value.mode === 'prelaunch')
const schedule = computed(() => state.value.expectedAt && new Date(state.value.expectedAt).toLocaleString('id-ID', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta',
}))
const busy = ref(false)
const feedback = ref('')
useHead(() => ({
  title: state.value.title, meta: [{ name: 'robots', content: 'noindex, nofollow' }],
}))

async function check(manual = false) {
  if (busy.value || document.hidden) return
  busy.value = true
  try {
    const next = await $fetch<SiteStatus>('/api/status-toko', { retry: 0 })
    if (next.mode !== state.value.mode) {
      window.location.replace(statusPage(next.mode))
      return
    }
    state.value = next
    if (manual) feedback.value = 'Toko belum dibuka. Halaman ini akan diperbarui otomatis.'
  } catch {
    feedback.value = 'Belum bisa memeriksa status. Kami akan mencoba lagi.'
  } finally { busy.value = false }
}
let timer: ReturnType<typeof setInterval>
const refresh = () => check()
onMounted(() => {
  timer = setInterval(refresh, 10000)
  document.addEventListener('visibilitychange', refresh)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', refresh)
})
</script>

<template>
  <main class="welcome">
    <article class="panel flow !gap-5 text-center">
      <img src="/icon.png" alt="" width="68" height="68" class="mx-auto rounded-2xl" />
      <div class="eyebrow">{{ settings.brand_name || 'HappyBouquet' }} · {{ launch ? 'Segera hadir' : 'Pemeliharaan' }}</div>
      <h1 class="display">{{ state.title }}</h1>
      <p class="whitespace-pre-line leading-7 text-muted">{{ state.message }}</p>
      <div v-if="schedule" class="notice flow !gap-1">
        <span class="text-sm">{{ launch ? 'Rencana pembukaan' : 'Perkiraan selesai' }}</span>
        <time :datetime="state.expectedAt || undefined" class="font-bold text-ink">{{ schedule }} WIB</time>
      </div>
      <div class="row justify-center">
        <button class="btn btn-gold" :disabled="busy" @click="check(true)">
          <Icon name="ph:arrows-clockwise" /> Periksa status
        </button>
        <a v-if="!error && contact" class="btn btn-outline" :href="contact">
          <Icon name="ph:whatsapp-logo" /> Hubungi toko
        </a>
      </div>
      <p class="text-sm text-muted" role="status">{{ feedback || 'Halaman ini diperbarui otomatis saat toko dibuka.' }}</p>
    </article>
  </main>
</template>

<style scoped>
.welcome { display: grid; min-height: 100dvh; place-items: center; padding: 1rem; background: radial-gradient(ellipse at top, var(--hb-linen), var(--hb-ivory)); }
article { width: min(100%, 42rem); padding: clamp(1.5rem, 5vw, 3.5rem); overflow-wrap: anywhere; border-top: 4px solid var(--hb-gold); }
</style>
