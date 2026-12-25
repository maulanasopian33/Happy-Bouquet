<script setup lang="ts">
definePageMeta({ alias: ['/lacak-pesanan'] })
useSeo({ title: 'Lacak pesanan', robots: 'noindex, nofollow' })
interface Tracking {
  order_number: string
  status: string
  customer_name: string
  delivery_date?: string
  items: { name: string; qty: number }[]
  tracking_steps: { status: string; label: string; done: boolean }[]
}
const route = useRoute()
const api = useRuntimeConfig().public.apiUrl
const { waHref } = useStoreSettings()
const query = ref('')
const result = ref<Tracking>()
const loading = ref(false)
const message = ref('')
async function lookup() {
  if (loading.value) return
  result.value = undefined
  message.value = ''
  const number = query.value.trim().toUpperCase()
  if (!orderPattern.test(number)) {
    message.value = 'Periksa format nomor pesanan. Gunakan HB diikuti enam angka tanggal dan empat angka pesanan.'
    return
  }
  loading.value = true
  try {
    const res = await $fetch<{ data: Tracking }>(api + '/orders/track/' + number, { retry: 0, timeout: 12000 })
    if (!res.data?.order_number) throw new Error()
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
  query.value = String(route.query.order || '')
  if (query.value) lookup()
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
          placeholder="HB-DDMMYY-XXXX"
          autocomplete="off"
          :aria-invalid="!!message"
          :disabled="loading"
        />
      </label>
      <p v-if="message" class="error-text" role="alert">{{ message }}</p>
      <button class="btn" :disabled="loading">{{ loading ? 'Memeriksa…' : 'Cek status' }}</button>
    </form>
    <section v-if="result" class="panel flow" aria-live="polite">
      <h2 class="price">{{ result.order_number }}</h2>
      <p>
        {{ result.customer_name }} <span v-if="result.delivery_date">• Jadwal {{ result.delivery_date }}</span>
      </p>
      <ul>
        <li v-for="(i, n) in result.items" :key="n">{{ i.name }} × {{ i.qty }}</li>
      </ul>
      <OrderTimeline :status="result.status" :steps="result.tracking_steps" />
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
