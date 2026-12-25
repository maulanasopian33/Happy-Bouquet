<script setup lang="ts">
import { computePaymentSummary } from '~/utils/payment'
import type { CheckoutDetails } from '~/utils/checkout'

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
const { data: products, refresh, error: catalogError } = useCatalog()
const { trackAction } = useAnalytics()
const api = useRuntimeConfig().public.apiUrl
const channel = ref<CheckoutDetails['channel']>('Web')
const web = computed(() => channel.value === 'Web')
const step = ref(1)
const steps = ['Data penerima', 'Pengiriman & pembayaran', 'Konfirmasi']
const sending = ref(false)
const result = ref<{ number: string; url: string; total: number }>()
const notice = ref('')
const errors = ref<Record<string, string>>({})
const leadDays = computed(() =>
  Math.max(
    1,
    ...cart.items.map((item) => {
      const p = products.value?.find((p) => p.id === item.id)
      return p?.type === 'preorder' ? Number(p.preorderDuration) || 1 : item.leadDays || 1
    })
  )
)
const minDate = computed(() => earliestDate(leadDays.value))
const initial = cart.items.find((i) => i.date || i.slot)
const form = reactive({ name: '', phone: '', address: '', date: initial?.date || '', slot: initial?.slot || '' })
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
const total = computed(() => cart.totalPrice + (shipping.value?.cost || 0))
const summary = computed(() => computePaymentSummary(total.value, payment.value || null))
const lines = computed(() =>
  cart.items.map((i) =>
    [i.name + ' × ' + i.quantity, ...Object.values(i.variants || {}), i.greeting && '“' + i.greeting + '”']
      .filter(Boolean)
      .join(' • ')
  )
)
const webBlocked = computed(() => web.value && (!!settingsError.value || !shipping.value || !payment.value))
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
  if (web.value && !form.address.trim()) issues.address = 'Masukkan alamat lengkap untuk pengiriman.'
  const earliest = earliestDate(leadDays.value)
  if (web.value && (!form.date || form.date < earliest)) issues.date = 'Pilih tanggal mulai ' + earliest + '.'
  if (web.value && !form.slot) issues.slot = 'Pilih waktu pengiriman.'
  errors.value = issues
  if (Object.keys(issues).length) {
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
  if (web.value && step.value < 3) {
    if (step.value === 2 && webBlocked.value) return
    step.value++
    window.scrollTo({ top: 0 })
    return
  }
  if (webBlocked.value || !payment.value) return
  sending.value = true
  try {
    await refresh()
    if (catalogError.value || !products.value) {
      notice.value = 'Stok belum dapat diperiksa. Coba lagi saat koneksi stabil.'
      return
    }
    if (!validate() || !cart.items.length) return
    const problem = cartProblem(cart.items, products.value)
    if (problem) {
      notice.value = problem
      return
    }
    const payload = orderPayload(cart.items, {
      ...form,
      channel: channel.value,
      shipping: shipping.value,
      payment: payment.value,
      address: web.value ? form.address : '',
      date: web.value || form.date >= earliestDate(leadDays.value) ? form.date : '',
      bank: web.value ? bank.value : '',
    })
    if (payload.notes.length > 1000) {
      notice.value = 'Rincian pesanan melebihi 1.000 karakter. Persingkat pesan kartu atau pisahkan pesanan.'
      return
    }
    const amount = total.value
    const submitted = JSON.stringify(cart.items)
    const response = await $fetch<{ data: { order_number: string } }>(api + '/orders/public', {
      method: 'POST',
      body: payload,
      retry: 0,
      timeout: 20000,
    })
    const number = response.data?.order_number
    if (!orderPattern.test(number)) throw new Error('Nomor pesanan tidak tersedia')
    const tracking = location.origin + '/lacak-pesanan?order=' + number
    const url = waHref(orderMessage(payload, number, amount, tracking))
    result.value = { number, url, total: amount }
    if (submitted === JSON.stringify(cart.items)) cart.clearCart()
    window.scrollTo({ top: 0 })
    trackAction('checkout_complete', { order_number: number, channel: payload.channel, total_price: amount })
    if (payload.channel === 'WhatsApp') window.open(url, '_blank', 'noopener')
  } catch (e: any) {
    notice.value =
      e.statusCode === 429
        ? 'Terlalu banyak percobaan. Tunggu beberapa menit sebelum mencoba lagi.'
        : e.statusCode === 422
          ? 'Data pesanan belum diterima. Periksa kembali isian Anda.'
          : 'Kami belum dapat memastikan pesanan tersimpan. Hubungi admin sebelum mengirim ulang.'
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
    <p>
      Estimasi {{ money(result.total) }}{{ web ? '' : ' sebelum ongkir' }}. Konfirmasikan pembayaran dan pengiriman
      melalui WhatsApp.
    </p>
    <a
      class="btn btn-wa"
      :href="result.url"
      target="_blank"
      rel="noopener"
      @click="trackAction('checkout_whatsapp_click', { order_number: result.number })"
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
          <p v-if="web" class="eyebrow">Langkah {{ step }} dari 3</p>
          <h2>{{ web ? steps[step - 1] : 'Lanjutkan di WhatsApp' }}</h2>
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
              />
              <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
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
              />
              <span v-if="errors.phone" class="error-text">{{ errors.phone }}</span>
            </label>
            <template v-if="web">
              <label class="field"
                >Alamat pengiriman
                <textarea
                  v-model="form.address"
                  autocomplete="street-address"
                  maxlength="500"
                  rows="3"
                  class="input"
                  :aria-invalid="!!errors.address"
                />
                <span v-if="errors.address" class="error-text">{{ errors.address }}</span>
              </label>
              <label class="field"
                >Tanggal pengiriman
                <input
                  v-model="form.date"
                  class="input"
                  type="date"
                  :min="minDate"
                  :aria-invalid="!!errors.date"
                />
                <span v-if="errors.date" class="error-text">{{ errors.date }}</span>
              </label>
              <label class="field"
                >Slot waktu (WIB)
                <select v-model="form.slot" class="input" :aria-invalid="!!errors.slot">
                  <option value="">Pilih waktu</option>
                  <option v-for="s in deliverySlots" :key="s">{{ s }}</option>
                </select>
                <span v-if="errors.slot" class="error-text">{{ errors.slot }}</span>
              </label>
              <p class="text-sm text-muted">
                Satu jadwal untuk semua produk, paling cepat {{ minDate }}. Admin akan mengonfirmasi ketersediaan
                waktu.
              </p>
            </template>
            <div v-else class="notice flow">
              <strong>Pratinjau pesan</strong>
              <p>Halo HappyBouquet, saya ingin mengonfirmasi pesanan berikut.</p>
              <p v-for="(line, i) in lines" :key="i">{{ line }}</p>
              <p v-if="form.date && form.date >= minDate">Jadwal {{ form.date }} {{ form.slot }}</p>
              <p v-else>Jadwal mulai {{ minDate }} {{ form.slot }}</p>
              <p>Subtotal {{ money(total) }}</p>
            </div>
          </template>
          <template v-if="web && step === 2">
            <label class="field"
              >Pengiriman<select v-model="courier" class="input">
                <option v-for="s in shippingOptions" :key="s.id" :value="s.id">
                  {{ s.name }} • {{ money(s.cost) }}
                </option>
              </select></label
            >
            <p v-if="shipping?.description" class="text-muted">{{ shipping.description }}</p>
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
          <div v-if="web && step === 3" class="notice flow">
            <p>{{ form.name }} • {{ form.phone }}</p>
            <p>{{ form.address }}</p>
            <p>{{ form.date }} • {{ form.slot }} WIB</p>
            <p>{{ shipping?.name }} • {{ payment?.name }} {{ bank }}</p>
          </div>
          <div v-if="web && step > 1 && webBlocked" class="error-text">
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
          <p v-if="web && step === 3" class="between lg:hidden">
            Estimasi total <strong class="price">{{ money(total) }}</strong>
          </p>
          <div class="row">
            <button
              v-if="step > 1"
              type="button"
              class="btn btn-outline"
              @click="previousStep"
            >
              Kembali
            </button>
            <button class="btn grow" :class="{ 'btn-wa': !web }" :disabled="sending || (step > 1 && webBlocked)">
              {{
                sending
                  ? 'Memproses…'
                  : !web
                    ? 'Buat pesanan dan buka WhatsApp'
                    : step < 3
                      ? 'Lanjut'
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
          <strong class="price">{{ money(item.price * item.quantity) }}</strong>
        </div>
        <div class="between border-t border-line pt-4">
          Subtotal<span class="price">{{ money(cart.totalPrice) }}</span>
        </div>
        <div class="between">Kartu ucapan<span class="text-sage font-bold">Gratis</span></div>
        <div class="between">
          Ongkir<span class="price">{{ shipping ? money(shipping.cost) : 'Konfirmasi admin' }}</span>
        </div>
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
