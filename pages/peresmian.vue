<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ title: 'Peresmian toko', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const allowed = useState('ceremony-access', () => useRequestEvent()?.context.canLaunch === true)
if (!allowed.value) throw createError({ statusCode: 404 })
const { settings } = useStoreSettings()
const confirmed = ref(false)
const phase = ref<'idle' | 'pending' | 'cutting' | 'split' | 'failed'>('idle')
const preview = ref(false)
const idle = computed(() => phase.value === 'idle')
const split = computed(() => phase.value === 'split')
const status = computed(() => {
  if (preview.value) return 'Pratinjau animasi · Status toko tetap sama'
  if (phase.value === 'pending') return 'Mengonfirmasi pembukaan toko…'
  if (phase.value === 'cutting') return 'Menggunting pita…'
  if (split.value) return 'Selamat merayakan pembukaan toko Anda.'
  if (phase.value === 'failed') return ''
  return confirmed.value ? 'Seret gunting ke atas atau tekan tombol untuk membuka toko.' : 'Setelah pita dipotong, pengunjung bisa langsung berbelanja.'
})

const rehearsal = ref<HTMLButtonElement>()
const request = new AbortController()
let timer: ReturnType<typeof setTimeout>
function celebrate() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  phase.value = 'cutting'
  timer = setTimeout(() => {
    phase.value = 'split'
    timer = setTimeout(() => {
      if (!preview.value) {
        window.location.replace('/')
        return
      }
      phase.value = 'idle'
      preview.value = false
      nextTick(() => rehearsal.value?.focus({ preventScroll: true }))
    }, reduced ? 2600 : 3800)
  }, reduced ? 0 : 500)
}
function rehearse() {
  if (!idle.value) return
  confirmed.value = false
  preview.value = true
  celebrate()
}
async function cut() {
  if (!confirmed.value || !idle.value) return
  phase.value = 'pending'
  try {
    const result = await $fetch('/api/buka-toko', {
      method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest' }, retry: 0, signal: request.signal,
    })
    if (request.signal.aborted) return
    if (!result.opened) throw new Error()
    celebrate()
  } catch {
    phase.value = 'failed'
  }
}
onBeforeUnmount(() => {
  clearTimeout(timer)
  request.abort()
})
</script>

<template>
  <main v-if="allowed" class="ceremony">
    <svg class="ornaments" width="0" height="0" aria-hidden="true">
      <defs>
        <g id="sprig" fill="none" stroke="currentColor" stroke-width="1.1">
          <path d="M-8 238Q15 80 196 13M20 157Q24 57 131 7M75 80Q142 32 258 49M86 73Q124 38 141 -14"/>
          <path d="M29 112Q47 61 40 28Q11 59 29 112ZM64 82Q62 47 91 12Q97 49 64 82ZM117 60Q173 56 209 86Q161 88 117 60ZM6 187Q23 127 76 113Q55 157 6 187ZM98 69Q124 58 151 24Q113 20 98 69Z"/>
          <path d="M31 105L39 41M68 74L87 25M133 64L198 82M13 176L65 120M105 62L143 28M161 45Q196 21 240 29M224 47Q267 51 286 75"/>
          <circle cx="290" cy="78" r="4"/><circle cx="243" cy="28" r="3"/>
          <path d="M182 18l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="currentColor"/>
        </g>
      </defs>
    </svg>
    <div class="frame" aria-hidden="true">
      <svg v-for="i in 4" :key="i" viewBox="0 0 300 250"><use href="#sprig" /></svg>
    </div>

    <header>
      <div class="crest"><img src="/icon.png" width="82" height="82" alt="" /></div>
      <p class="eyebrow">Peresmian toko</p>
      <h1 class="display">{{ settings.brand_name || 'HappyBouquet' }}</h1>
    </header>

    <div class="scene">
      <CeremonyRibbon :enabled="idle && confirmed" :busy="phase === 'pending'"
        :cutting="phase === 'cutting' || split" :split="split" @cut="cut" />
      <div v-if="split" class="reveal" role="status">
        <div class="medallion" aria-hidden="true"><img src="/icon.png" alt="" width="96" height="96" /></div>
        <h2 class="display">{{ preview ? 'Simulasi selesai' : 'Toko resmi dibuka' }}</h2>
      </div>
    </div>

    <div class="actions">
      <p v-if="phase === 'failed'" role="alert" class="notice">
        Pembukaan belum dapat dikonfirmasi. Periksa status di panel sebelum membuka kembali layar peresmian.
      </p>
      <p v-else role="status" class="message">{{ status }}</p>
      <template v-if="idle">
        <label class="consent">
          <input v-model="confirmed" type="checkbox" />
          Saya siap membuka toko untuk publik.
        </label>
        <div class="controls">
          <button type="button" class="btn btn-gold" :disabled="!confirmed" @click="cut">
            <Icon name="ph:scissors" aria-hidden="true" /> Gunting pita dan buka toko
          </button>
          <button ref="rehearsal" type="button" class="btn preview" @click="rehearse">
            <Icon name="ph:play" aria-hidden="true" /> Pratinjau animasi
          </button>
        </div>
      </template>
      <a v-else-if="split && !preview" class="btn btn-gold mt-6" href="/">Masuk ke toko</a>
      <span v-else-if="phase === 'pending'" class="spinner" aria-hidden="true" />
    </div>
    <p class="signature"><Icon name="ph:lock-key" aria-hidden="true" /> Khusus admin</p>
  </main>
</template>

<style scoped>
.ceremony {
  min-height: 100svh; min-height: 100dvh;
  position: relative; isolation: isolate; overflow: hidden;
  display: grid; grid-template-columns: minmax(0, 1fr); align-content: center;
  padding-block: clamp(2.5rem, 6svh, 5rem) 4.5rem;
  text-align: center; color: var(--hb-ivory);
  background: radial-gradient(ellipse at 50% 40%, #393123, var(--hb-obsidian) 59%, #111110);
}
.ornaments { position: absolute; }
.frame {
  position: absolute; z-index: -1; inset: clamp(10px, 2.1vw, 28px); pointer-events: none;
  border: 1px solid #d4af3742;
  background: radial-gradient(ellipse 52% 62% at 50% 0%, #f6e29109, transparent);
}
.frame svg { position: absolute; width: clamp(86px, 22vw, 360px); color: #d9b85b80; }
.frame svg:nth-child(1) { top: 0; left: 0; }
.frame svg:nth-child(2) { top: 0; right: 0; transform: scaleX(-1); }
.frame svg:nth-child(3) { bottom: 0; left: 0; transform: scaleY(-1); }
.frame svg:nth-child(4) { bottom: 0; right: 0; transform: scale(-1); }
.crest, .consent, .controls, .signature, .medallion { display: flex; align-items: center; justify-content: center; }
.crest { gap: .9rem; }
.crest img { mix-blend-mode: lighten; width: clamp(56px, 9svh, 94px); }
.crest::before, .crest::after {
  content: ''; width: 5rem; height: 1px; background: linear-gradient(90deg, transparent, var(--hb-gold));
}
.crest::after { transform: rotate(180deg); }
.eyebrow { color: var(--hb-gold-light); letter-spacing: .27em; margin-block: .25rem .75rem; }
h1.display { font-size: clamp(2rem, 5.6vw, 5rem); padding-inline: 1.5rem; }
.scene { position: relative; margin-block: clamp(.5rem, 2svh, 1.75rem); }
.reveal {
  position: absolute; inset: 0; display: grid; align-content: center; justify-items: center;
  gap: 1rem; color: var(--hb-gold-light); padding-inline: 1.5rem;
}
.medallion {
  width: clamp(66px, 12svh, 116px); aspect-ratio: 1; border-radius: 50%; overflow: hidden;
  border: 2px solid var(--hb-gold); background: #181818;
  box-shadow: 0 0 0 6px #181818, 0 0 0 7px #d4af3780, 0 0 74px #d4af3760;
}
.medallion img { width: 80%; }
.actions { padding: 0 1.5rem; min-height: 10.25rem; width: min(100%, 42rem); justify-self: center; }
.message { color: #e7ddca; text-wrap: balance; }
.consent { gap: .7rem; min-height: 48px; margin-block: .5rem 1rem; cursor: pointer; }
.consent input { width: 1.3rem; height: 1.3rem; accent-color: var(--hb-gold); flex: none; }
.controls { gap: .875rem; flex-wrap: wrap; }
.controls .btn { min-height: 52px; }
.preview { background: transparent; border-color: #b59858; color: var(--hb-gold-light); }
.preview:hover { background: #d4af371a; }
.signature {
  position: absolute; inset-inline: 0; bottom: clamp(1.5rem, 4.5svh, 3rem);
  gap: .5rem; font-size: .75rem; font-weight: 600; color: #cec2a9; letter-spacing: .08em;
}
.spinner { display: inline-block; margin-top: 1.5rem; width: 28px; height: 28px; border: 2px solid #fff4; border-top-color: var(--hb-gold); border-radius: 50%; }
@media (max-width: 40rem) {
  .actions { min-height: 15.5rem; }
  .ceremony { padding-block: 2rem 3.75rem; }
  .controls { flex-direction: column; gap: .5rem; }
  .controls .btn { width: min(100%, 22rem); }
  .consent { text-align: left; }
  .signature { bottom: 1.4rem; }
}
@media (max-height: 670px) {
  .crest img { width: 48px; }
  .actions { min-height: 14rem; }
  .consent { margin-block: .25rem .5rem; }
  .ceremony { padding-block: 1.75rem 3.5rem; }
  .eyebrow { margin-block: 0 .4rem; }
  h1.display { font-size: clamp(1.8rem, 5vw, 2.65rem); }
}
@media (prefers-reduced-motion: no-preference) {
  .reveal { animation: reveal .85s .46s cubic-bezier(.2,.85,.26,1) backwards; }
  .spinner { animation: spin 1s linear infinite; }
}
@keyframes reveal { from { transform: translateY(18px) scale(.84); opacity: 0; } }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
