<script setup lang="ts">
import { computed } from 'vue'
import { manualOrderPattern, orderPattern } from '../utils/checkout'

definePageMeta({ alias: ['/lacak-pesanan'] })
useSeo({ title: 'Lacak pesanan', robots: 'noindex, nofollow' })
interface Tracking {
  order_number: string
  status: string
  payment_status?: string
  total_price?: number
  shipping_cost?: number
  paid_amount?: number
  amount_due_now?: number
  remaining_amount?: number
  discount?: number
  expired?: boolean
  customer_name: string
  delivery_date?: string
  delivery_slot?: string
  items: { name: string; qty: number; product_id?:number }[]
  tracking_steps: { status: string; label: string; done: boolean }[]
}
const route = useRoute()
const api = useRuntimeConfig().public.apiUrl
const { waHref } = useStoreSettings()
const query = ref('')
const manualEmail = ref('')
const isManualOrder = computed(() => manualOrderPattern.test(query.value.trim().toUpperCase()))
const result = ref<Tracking>()
const loading = ref(false)
const message = ref('')
const proof = ref('')
const reviewItems = computed(() => {
  const items = (result.value?.items || []).filter((item):item is {product_id:number;name:string;qty:number} => !!item.product_id)
  return [...new Map(items.map(item=>[item.product_id,item])).values()]
})
async function lookup() {
  if (loading.value) return
  result.value = undefined
  message.value = ''
  const number = query.value.trim().toUpperCase()
  const manualOrder = manualOrderPattern.test(number)
  if (!orderPattern.test(number) && !manualOrder) {
    message.value = 'Periksa format nomor pesanan. Gunakan HB-... untuk pesanan online atau ORD-... untuk pesanan manual.'
    return
  }
  if (manualOrder && !manualEmail.value.trim()) {
    message.value = 'Masukkan email yang digunakan saat pesanan manual dicatat.'
    return
  }
  loading.value = true
  try {
    let token: string | undefined
    if (!manualOrder) {
      try {
        const key = 'happybouquet-checkout-receipt'
        const saved = JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || '{}')
        if (saved.number === number && Date.now() - saved.savedAt < 7 * 86400000) token = saved.token
      } catch { /* Pelacakan terbatas tetap tersedia. */ }
    }
    const url = api + '/orders/track/' + encodeURIComponent(number)
    const res = manualOrder
      ? await $fetch<{ data: Tracking }>(url, {
          method: 'POST',
          body: { email: manualEmail.value.trim() },
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
          retry: 0,
          timeout: 12000,
        })
      : await $fetch<{ data: Tracking }>(url, {
          method: token ? 'POST' : 'GET',
          body: token ? { token } : undefined,
          headers: token ? { 'X-Requested-With': 'XMLHttpRequest' } : undefined,
          retry: 0,
          timeout: 12000,
        })
    if (!res.data?.order_number) throw new Error()
    proof.value = token || ''
    result.value = res.data
  } catch (e: any) {
    message.value =
      e.statusCode === 404
        ? 'Pesanan tidak ditemukan. Periksa kembali nomor yang Anda masukkan.'
        : e.statusCode === 429
          ? 'Terlalu banyak pencarian. Coba lagi sebentar lagi.'
          : 'Status belum dapat dimuat. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
function loadQuery() {
  query.value = String(route.query.order || '').toUpperCase()
  if (manualOrderPattern.test(query.value)) {
    result.value = undefined
    message.value = 'Masukkan email yang digunakan saat pesanan manual dicatat.'
  } else if (query.value) lookup()
  else {
    result.value = undefined
    message.value = ''
  }
}
onMounted(loadQuery)
watch(() => route.query.order, loadQuery)
</script>
<template>
  <div class="wrap page !max-w-3xl flow !gap-6">
    <div class="text-center">
      <p class="eyebrow mb-3">Tanpa perlu masuk akun</p>
      <h1 class="display">Lacak pesanan</h1>
    </div>
    <form class="panel flow" @submit.prevent="lookup">
      <label class="field"
        >Nomor pesanan
        <input
          v-model="query"
          class="input tabular-nums uppercase"
          :placeholder="isManualOrder ? 'ORD-YYYYMMDD-001' : 'HB-DDMMYY-XXXX'"
          autocomplete="off"
          :aria-invalid="!!message"
          :aria-describedby="message ? 'tracking-error' : undefined"
          :disabled="loading"
        />
      </label>
      <label v-if="isManualOrder" class="field"
        >Email pelanggan
        <input
          v-model="manualEmail"
          type="email"
          class="input"
          placeholder="nama@email.com"
          autocomplete="email"
          :aria-invalid="!!message"
          :aria-describedby="message ? 'tracking-error' : undefined"
          :disabled="loading"
          required
        />
        <span class="text-sm leading-6 text-slate-600">Email ini harus sama dengan email yang dicatat admin saat membuat pesanan.</span>
      </label>
      <p v-if="message" id="tracking-error" class="error-text" role="alert">{{ message }}</p>
      <button class="btn" :disabled="loading">{{ loading ? 'Memeriksa…' : 'Cek status' }}</button>
    </form>
    <section v-if="result" class="panel flow" aria-live="polite">
      <h2 class="price">{{ result.order_number }}</h2>
      <p>
        {{ result.customer_name }}
        <span v-if="result.delivery_date">
          • Jadwal {{ result.delivery_date }}{{ result.delivery_slot ? ' • ' + result.delivery_slot + ' WIB' : '' }}
        </span>
      </p>
      <ul>
        <li v-for="(i, n) in result.items" :key="n">{{ i.name }} × {{ i.qty }}</li>
      </ul>
      <div v-if="result.payment_status" class="notice flow">
        <strong>{{ ({unpaid:'Belum dibayar',partial:'DP diterima',paid:'Lunas',refunded:'Dana dikembalikan'} as Record<string,string>)[result.payment_status] }}</strong>
        <p>Total {{ money(result.total_price || 0) }} • Ongkir {{ money(result.shipping_cost || 0) }} • Diskon {{ money(result.discount || 0) }}</p>
        <p>Diterima {{ money(result.paid_amount || 0) }} • Sisa setelah DP {{ money(result.remaining_amount || 0) }}</p>
        <p v-if="result.status === 'pending_payment'">Tagihan awal {{ money(result.amount_due_now || 0) }}. Tunggu petunjuk admin.</p>
      </div>
      <template v-if="proof && result.status === 'completed' && result.payment_status === 'paid'">
        <VerifiedReview v-for="item in reviewItems" :key="result.order_number + '-' + item.product_id" :item="item" :number="result.order_number" :token="proof" />
      </template>
      <OrderTimeline :status="result.status" :expired="result.expired" :steps="result.tracking_steps" />
    </section>
    <a
      class="btn btn-wa justify-self-center"
      target="_blank"
      rel="noopener"
      :href="
        waHref(
          result
            ? 'Halo, saya ingin menanyakan foto dan status pesanan ' + result.order_number
            : 'Halo, saya perlu bantuan melacak pesanan.'
        )
      "
    >
      <Icon name="ph:whatsapp-logo" />{{ result ? 'Tanyakan ke admin' : 'Bantuan WhatsApp' }}
    </a>
  </div>
</template>
