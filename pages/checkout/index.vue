<template>
  <div class="min-h-screen bg-(--bg-main) transition-colors duration-500 pb-20">
    
    <!-- ======= HEADER SECTION ======= -->
    <div class="section-wrapper py-12 md:py-20 text-center">
      <div class="reveal">
        <div class="section-tag mx-auto inline-flex items-center">Tahap Akhir</div>
        <h1 class="section-title text-gradient">Selesaikan Pesanan</h1>
        <p class="text-sm md:text-base text-secondary font-medium mt-2 max-w-lg mx-auto leading-relaxed">
          Satu langkah lagi menuju kebahagiaan. Informasi Anda terjaga dengan aman bersama kami.
        </p>
      </div>
      <ol v-if="!orderResult" class="mt-8 max-w-xl mx-auto grid grid-cols-3" aria-label="Tahapan checkout">
        <li v-for="step in checkoutSteps" :key="step.number" class="relative flex flex-col items-center">
          <span
            class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black border-2 transition-colors"
            :class="activeStep >= step.number ? 'bg-rose-600 border-rose-600 text-white' : 'bg-(--bg-main) border-(--border-color) text-muted'"
          >
            {{ step.number }}
          </span>
          <span class="mt-2 text-[11px] sm:text-xs font-bold" :class="activeStep === step.number ? 'text-rose-600' : 'text-muted'">
            {{ step.label }}
          </span>
          <span v-if="step.number < 3" class="absolute top-4 left-[calc(50%+18px)] w-[calc(100%-36px)] h-0.5" :class="activeStep > step.number ? 'bg-rose-600' : 'bg-(--border-color)'" />
        </li>
      </ol>
    </div>

    <!-- ======= MAIN CONTENT ======= -->
    <div class="section-wrapper lg:px-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        
        <!-- LEFT COLUMN: Forms (7 cols) -->
        <div :class="orderResult ? 'lg:col-span-12' : 'lg:col-span-7 xl:col-span-8'" class="space-y-10 reveal">
          
          <!-- Contact Information -->
          <div v-if="activeStep === 1" class="card-premium p-6 md:p-8 space-y-6 relative overflow-hidden group">
            <Icon name="ph:user-circle-fill" class="absolute -top-6 -right-6 w-32 h-32 text-rose-500/5 rotate-12" />
            <div class="flex items-center gap-4 relative z-10 border-b border-(--border-color) pb-4">
              <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-600">
                <Icon name="ph:address-book-bold" class="w-6 h-6" />
              </div>
              <h2 class="text-xl font-black text-primary tracking-tight">Informasi Kontak</h2>
            </div>
            
            <div class="grid grid-cols-1 gap-6 relative z-10">
              <div class="space-y-2">
                <label for="email-address" class="block text-xs font-black text-primary uppercase tracking-widest pl-1">Alamat Email</label>
                <input 
                  type="email" 
                  id="email-address" 
                  v-model="form.email" 
                  :aria-invalid="Boolean(stepErrors.email)"
                  class="w-full bg-(--bg-section) border-(--border-color) focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 rounded-2xl p-4 text-sm font-medium transition-all outline-hidden"
                  placeholder="name@example.com"
                >
                <p v-if="stepErrors.email" class="text-xs text-rose-600 font-bold">{{ stepErrors.email }}</p>
              </div>
            </div>
          </div>

          <!-- Shipping Information -->
          <div v-if="activeStep === 1" class="card-premium p-6 md:p-8 space-y-6 relative overflow-hidden group">
            <Icon name="ph:map-pin-fill" class="absolute -top-6 -right-6 w-32 h-32 text-rose-500/5 rotate-12" />
            <div class="flex items-center gap-4 relative z-10 border-b border-(--border-color) pb-4">
              <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-600">
                <Icon name="ph:truck-bold" class="w-6 h-6" />
              </div>
              <h2 class="text-xl font-black text-primary tracking-tight">Alamat Pengiriman</h2>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              <div class="space-y-2">
                <label for="first-name" class="block text-xs font-black text-primary uppercase tracking-widest pl-1">Nama Penerima</label>
                <input 
                  type="text" 
                  id="first-name" 
                  v-model="form.name" 
                  :aria-invalid="Boolean(stepErrors.name)"
                  class="w-full bg-(--bg-section) border-(--border-color) focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 rounded-2xl p-4 text-sm font-medium transition-all outline-hidden"
                >
                <p v-if="stepErrors.name" class="text-xs text-rose-600 font-bold">{{ stepErrors.name }}</p>
              </div>
              <div class="space-y-2">
                <label for="phone" class="block text-xs font-black text-primary uppercase tracking-widest pl-1">Nomor Telepon</label>
                <input 
                  type="text" 
                  id="phone" 
                  v-model="form.phone" 
                  :aria-invalid="Boolean(stepErrors.phone)"
                  class="w-full bg-(--bg-section) border-(--border-color) focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 rounded-2xl p-4 text-sm font-medium transition-all outline-hidden"
                  placeholder="08123xxxx"
                >
                <p v-if="stepErrors.phone" class="text-xs text-rose-600 font-bold">{{ stepErrors.phone }}</p>
              </div>
              <div class="md:col-span-2 space-y-2">
                <label for="address" class="block text-xs font-black text-primary uppercase tracking-widest pl-1">Alamat Lengkap</label>
                <textarea 
                  id="address" 
                  v-model="form.address" 
                  rows="3" 
                  :aria-invalid="Boolean(stepErrors.address)"
                  class="w-full bg-(--bg-section) border-(--border-color) focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 rounded-2xl p-4 text-sm font-medium transition-all outline-hidden resize-none"
                  placeholder="Nama Jalan, Blok, No Rumah, Kec/Kab..."
                ></textarea>
                <p v-if="stepErrors.address" class="text-xs text-rose-600 font-bold">{{ stepErrors.address }}</p>
              </div>
              <div class="md:col-span-2 space-y-2">
                <label for="pickup-date" class="block text-xs font-black text-primary uppercase tracking-widest pl-1">Jadwal Pengiriman</label>
                <input 
                  type="date" 
                  id="pickup-date" 
                  v-model="form.pickupDate" 
                  :min="minDate" 
                  :aria-invalid="Boolean(stepErrors.pickupDate)"
                  class="w-full bg-(--bg-section) border-(--border-color) focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 rounded-2xl p-4 text-sm font-medium transition-all outline-hidden"
                >
                <p v-if="stepErrors.pickupDate" class="text-xs text-rose-600 font-bold">{{ stepErrors.pickupDate }}</p>
              </div>
            </div>
          </div>

          <!-- Shipping Method -->
          <div v-if="activeStep === 2" class="card-premium p-6 md:p-8 space-y-6">
            <h2 class="text-xl font-black text-primary tracking-tight border-b border-(--border-color) pb-4">Opsi Pengiriman</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label 
                v-for="method in shippingOptions" 
                :key="method.id" 
                class="relative flex flex-col p-6 rounded-3xl cursor-pointer border-2 transition-all duration-300 overflow-hidden" 
                :class="selectedShipping?.id === method.id 
                  ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 shadow-lg shadow-rose-500/10 scale-[1.02]' 
                  : 'border-(--border-color) bg-(--bg-section) hover:border-rose-200 dark:hover:border-rose-900 opacity-60'"
              >
                <input type="radio" name="shipping-method" :value="method" v-model="selectedShipping" class="sr-only">
                
                <div class="flex items-center justify-between mb-4">
                  <span class="text-sm font-black text-primary uppercase tracking-widest">{{ method.name }}</span>
                  <div v-if="selectedShipping?.id === method.id" class="w-5 h-5 rounded-full bg-rose-600 flex items-center justify-center text-white">
                    <Icon name="ph:check-bold" class="w-3 h-3" />
                  </div>
                </div>
                
                <p class="text-xs text-secondary font-medium mb-4">{{ method.description }}</p>
                <span class="text-lg font-black text-rose-600 mt-auto">{{ formatCurrency(method.cost) }}</span>
                
                <!-- Background Icon -->
                <Icon name="ph:truck-fill" class="absolute -bottom-2 -right-2 w-12 h-12 opacity-5 pointer-events-none" />
              </label>
            </div>
            <p v-if="stepErrors.shipping" class="text-xs text-rose-600 font-bold">{{ stepErrors.shipping }}</p>
          </div>

          <!-- Payment Method -->
          <div v-if="activeStep === 2" class="card-premium p-6 md:p-8 space-y-6">
            <h2 class="text-xl font-black text-primary tracking-tight border-b border-(--border-color) pb-4">Mode Pembayaran</h2>
            <div class="grid grid-cols-1 gap-4">
              <label 
                v-for="method in paymentMethods" 
                :key="method.id" 
                class="relative flex items-center p-6 rounded-3xl cursor-pointer border-2 transition-all duration-300" 
                :class="selectedPayment?.id === method.id 
                  ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 shadow-lg shadow-rose-500/10' 
                  : 'border-(--border-color) bg-(--bg-section) hover:border-rose-200 dark:hover:border-rose-900 opacity-60'"
              >
                <input type="radio" name="payment-method" :value="method" v-model="selectedPayment" class="sr-only">
                
                <div class="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-(--border-color) flex items-center justify-center mr-4">
                  <Icon :name="method.id.startsWith('dp') ? 'ph:cardholder-bold' : (method.id === 'cod' ? 'ph:hand-coins-bold' : 'ph:credit-card-bold')" class="w-5 h-5 text-rose-600" />
                </div>

                <div class="flex-1">
                  <span class="block text-sm font-black text-primary uppercase tracking-widest">{{ method.name }}</span>
                  <p class="text-xs text-muted font-bold mt-0.5" v-if="method.rate < 1 && method.rate > 0">Cicil Sekarang, Lunas Kemudian</p>
                </div>
                
                <div v-if="selectedPayment?.id === method.id" class="w-6 h-6 rounded-full bg-rose-600 flex items-center justify-center text-white">
                  <Icon name="ph:check-bold" class="w-4 h-4" />
                </div>
              </label>
            </div>
            <p v-if="stepErrors.payment" class="text-xs text-rose-600 font-bold">{{ stepErrors.payment }}</p>
          </div>

          <!-- Step 3: Confirmation -->
          <div v-if="activeStep === 3 && !orderResult" class="card-premium p-6 md:p-8 space-y-6">
            <h2 class="text-xl font-black text-primary tracking-tight border-b border-(--border-color) pb-4">Periksa Pesanan</h2>
            <dl class="space-y-4 text-sm">
              <div class="flex justify-between gap-4"><dt class="text-muted">Nama penerima</dt><dd class="font-bold text-primary text-right">{{ form.name }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-muted">Nomor telepon</dt><dd class="font-bold text-primary text-right">{{ form.phone }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-muted">Alamat</dt><dd class="font-bold text-primary text-right max-w-xs">{{ form.address }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-muted">Jadwal</dt><dd class="font-bold text-primary text-right">{{ form.pickupDate }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-muted">Pengiriman</dt><dd class="font-bold text-primary text-right">{{ selectedShipping?.name }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-muted">Pembayaran</dt><dd class="font-bold text-primary text-right">{{ selectedPayment?.name }}</dd></div>
            </dl>
            <p class="text-xs text-muted leading-relaxed">Dengan melanjutkan, pesanan akan dibuka di WhatsApp untuk konfirmasi akhir bersama HappyBouquet.</p>
          </div>

          <div v-if="orderResult" class="card-premium p-8 md:p-10 text-center space-y-5">
            <div class="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Icon name="ph:check-bold" class="w-8 h-8" />
            </div>
            <h2 class="text-2xl font-black text-primary">Pesanan Siap Dikonsultasikan</h2>
            <p v-if="orderResult.orderNumber" class="text-sm text-secondary">
              Nomor pesanan: <strong class="text-primary">{{ orderResult.orderNumber }}</strong>
            </p>
            <p v-else class="text-sm text-secondary">
              Pesanan dibuka di WhatsApp, tetapi belum dapat disimpan ke sistem. Simpan ringkasan pesanan Anda sebelum menutup percakapan.
            </p>
            <div class="flex flex-col sm:flex-row justify-center gap-3">
              <NuxtLink v-if="orderResult.orderNumber" :to="`/tracking?order=${orderResult.orderNumber}`" class="btn-premium px-6 py-3.5">Lacak Pesanan</NuxtLink>
              <NuxtLink to="/products" class="btn-premium-outline px-6 py-3.5">Lanjut Belanja</NuxtLink>
            </div>
          </div>

          <div v-if="activeStep < 3 && !orderResult" class="flex items-center justify-between gap-3">
            <button v-if="activeStep > 1" type="button" @click="previousStep" class="btn-premium-outline px-6 py-3.5">Kembali</button>
            <span v-else />
            <button type="button" @click="nextStep" class="btn-premium px-6 py-3.5">Lanjutkan</button>
          </div>
          <div v-if="activeStep === 3 && !orderResult" class="flex items-center justify-between gap-3">
            <button type="button" @click="previousStep" class="btn-premium-outline px-6 py-3.5">Kembali</button>
          </div>
        </div>

        <!-- RIGHT COLUMN: Order Summary (5 cols) -->
        <aside v-if="!orderResult" class="lg:col-span-5 xl:col-span-4 space-y-8 lg:sticky lg:top-28 reveal">
          <div class="card-premium p-8 md:p-10 space-y-8">
            <h2 class="text-xl font-black text-primary tracking-tight border-b border-(--border-color) pb-4">Pesanan Anda</h2>
            
            <ul role="list" class="space-y-6">
              <li v-for="item in cart.items" :key="item.cartItemId" class="flex gap-4 group">
                <div class="relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden border border-(--border-color) bg-(--bg-section)">
                  <NuxtImg :src="item.image || '/default.png'" :alt="item.name" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" width="80" height="80" @error="onImgError"></NuxtImg>
                  <div class="absolute top-1 right-1 bg-rose-600 text-white text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-lg">
                    {{ item.quantity }}
                  </div>
                </div>
                <div class="flex flex-col justify-between py-1 min-w-0">
                  <div>
                    <h3 class="text-xs font-black text-primary uppercase tracking-widest line-clamp-1 group-hover:text-rose-600 transition-colors">
                      {{ item.name }}
                    </h3>
                    <div v-if="item.variants" class="mt-1 flex flex-wrap gap-1">
                      <span v-for="(value, key) in item.variants" :key="key" class="text-[9px] font-bold text-muted bg-(--bg-section) px-1.5 py-0.5 rounded-md">
                        {{ value }}
                      </span>
                    </div>
                  </div>
                  <p class="text-sm font-black text-primary">{{ formatCurrency(item.price * item.quantity) }}</p>
                </div>
              </li>
            </ul>

            <div class="space-y-4 pt-8 border-t border-(--border-color)">
              <div class="flex items-center justify-between text-xs font-bold text-muted uppercase tracking-widest">
                <span>Subtotal Buket</span>
                <span class="text-primary tracking-normal">{{ cart.formattedTotalPrice }}</span>
              </div>
              <div class="flex items-center justify-between text-xs font-bold text-muted uppercase tracking-widest">
                <span>Biaya Pengiriman</span>
                <span class="text-primary tracking-normal">{{ formatCurrency(shippingCost) }}</span>
              </div>
              <div class="pt-6 flex items-center justify-between border-t border-dashed border-(--border-color)">
                <span class="text-sm font-black text-primary uppercase tracking-widest">{{ paymentSummary.totalLabel }}</span>
                <span class="text-2xl font-black text-rose-600 tracking-tight">{{ formatCurrency(paymentSummary.totalAmount) }}</span>
              </div>
            </div>

            <!-- Dynamic Payment Breakdown (DP Logic) -->
            <Transition name="fade">
              <div v-if="selectedPayment?.id.startsWith('dp')" class="p-6 bg-emerald-50 dark:bg-emerald-950/20 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 space-y-3">
                <div class="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                  <dt class="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <Icon name="ph:info-bold" />
                    DP Dibayar Sekarang
                  </dt>
                  <dd class="text-base font-black">{{ formatCurrency(paymentSummary.amountToPay) }}</dd>
                </div>
                <div class="pt-2 border-t border-emerald-100/50 dark:border-emerald-900/50 flex items-center justify-between text-xs font-bold text-emerald-600/70 dark:text-emerald-500/70 uppercase">
                  <dt>Sisa Pelunasan</dt>
                  <dd>{{ formatCurrency(paymentSummary.remainingAmount) }}</dd>
                </div>
              </div>
            </Transition>

            <div class="pt-4">
              <button 
                v-if="activeStep === 3 && !orderResult"
                @click="placeOrder"
                :disabled="isSubmitting"
                class="btn-premium w-full flex items-center justify-center gap-3 py-4.5 rounded-2xl shadow-xl shadow-rose-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Icon v-if="isSubmitting" name="ph:spinner-bold" class="w-5 h-5 animate-spin" />
                <Icon v-else name="ph:seal-check-fill" class="w-5 h-5 text-amber-300" />
                {{ isSubmitting ? 'Memproses...' : 'Pesan via WhatsApp' }}
              </button>
            </div>
            
            <div class="flex items-center justify-center gap-2 text-xs font-bold text-muted uppercase tracking-widest">
              <Icon name="ph:lock-key-fill" class="text-emerald-500" />
              Transaksi Terenkripsi & Aman
            </div>
          </div>
        </aside>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

definePageMeta({
  layout: 'default'
})

const cart = useCartStore()
const router = useRouter()
const config = useRuntimeConfig()
const { waHref, shippingOptions, paymentMethods } = useStoreSettings()
const { trackAction } = useAnalytics()

const form = ref({
  email: '',
  name: '',
  phone: '',
  address: '',
  pickupDate: ''
})

// State untuk proses submit
const isSubmitting = ref(false)
const activeStep = ref(1)
const stepErrors = ref<Record<string, string>>({})
const orderResult = ref<{ orderNumber: string } | null>(null)
const checkoutSteps = [
  { number: 1, label: 'Data Penerima' },
  { number: 2, label: 'Pengiriman & Bayar' },
  { number: 3, label: 'Konfirmasi' },
]

const selectedShipping = ref<any>(null)
const selectedPayment = ref<any>(null)

// Watcher untuk sinkronisasi default pilihan saat data settings tersedia
watchEffect(() => {
  if (!selectedShipping.value && shippingOptions.value.length > 0) {
    selectedShipping.value = shippingOptions.value[0]
  }
  if (!selectedPayment.value && paymentMethods.value.length > 0) {
    selectedPayment.value = paymentMethods.value[0]
  }
})

const shippingCost = computed(() => selectedShipping.value?.cost || 0)
const totalOrder = computed(() => cart.totalPrice + shippingCost.value)

const paymentSummary = computed(() => computePaymentSummary(totalOrder.value, selectedPayment.value))

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

const validateStep = (step: number) => {
  stepErrors.value = {}

  if (step === 1) {
    if (!form.value.name.trim()) stepErrors.value.name = 'Nama penerima wajib diisi.'
    if (!/^(\+62|62|0)[0-9]{8,13}$/.test(form.value.phone.replace(/[\s-]/g, ''))) {
      stepErrors.value.phone = 'Masukkan nomor telepon Indonesia yang valid.'
    }
    if (!form.value.address.trim()) stepErrors.value.address = 'Alamat lengkap wajib diisi.'
    if (!form.value.pickupDate) {
      stepErrors.value.pickupDate = 'Pilih jadwal pengiriman.'
    } else if (form.value.pickupDate < minDate.value) {
      stepErrors.value.pickupDate = 'Pesanan bunga paling cepat dijadwalkan besok.'
    }
    if (form.value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
      stepErrors.value.email = 'Format email tidak valid.'
    }
  }

  if (step === 2) {
    if (!selectedShipping.value) stepErrors.value.shipping = 'Pilih metode pengiriman.'
    if (!selectedPayment.value) stepErrors.value.payment = 'Pilih metode pembayaran.'
  }

  return Object.keys(stepErrors.value).length === 0
}

const nextStep = () => {
  if (!validateStep(activeStep.value)) return
  activeStep.value = Math.min(activeStep.value + 1, 3)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const previousStep = () => {
  stepErrors.value = {}
  activeStep.value = Math.max(activeStep.value - 1, 1)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const placeOrder = async () => {
  if (!validateStep(1) || !validateStep(2)) {
    activeStep.value = Object.keys(stepErrors.value).some((key) => ['name', 'phone', 'address', 'pickupDate', 'email'].includes(key)) ? 1 : 2
    return
  }

  isSubmitting.value = true
  let orderNumber = ''

  // Simpan pesanan ke API (non-blocking — fallback graceful jika gagal)
  try {
    const apiUrl = config.public.apiUrl
    const items = cart.items.map((i) => ({
      name: i.variants && Object.keys(i.variants).length ? `${i.name} (${Object.values(i.variants).join(', ')})` : i.name,
      qty: i.quantity,
      price: i.price,
    }))
    const paymentType = selectedPayment.value.id.startsWith('dp') ? 'dp' : 'full'

    const res: any = await $fetch(`${apiUrl}/orders/public`, {
      method: 'POST',
      body: {
        customer_name: form.value.name,
        customer_phone: form.value.phone,
        delivery_address: form.value.address,
        delivery_date: form.value.pickupDate,
        notes: form.value.email, // simpan email di notes (sementara, tidak ada kolom email)
        items,
        payment_type: paymentType,
        channel: 'Web',
      },
    })
    orderNumber = res?.data?.order_number || ''
  } catch {
    // WhatsApp tetap dapat digunakan meskipun API sementara tidak tersimpan.
  }

  const lines = [
    'Halo HappyBouquet, saya mau pesan:',
    '',
    ...cart.items.map((i) => `- ${i.name}${i.variants && Object.keys(i.variants).length ? ' (' + Object.values(i.variants).join(', ') + ')' : ''} x${i.quantity} = ${formatCurrency(i.price * i.quantity)}`),
    '',
    `Subtotal: ${cart.formattedTotalPrice}`,
    `Pengiriman: ${selectedShipping.value.name} (${formatCurrency(shippingCost.value)})`,
    `Pembayaran: ${selectedPayment.value.name}`,
    `Total: ${formatCurrency(totalOrder.value)}`,
    ...(selectedPayment.value.id.startsWith('dp') ? [`DP dibayar sekarang: ${formatCurrency(paymentSummary.value.amountToPay)}`] : []),
    '',
    `Nama: ${form.value.name}`,
    `Telp: ${form.value.phone}`,
    `Email: ${form.value.email}`,
    `Alamat: ${form.value.address}`,
    `Jadwal kirim: ${form.value.pickupDate}`,
    ...(orderNumber ? [``, `Nomor Pesanan: ${orderNumber}`, `Lacak: https://happybouquet.web.id/tracking?order=${orderNumber}`] : []),
  ]

  trackAction('checkout_whatsapp_click', {
    order_number: orderNumber || 'DIRECT-WA',
    total_price: totalOrder.value,
    items_count: cart.items.length,
    payment_method: selectedPayment.value.name,
    shipping_method: selectedShipping.value.name,
  })

  window.open(waHref(lines.join('\n')), '_blank')

  orderResult.value = { orderNumber }
  cart.clearCart()
  isSubmitting.value = false
}

// Minimal H+1 untuk pesanan bunga
const minDate = computed(() => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
});

onMounted(() => {
  if (cart.totalItems === 0) {
    router.replace('/products')
  }
  form.value.pickupDate = minDate.value as string; 
})

const onImgError = (e: Event) => {
  const t = e.target as HTMLImageElement | null
  if (t?.src && !t.src.endsWith('/default.png')) t.src = '/default.png'
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.reveal {
  opacity: 0;
  animation: revealUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes revealUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>