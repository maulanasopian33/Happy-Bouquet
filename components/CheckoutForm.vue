<script setup lang="ts">
import { computePaymentSummary } from '~/utils/payment'
import { sharedCartSchedule, type CheckoutDetails } from '~/utils/checkout'

const cart = useCartStore()
const {
  settings,
  waHref,
  shippingOptions,
  paymentMethods,
  bankAccounts,
  error: settingsError,
  refresh: reloadSettings,
} = useStoreSettings()
const { trackAction, getSessionId } = useAnalytics()
const api = useRuntimeConfig().public.apiUrl
type CheckoutReceipt = {
  number: string
  url: string
  total: number
  subtotal: number
  shippingCost: number
  amountDueNow: number
  remainingAmount: number
  channel: CheckoutDetails['channel']
  token?: string
  discount?: number
  reservationExpiresAt?: string
}
type StoredCheckoutReceipt = Omit<CheckoutReceipt, 'url'> & { savedAt: number }
const channel = ref<CheckoutDetails['channel']>('Web')
const web = computed(() => channel.value === 'Web')
const step = ref(1)
const steps = ['Kontak dan pengiriman', 'Pembayaran dan konfirmasi']
const sending = ref(false)
const result = ref<CheckoutReceipt>()
const receiptWarning = ref('')
const notice = ref('')
const errors = ref<Record<string, string>>({})
const checkoutAttemptKey = 'happybouquet-checkout-attempt'
const receiptStorageKey = 'happybouquet-checkout-receipt'
const receiptRetentionMs = 7 * 24 * 60 * 60 * 1000
const volatileAttempt = ref<{ fingerprint: string; key: string }>()
const attemptStorageUnavailable = ref(false)
const gift = ref(false)
const recipient = reactive({ name: '', phone: '' })
const reminders = ref(false)
const promo = ref('')
const heading = ref<HTMLElement>()
const lastNumber = ref('')
const quote = ref<{
  version: string; subtotal_price: number; total_price: number; amount_due_now: number; remaining_amount: number
  discount: number; items: { name: string; price: number; qty: number; variants: Record<string,string> }[]
}>()
const rules = computed(() => {
  try { return JSON.parse(settings.value.delivery_rules || '{}') || {} } catch { return {} }
})
const availableSlots = computed(() => deliverySlots.filter(s => !rules.value.disabled?.includes(s)))
const leadDays = computed(() => Math.max(1, ...cart.items.map(i => i.leadDays || 1)))
const minDate = computed(() => {
  const now = new Date(Date.now() + 7 * 3600000).toISOString().slice(11,16)
  return earliestDate(leadDays.value + (rules.value.cutoff && now >= rules.value.cutoff ? 1 : 0))
})
const readable = (day:string) => new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'full', timeZone:'Asia/Jakarta',
}).format(new Date(day))
watch(() => cart.items.length, length => {
  if (length && result.value) {
    result.value = undefined
    step.value = 1
    quote.value = undefined
  }
})
watch(step, async () => {
  await nextTick()
  heading.value?.focus()
})
async function copyNumber() {
  if (!result.value) return
  try { await navigator.clipboard.writeText(result.value.number); receiptWarning.value = 'Nomor disalin.' }
  catch { receiptWarning.value = 'Pilih nomor pesanan di atas dan salin secara manual.' }
}
const cartSchedule = computed(() => sharedCartSchedule(cart.items))
const scheduleConflict = computed(() => cartSchedule.value.conflict)
const scheduleEdited = ref(false)
const form = reactive({ name: '', phone: '', address: '', date: '', slot: '' })
watch(
  cartSchedule,
  ({ schedule }) => {
    if (scheduleEdited.value) return
    form.date = schedule?.date || ''
    form.slot = schedule?.slot || ''
  },
  { immediate: true }
)
watch(
  () => [form.date, form.slot],
  () => {
    scheduleEdited.value = true
  }
)
const courier = ref<number>()
const paymentId = ref('')
const bank = ref('')
const shipping = computed(() =>
  web.value ? shippingOptions.value.find((s) => s.id === courier.value) : undefined
)
const payment = computed(() =>
  web.value
    ? paymentMethods.value.find((p) => p.id === paymentId.value)
    : { name: 'Pembayaran penuh', rate: 1, id: 'full_payment' }
)
watchEffect(() => {
  if (!shippingOptions.value.some((s) => s.id === courier.value)) courier.value = shippingOptions.value[0]?.id
  if (!paymentMethods.value.some((p) => p.id === paymentId.value))
    paymentId.value = paymentMethods.value[0]?.id || ''
})
watch([() => cart.items, paymentId, channel, courier, promo, form, recipient, gift], () => { quote.value = undefined }, { deep: true })
const total = computed(() => quote.value?.total_price ?? (cart.totalPrice + (shipping.value?.cost || 0)))
const summary = computed(() => quote.value
  ? { amountToPay: quote.value.amount_due_now, remainingAmount: quote.value.remaining_amount }
  : computePaymentSummary(total.value, payment.value || null))
const lines = computed(() =>
  cart.items.map((row,n) => {
    const item = quote.value?.items[n]
    const i = item ? {...row, name:item.name, variants:item.variants} : row
    return [i.name + ' × ' + i.quantity, ...Object.values(i.variants || {}), i.greeting && '“' + i.greeting + '”']
      .filter(Boolean)
      .join(' • ')
  })
)
const webBlocked = computed(() => web.value && (!!settingsError.value || !shipping.value || !payment.value))

function trackingUrl(number: string) {
  return location.origin + '/lacak-pesanan?order=' + number
}

function receiptWhatsAppUrl(number: string) {
  return waHref(
    'Halo HappyBouquet, saya ingin mengonfirmasi pesanan ' +
      number +
      '.\nLacak pesanan: ' +
      trackingUrl(number)
  )
}

function formatReservationDeadline(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return ''
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value))
}

function storeReceipt(receipt: CheckoutReceipt) {
  const stored: StoredCheckoutReceipt = {
    number: receipt.number,
    token: receipt.token,
    discount: receipt.discount,
    total: receipt.total,
    subtotal: receipt.subtotal,
    shippingCost: receipt.shippingCost,
    amountDueNow: receipt.amountDueNow,
    remainingAmount: receipt.remainingAmount,
    channel: receipt.channel,
    reservationExpiresAt: receipt.reservationExpiresAt,
    savedAt: Date.now(),
  }
  try {
    localStorage.setItem(receiptStorageKey, JSON.stringify(stored))
    rememberProof(localStorage,stored)
    try {
      sessionStorage.removeItem(receiptStorageKey)
    } catch {
      receiptWarning.value = 'Bukti tersimpan di perangkat, tetapi tidak dapat dihapus dari sesi browser.'
    }
    return true
  } catch {
    try {
      sessionStorage.setItem(receiptStorageKey, JSON.stringify(stored))
      rememberProof(sessionStorage,stored)
    } catch {
      return false
    }
    return false
  }
}

function clearCheckoutAttempt() {
  volatileAttempt.value = undefined
  try {
    sessionStorage.removeItem(checkoutAttemptKey)
  } catch {
    attemptStorageUnavailable.value = true
  }
  try {
    localStorage.removeItem(checkoutAttemptKey)
  } catch {
    attemptStorageUnavailable.value = true
  }
}

onMounted(() => {
  try {
    let raw: string | null = null
    let restoredFromSession = false
    try {
      raw = localStorage.getItem(receiptStorageKey)
    } catch {
      raw = null
    }
    if (!raw) {
      try {
        raw = sessionStorage.getItem(receiptStorageKey)
        restoredFromSession = !!raw
      } catch {
        raw = null
      }
    }
    if (!raw) return
    const saved = JSON.parse(raw) as Partial<StoredCheckoutReceipt> & { url?: string }
    const savedAt = Number(saved.savedAt || Date.now())
    if (Date.now() - savedAt > receiptRetentionMs || savedAt > Date.now()) {
      try {
        localStorage.removeItem(receiptStorageKey)
      } catch {
        sessionStorage.removeItem(receiptStorageKey)
      }
      return
    }
    if (
      typeof saved.number === 'string' &&
      orderPattern.test(saved.number) &&
      Number.isFinite(saved.total) &&
      Number.isFinite(saved.subtotal) &&
      Number.isFinite(saved.shippingCost) &&
      Number.isFinite(saved.amountDueNow) &&
      Number.isFinite(saved.remainingAmount) &&
      (saved.channel === 'Web' || saved.channel === 'WhatsApp')
    ) {
      lastNumber.value = saved.number
      if (cart.items.length) return
      result.value = {
        token: saved.token,
        discount: saved.discount,
        number: saved.number,
        url: receiptWhatsAppUrl(saved.number),
        total: Number(saved.total),
        subtotal: Number(saved.subtotal),
        shippingCost: Number(saved.shippingCost),
        amountDueNow: Number(saved.amountDueNow),
        remainingAmount: Number(saved.remainingAmount),
        channel: saved.channel,
        reservationExpiresAt:
          typeof saved.reservationExpiresAt === 'string' ? saved.reservationExpiresAt : undefined,
      }
      if (restoredFromSession) {
        sessionStorage.removeItem(receiptStorageKey)
        receiptWarning.value = 'Bukti lama dipulihkan dari sesi browser. Catat nomor pesanan agar tetap dapat dilacak.'
      }
    } else {
      localStorage.removeItem(receiptStorageKey)
      sessionStorage.removeItem(receiptStorageKey)
    }
  } catch {
    notice.value = 'Bukti lokal tidak dapat dibuka. Gunakan nomor pesanan di halaman pelacakan.'
  }
})

async function getIdempotencyKey(payload: ReturnType<typeof orderPayload>) {
  const browserCrypto = globalThis.crypto
  if (!browserCrypto?.getRandomValues) throw new Error('checkout_crypto_unavailable')
  const serialized = JSON.stringify(payload)
  let fingerprint = ''
  if (browserCrypto.subtle) {
    const encoded = new TextEncoder().encode(serialized)
    const digest = await browserCrypto.subtle.digest('SHA-256', encoded)
    fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }

  const readAttempt = (storage: Storage) => {
    try {
      const saved = storage.getItem(checkoutAttemptKey)
      if (!saved) return undefined
      const attempt = JSON.parse(saved) as { fingerprint?: string; key?: string }
      return attempt.fingerprint === fingerprint && attempt.key && attempt.key.length <= 64
        ? attempt.key
        : undefined
    } catch {
      return undefined
    }
  }
  if (fingerprint) {
    let savedSessionKey: string | undefined
    let savedLegacyKey: string | undefined
    try {
      savedSessionKey = readAttempt(sessionStorage)
    } catch {
      attemptStorageUnavailable.value = true
    }
    if (savedSessionKey) return savedSessionKey
    try {
      savedLegacyKey = readAttempt(localStorage)
    } catch {
      attemptStorageUnavailable.value = true
    }
    if (savedLegacyKey) {
      try {
        sessionStorage.setItem(checkoutAttemptKey, JSON.stringify({ fingerprint, key: savedLegacyKey }))
      } catch {
        attemptStorageUnavailable.value = true
      }
      return savedLegacyKey
    }
  }
  if (volatileAttempt.value?.fingerprint === (fingerprint || serialized)) return volatileAttempt.value.key

  const key = browserCrypto.randomUUID
    ? browserCrypto.randomUUID()
    : Array.from(browserCrypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
  volatileAttempt.value = { fingerprint: fingerprint || serialized, key }
  if (fingerprint) {
    try {
      sessionStorage.setItem(checkoutAttemptKey, JSON.stringify({ fingerprint, key }))
    } catch {
      attemptStorageUnavailable.value = true
    }
  } else {
    attemptStorageUnavailable.value = true
  }
  return key
}

function switchChannel(value: CheckoutDetails['channel']) {
  channel.value = value
  step.value = 1
  notice.value = ''
  errors.value = {}
}
function validate() {
  const issues: Record<string, string> = {}
  if (form.name.trim().length < 2) issues.name = 'Masukkan nama minimal dua karakter.'
  if (!validPhone(form.phone)) issues.phone = 'Masukkan nomor WhatsApp Indonesia yang valid.'
  if (web.value && !shipping.value?.pickup && !form.address.trim()) issues.address = 'Masukkan alamat lengkap untuk pengiriman.'
  if (web.value && gift.value && (recipient.name.trim().length < 2 || !validPhone(recipient.phone))) {
    issues.recipient = 'Lengkapi nama dan nomor WhatsApp penerima.'
  }
  const earliest = minDate.value
  const needsSchedule = web.value || scheduleConflict.value
  if (needsSchedule && (!form.date || form.date < earliest)) issues.date = 'Pilih tanggal mulai ' + readable(earliest) + '.'
  if (needsSchedule && rules.value.holidays?.includes(form.date)) issues.date = 'Toko libur, pilih tanggal lain.'
  if (needsSchedule && !availableSlots.value.includes(form.slot)) issues.slot = 'Pilih waktu pengiriman.'
  errors.value = issues
  if (Object.keys(issues).length) {
    trackAction('checkout_validation', { fields:Object.keys(issues) })
    step.value = 1
    nextTick(() => document.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
    return false
  }
  return true
}
function previousStep() {
  step.value--
  notice.value = ''
}

async function submit() {
  if (sending.value || result.value || !cart.items.length) return
  notice.value = ''
  if (!validate()) return
  if (webBlocked.value || !payment.value) return
  sending.value = true
  try {
    const payload = orderPayload(cart.items, {
      ...form,
      channel: channel.value,
      shipping: shipping.value,
      payment: payment.value,
      address: web.value && !shipping.value?.pickup ? form.address : '',
      date: web.value || (form.date >= minDate.value && form.slot) ? form.date : '',
      recipient: web.value && gift.value ? { name: recipient.name.trim(), phone: cleanPhone(recipient.phone) } : undefined,
      reminders: reminders.value,
      promo: web.value ? promo.value : '',
      bank: web.value ? bank.value : '',
    })
    const submitted = JSON.stringify(cart.items)
    if (!quote.value || (web.value && step.value === 1)) {
      const estimate = await $fetch<{ data: NonNullable<typeof quote.value> }>(api + '/orders/quote', {
        method: 'POST', body: payload, retry: 0, timeout: 12000, headers: { 'X-Requested-With':'XMLHttpRequest' },
      })
      if (submitted !== JSON.stringify(cart.items)) {
        notice.value = 'Keranjang berubah. Periksa ulang pesanan.'
        return
      }
      quote.value = estimate.data
      const changed = estimate.data.items.some((i,n) => i.price !== cart.items[n]?.price || i.name !== cart.items[n]?.name)
      if (changed) notice.value = 'Harga atau produk berubah. Periksa ringkasan terbaru sebelum menyetujui.'
      if (web.value || changed) {
        step.value = web.value ? 2 : 1
        trackAction('checkout_review', { channel: payload.channel })
        return
      }
    }
    const idempotencyKey = await getIdempotencyKey(payload)
    const response = await $fetch<{
      data: {
        token?: string
        discount?: number
        status: string
        order_number: string
        subtotal_price: number
        shipping_cost: number
        total_price: number
        amount_due_now: number
        remaining_amount: number
        reservation_expires_at?: string | null
        items: Array<{ name: string; qty: number; price: number }>
      }
    }>(api + '/orders/public', {
      method: 'POST',
      body: { ...payload, analytics_session:getSessionId(), quote_version: quote.value.version, idempotency_key: idempotencyKey },
      headers: {
        'Idempotency-Key': idempotencyKey,
        'X-Requested-With': 'XMLHttpRequest',
      },
      retry: 0,
      timeout: 20000,
    })
    const number = response.data?.order_number
    if (
      typeof number !== 'string' ||
      !orderPattern.test(number) ||
      !Number.isFinite(Number(response.data.total_price)) ||
      !Number.isFinite(Number(response.data.subtotal_price)) ||
      !Number.isFinite(Number(response.data.shipping_cost)) ||
      !Number.isFinite(Number(response.data.amount_due_now)) ||
      !Number.isFinite(Number(response.data.remaining_amount)) ||
      !Array.isArray(response.data.items)
    ) {
      throw new Error('Respons pesanan dari API tidak lengkap')
    }
    if (response.data.status === 'cancelled') {
      clearCheckoutAttempt()
      notice.value = 'Reservasi dibatalkan, buat pesanan baru.'
      return
    }
    const amount = Number(response.data.total_price)
    const tracking = trackingUrl(number)
    const url = waHref(orderMessage(payload, number, amount, tracking, response.data.items))
    const receipt: CheckoutReceipt = {
      number,
      token: response.data.token,
      discount: response.data.discount,
      url,
      total: amount,
      subtotal: Number(response.data.subtotal_price),
      shippingCost: Number(response.data.shipping_cost),
      amountDueNow: Number(response.data.amount_due_now),
      remainingAmount: Number(response.data.remaining_amount),
      channel: channel.value,
      reservationExpiresAt: response.data.reservation_expires_at || undefined,
    }
    lastNumber.value = number
    result.value = receipt
    if (submitted === JSON.stringify(cart.items)) cart.clearCart()
    if (!storeReceipt(receipt)) {
      receiptWarning.value = 'Pesanan sudah tercatat, tetapi bukti hanya tersedia selama tab ini terbuka. Catat nomor pesanan.'
    }
    if (attemptStorageUnavailable.value) {
      receiptWarning.value = 'Penyimpanan browser terbatas. Catat nomor pesanan untuk berjaga-jaga.'
    }
    clearCheckoutAttempt()
    window.scrollTo({ top: 0 })
    trackAction('checkout_complete', { channel: payload.channel })
  } catch (error: unknown) {
    const e: { message?: unknown; statusCode?: unknown; data?: { message?: unknown } } =
      typeof error === 'object' && error !== null
        ? (error as { message?: unknown; statusCode?: unknown; data?: { message?: unknown } })
        : {}
    const serverMessage = typeof e.data?.message === 'string' ? e.data.message : ''
    const statusCode = typeof e.statusCode === 'number' ? e.statusCode : undefined
    if (statusCode === 409 || statusCode === 422) {
      quote.value = undefined
      step.value = 1
    }
    trackAction('checkout_error', { status:statusCode || 0 })
    notice.value =
      e.message === 'checkout_crypto_unavailable'
        ? 'Browser ini belum mendukung keamanan checkout. Perbarui browser atau hubungi admin.'
        : statusCode === 429
          ? 'Terlalu banyak percobaan. Tunggu beberapa menit sebelum mencoba lagi.'
          : statusCode === 409
            ? serverMessage || 'Stok atau pilihan produk berubah. Periksa keranjang sebelum mencoba lagi.'
            : statusCode === 422
              ? serverMessage || 'Data pesanan belum diterima. Periksa kembali isian Anda.'
              : serverMessage ||
                'Koneksi terputus dan status pesanan belum pasti. Coba kembali; sistem memakai kunci yang sama agar pesanan tidak ganda.'
  } finally {
    sending.value = false
  }
}
</script>
<template>
  <section v-if="result" class="panel empty max-w-2xl mx-auto">
    <Icon name="ph:check-circle" class="text-sage text-6xl" />
    <h1 class="display">Pesanan diterima</h1>
    <strong class="price text-2xl">{{ result.number }}</strong>
    <button class="link" @click="copyNumber">Salin nomor</button>
    <NuxtLink class="link" to="/products">Pesan lagi</NuxtLink>
    <p v-if="result.discount">Diskon {{ money(result.discount) }}</p>
    <p>Subtotal produk {{ money(result.subtotal) }}</p>
    <p v-if="result.channel === 'Web'">
      Ongkir sementara {{ money(result.shippingCost) }} (akan dikonfirmasi admin).
    </p>
    <p>Estimasi total {{ money(result.total) }}{{ result.channel === 'Web' ? '' : ' sebelum ongkir' }}.</p>
    <p v-if="result.remainingAmount > 0">
      Perkiraan DP {{ money(result.amountDueNow) }} • Sisa {{ money(result.remainingAmount) }}.
    </p>
    <p v-if="result.reservationExpiresAt">
      Stok ditahan sampai {{ formatReservationDeadline(result.reservationExpiresAt) }} WIB.
    </p>
    <p v-if="!receiptWarning" class="text-sm text-muted">Bukti pesanan tersimpan di perangkat selama 7 hari.</p>
    <p v-if="receiptWarning" role="alert" class="error-text">{{ receiptWarning }}</p>
    <p>
      Konfirmasikan pembayaran dan biaya akhir melalui WhatsApp.
    </p>
    <a
      class="btn btn-wa"
      :href="result.url"
      target="_blank"
      rel="noopener"
      @click="trackAction('checkout_whatsapp_click', { channel: result.channel })"
      ><Icon name="ph:whatsapp-logo" />Konfirmasi di WhatsApp</a
    >
    <NuxtLink class="btn btn-outline" :to="{ path: '/lacak-pesanan', query: { order: result.number } }"
      >Lacak pesanan</NuxtLink
    >
  </section>
  <section v-else-if="!cart.items.length" class="empty">
    <h1>Keranjang kosong</h1>
    <NuxtLink class="btn" to="/products">Pilih buket</NuxtLink>
  </section>
  <template v-else>
    <h1 class="display">Checkout tanpa daftar akun</h1>
    <NuxtLink v-if="lastNumber" class="link" :to="{path:'/lacak-pesanan', query:{order:lastNumber}}">Lihat pesanan sebelumnya {{ lastNumber }}</NuxtLink>
    <div class="row my-6">
      <button class="chip" :aria-pressed="web" :disabled="sending" @click="switchChannel('Web')">
        Pesan di web
      </button>
      <button class="chip" :aria-pressed="!web" :disabled="sending" @click="switchChannel('WhatsApp')">
        <Icon name="ph:whatsapp-logo" />Pesan via WA
      </button>
    </div>
    <div class="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
      <form class="panel flow" novalidate @submit.prevent="submit">
        <fieldset :disabled="sending" class="flow">
          <p v-if="web" class="eyebrow">Langkah {{ step }} dari 2</p>
          <h2 ref="heading" tabindex="-1" class="scroll-mt-32">{{ web ? steps[step - 1] : 'Lanjutkan di WhatsApp' }}</h2>
          <p v-if="webBlocked" role="status" class="notice">Pengiriman atau pembayaran Web belum tersedia. Anda dapat menggunakan WhatsApp.</p>
          <template v-if="step === 1">
            <p v-if="!web" class="text-muted">
              Kami akan membuat nomor pesanan. Alamat, jadwal, dan ongkir bisa Anda sepakati dengan admin saat
              chat.
            </p>
            <label class="field"
              >Nama lengkap
              <input
                v-model="form.name"
                autocomplete="name"
                maxlength="255"
                class="input"
                :aria-invalid="!!errors.name"
                :aria-describedby="errors.name ? 'checkout-name-error' : undefined"
              />
              <span v-if="errors.name" id="checkout-name-error" class="error-text">{{ errors.name }}</span>
            </label>
            <label class="field"
              >Nomor WhatsApp
              <input
                v-model="form.phone"
                autocomplete="tel"
                type="tel"
                maxlength="30"
                class="input"
                placeholder="08…"
                :aria-invalid="!!errors.phone"
                :aria-describedby="errors.phone ? 'checkout-phone-error' : undefined"
              />
              <span v-if="errors.phone" id="checkout-phone-error" class="error-text">{{ errors.phone }}</span>
            </label>
            <template v-if="web">
                          <p v-if="scheduleConflict" class="notice" role="status">
              Jadwal beberapa produk berbeda. Pilih satu tanggal dan waktu untuk seluruh pesanan, atau pisahkan
              pesanan.
            </p>
            <label class="field"
              >Pengiriman<select v-model="courier" class="input">
                <option v-for="s in shippingOptions" :key="s.id" :value="s.id">
                  {{ s.pickup ? "Ambil di toko" : s.name }} {{ s.zone }} • {{ money(s.cost) }}
                </option>
              </select></label
            >
            <p v-if="shipping?.description" class="text-muted">{{ shipping.description }}</p>

              <label class="row"><input v-model="gift" type="checkbox" class="size-5" /> Kirim sebagai hadiah</label>
              <template v-if="gift">
                <label class="field">Nama penerima<input v-model="recipient.name" class="input" maxlength="100" :aria-invalid="!!errors.recipient" /></label>
                <label class="field">WhatsApp penerima<input v-model="recipient.phone" class="input" type="tel" :aria-invalid="!!errors.recipient" /></label>
                <span v-if="errors.recipient" class="error-text" role="alert">{{ errors.recipient }}</span>
              </template>
              <label v-if="!shipping?.pickup" class="field"
                >Alamat pengiriman
                <textarea
                  v-model="form.address"
                  autocomplete="street-address"
                  maxlength="500"
                  rows="3"
                  class="input"
                  :aria-invalid="!!errors.address"
                  :aria-describedby="errors.address ? 'checkout-address-error' : undefined"
                />
                <span v-if="errors.address" id="checkout-address-error" class="error-text">{{ errors.address }}</span>
              </label>
              <label class="field"
                >Tanggal pengiriman
                <input
                  v-model="form.date"
                  class="input"
                  type="date"
                  :min="minDate"
                  :aria-invalid="!!errors.date"
                  :aria-describedby="errors.date ? 'checkout-date-error' : undefined"
                />
                <span v-if="errors.date" id="checkout-date-error" class="error-text">{{ errors.date }}</span>
              </label>
              <label class="field"
                >Slot waktu (WIB)
                <select
                  v-model="form.slot"
                  class="input"
                  :aria-invalid="!!errors.slot"
                  :aria-describedby="errors.slot ? 'checkout-slot-error' : undefined"
                >
                  <option value="">Pilih waktu</option>
                  <option v-for="s in availableSlots" :key="s">{{ s }}</option>
                </select>
                <span v-if="errors.slot" id="checkout-slot-error" class="error-text">{{ errors.slot }}</span>
              </label>
              <p class="text-sm text-muted">
                Satu jadwal untuk semua produk, paling cepat {{ readable(minDate) }}. Admin akan mengonfirmasi ketersediaan
                waktu.
              </p>
              <label class="field">Kode promo (opsional)<input v-model="promo" maxlength="64" class="input" /></label>
            </template>
            <div v-else class="notice flow">
              <strong>Pratinjau pesan</strong>
              <p>Halo HappyBouquet, saya ingin mengonfirmasi pesanan berikut.</p>
              <p v-for="(line, i) in lines" :key="i">{{ line }}</p>
              <p v-if="form.date && form.slot">Jadwal {{ form.date ? readable(form.date) : '' }} • {{ form.slot }} WIB</p>
              <p v-else-if="scheduleConflict">Pilih satu jadwal untuk seluruh pesanan.</p>
              <p v-else>Jadwal akan disepakati dengan admin.</p>
              <p>Subtotal {{ money(total) }}</p>
            </div>
            <div v-if="!web && scheduleConflict" class="notice flow">
              <strong>Jadwal produk berbeda</strong>
              <p>Pilih satu jadwal untuk seluruh pesanan, atau pisahkan pesanan agar jadwalnya tidak berubah.</p>
              <label class="field"
                >Tanggal pengiriman
                <input
                  v-model="form.date"
                  class="input"
                  type="date"
                  :min="minDate"
                  :aria-invalid="!!errors.date"
                  :aria-describedby="errors.date ? 'checkout-wa-date-error' : undefined"
                />
                <span v-if="errors.date" id="checkout-wa-date-error" class="error-text">{{ errors.date }}</span>
              </label>
              <label class="field"
                >Slot waktu (WIB)
                <select
                  v-model="form.slot"
                  class="input"
                  :aria-invalid="!!errors.slot"
                  :aria-describedby="errors.slot ? 'checkout-wa-slot-error' : undefined"
                >
                  <option value="">Pilih waktu</option>
                  <option v-for="s in availableSlots" :key="s">{{ s }}</option>
                </select>
                <span v-if="errors.slot" id="checkout-wa-slot-error" class="error-text">{{ errors.slot }}</span>
              </label>
            </div>
          </template>
          <template v-if="web && step === 2">
            <label class="field"
              >Pembayaran<select v-model="paymentId" class="input">
                <option v-for="p in paymentMethods" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select></label
            >
            <label v-if="bankAccounts.length" class="field"
              >Metode yang diinginkan
              <select v-model="bank" class="input">
                <option value="">Diskusikan dengan admin</option>
                <option v-for="b in bankAccounts" :key="b">{{ b }}</option>
              </select>
            </label>
            <p class="notice">Petunjuk pembayaran diberikan admin melalui WhatsApp setelah pesanan dibuat.</p>
          </template>
          <div v-if="web && step === 2" class="notice flow">
            <p>{{ form.name }} • {{ form.phone }}</p>
            <p>{{ shipping?.pickup ? 'Ambil di toko' : form.address }}</p>
            <p v-if="gift">{{ recipient.name }} • {{ recipient.phone }}</p>
            <p>{{ form.date ? readable(form.date) : '' }} • {{ form.slot }} WIB</p>
            <p>{{ shipping?.name }} • {{ payment?.name }} {{ bank }}</p>
          </div>
          <div v-if="webBlocked" class="error-text">
            Pilihan pengiriman atau pembayaran belum tersedia.
            <button type="button" class="link" @click="reloadSettings()">Coba lagi</button> atau pilih Pesan via
            WA.
          </div>
          <div v-if="notice" role="alert" class="error-text">
            {{ notice }}
            <a class="link" :href="waHref('Halo, saya butuh bantuan checkout.')" target="_blank" rel="noopener"
              >Hubungi admin</a
            >
          </div>
          <div v-if="!web || step === 2" class="notice flow">
            <label class="row"><input v-model="reminders" type="checkbox" class="size-5" /> Ingatkan saya lewat WhatsApp sebelum batas bayar</label>
            <p>Stok ditahan selama 24 jam setelah pesanan dibuat. {{ web ? 'Tunggu konfirmasi admin sebelum transfer.' : 'Ongkir belum termasuk.' }}</p>
            <p aria-live="polite">{{ quote ? 'Total' : 'Estimasi' }} {{ money(total) }}
              <span v-if="quote?.discount"> • Hemat {{ money(quote.discount) }}</span>
              <strong v-if="web"> • Bayar {{ money(summary.amountToPay) }} • Sisa {{ money(summary.remainingAmount) }}</strong>
            </p>
            <a class="link" :href="waHref('Halo, saya ingin bertanya sebelum memesan.')">Tanya admin tanpa memesan</a>
          </div>
          <div class="row">
            <button
              v-if="step > 1"
              type="button"
              class="btn btn-outline"
              @click="previousStep"
            >
              Kembali
            </button>
            <button class="btn grow" :class="{ 'btn-wa': !web }" :disabled="sending || webBlocked">
              {{
                sending
                  ? 'Memproses…'
                  : !web
                  ? 'Buat pesanan lalu lanjut ke WhatsApp'
                    : step < 2 || !quote
                      ? 'Periksa harga dan jadwal'
                      : 'Buat pesanan sekarang'
              }}
            </button>
          </div>
        </fieldset>
      </form>
      <aside class="panel flow lg:sticky lg:top-24">
        <div class="between">
          <h2 class="!text-xl">Ringkasan pesanan</h2>
          <button class="link" :disabled="sending" @click="cart.showCart()">Ubah</button>
        </div>
        <div v-for="(item, i) in cart.items" :key="item.cartItemId" class="flow !gap-1">
          <p>{{ lines[i] }}</p>
          <strong class="price">{{ money((quote?.items[i]?.price ?? item.price) * item.quantity) }}</strong>
        </div>
        <div class="between border-t border-line pt-4">
          Subtotal<span class="price">{{ money(quote?.subtotal_price ?? cart.totalPrice) }}</span>
        </div>
        <div class="between">Kartu ucapan<span class="text-sage font-bold">Gratis</span></div>
        <div class="between">
          Ongkir<span class="price">{{ shipping ? money(shipping.cost) : 'Konfirmasi admin' }}</span>
        </div>
        <div v-if="quote?.discount" class="between">Promo<span>−{{ money(quote.discount) }}</span></div>
        <div class="between text-lg">
          Estimasi total<strong class="price">{{ money(total) }}</strong>
        </div>
        <p v-if="summary.remainingAmount">
          DP {{ money(summary.amountToPay) }} • Sisa {{ money(summary.remainingAmount) }}
        </p>
        <small class="text-muted"
          >{{ settings.brand_name }} akan mengonfirmasi biaya akhir melalui WhatsApp.</small
        >
      </aside>
    </div>
  </template>
</template>
