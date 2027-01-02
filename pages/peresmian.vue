<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ title: 'Peresmian toko', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const allowed = useState('ceremony-access', () => useRequestEvent()?.context.canLaunch === true)
if (!allowed.value) throw createError({ statusCode: 404 })
const { settings } = useStoreSettings()
const confirm = ref(false)
const busy = ref(false)
const opened = ref(false)
const error = ref('')
async function cut() {
  if (!confirm.value || busy.value || opened.value) return
  busy.value = true
  try {
    const result = await $fetch('/api/buka-toko', { method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest' }, retry: 0 })
    if (!result.opened) throw new Error()
    opened.value = true
    setTimeout(() => window.location.replace('/'), 2200)
  } catch {
    error.value = 'Pembukaan belum dapat dikonfirmasi. Periksa status di panel dan buka kembali layar peresmian.'
  } finally { busy.value = false }
}
</script>

<template>
  <main v-if="allowed" class="ceremony" :class="{ opened }">
    <div class="inner flow !gap-6">
      <img class="mx-auto rounded-2xl" src="/icon.png" width="76" height="76" alt="" />
      <p class="eyebrow !text-gold">Peresmian · Khusus admin</p>
      <h1 class="display" aria-live="polite">{{ opened ? 'Toko resmi dibuka' : 'Selamat datang di ' + (settings.brand_name || 'HappyBouquet') }}</h1>
      <div class="ribbon" aria-hidden="true">
        <span class="left"></span><span class="right"></span>
        <div class="seal"><Icon name="ph:scissors" class="text-4xl" /></div>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <a v-else-if="opened" class="btn btn-gold justify-self-center" href="/">Masuk ke toko</a>
      <template v-else>
        <p>Setelah pita dipotong, seluruh pengunjung dapat berbelanja.</p>
        <label class="row min-h-12 justify-center">
          <input v-model="confirm" type="checkbox" class="size-5 accent-gold" :disabled="busy" />
          Saya siap membuka toko untuk publik.
        </label>
        <button type="button" class="btn btn-gold justify-self-center" :disabled="busy || !confirm" @click="cut">
          {{ busy ? 'Membuka toko…' : 'Gunting pita dan buka toko' }}
        </button>
      </template>
    </div>
  </main>
</template>

<style scoped>
.ceremony { display: grid; min-height: 100dvh; place-items: center; overflow: hidden; text-align: center; background: radial-gradient(ellipse at top, #393127, #181818 70%); color: var(--hb-ivory); }
.inner { width: min(100%, 48rem); padding: 2rem 1rem; overflow-wrap: anywhere; }
.ribbon { position: relative; height: 6rem; display: grid; place-items: center; }
.ribbon span { position: absolute; width: 55vw; height: 3.5rem; background: linear-gradient(#aa781d, #f8e09a 9%, #d4af37 50%, #ab751d 93%, #ffe89c); box-shadow: 0 8px 18px #0005; }
.left { right: 50%; transform-origin: left center; }
.right { left: 50%; transform-origin: right center; }
.seal { display: grid; place-items: center; width: 5rem; height: 5rem; border-radius: 50%; border: 2px solid var(--hb-gold); background: #181818; color: var(--hb-gold); position: relative; }
.opened .left { transform: translateX(-60%) rotate(24deg); }
.opened .right { transform: translateX(60%) rotate(-24deg); }
.opened .seal, .opened .ribbon span { opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .ribbon span { transition: transform 1.1s ease-in, opacity .6s .4s; }
  .seal { transition: opacity .25s; }
}
</style>
