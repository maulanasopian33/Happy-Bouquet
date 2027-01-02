<script setup lang="ts">
import type { Product } from '~/composables/useProducts'
const { product: p } = defineProps<{ product: Product }>()
const cart = useCartStore()
const wishlist = useWishlistStore()
const { notify } = useNotice()
const { trackAction } = useAnalytics()
onMounted(() => trackAction('product_view',{product_id:p.id}))
const { settings } = useStoreSettings()
const profile=profileFrom(settings.value.seo_profile)
const locality=[profile.locality,profile.province].filter(Boolean).join(', ')
const policy=profileFrom(settings.value.seo_merchant)
const route=useRoute(),router=useRouter()
const { label, sizes, wrappings, addons } = optionsFor(p)
const selected = computed(()=>selectedSize(p,route.query.size))
const stock=computed(()=>selected.value?.stock ?? p.stock)
const photos=[...new Set([...p.images,...sizes.map(s=>s.image).filter((v):v is string=>!!v)])]
const photo=ref(0)
watch(selected,s=>{photo.value=Math.max(0,photos.indexOf(s?.image||p.image))},{immediate:true})
function selectSize(id:string){
  return router.replace({query:{...route.query,size:id}})
}
const wrap = ref(wrappings[0]?.name)
const extras = ref<string[]>([])
const greeting = ref('')
const leadDays = p.type === 'preorder' ? Number(p.preorderDuration) || 1 : 1
const date = ref('')
const slot = ref('')
const quantity = ref(1)
const available = computed(() => Math.max(0, stock.value - cart.quantityFor(p.id,p.variants?.individual?selected.value?.id:undefined)))
const chosen = computed(() => addons.filter((a) => extras.value.includes(a.id)))
const price = computed(
  () => p.price + (selected.value?.price || 0) + chosen.value.reduce((s, a) => s + a.price, 0)
)
const variants = computed(() => {
  const result: Record<string, string> = {}
  if (selected.value) result[label] = selected.value.name
  if (wrap.value) result['Pembungkus'] = wrap.value
  if (chosen.value.length) result['Pelengkap'] = chosen.value.map((a) => a.name).join(', ')
  return result
})
const specs = [
  ...(Array.isArray(p.specifications?.composition) ? p.specifications.composition : []),
  ...(Array.isArray(p.specifications?.dimensions) ? p.specifications.dimensions : []),
].filter(s => s?.label && s.value)
const hasChoices = sizes.length || wrappings.length || addons.length
const inquiry = computed(() => 'Halo, saya ingin memesan ' + [p.name, ...Object.values(variants.value)].join(' • ') +
  ' (' + quantity.value + ' buah).')
watch(available, (n) => {
  quantity.value = Math.max(1, Math.min(quantity.value, n))
})
function add() {
  if (!available.value || quantity.value > available.value) return
  if (date.value && date.value < earliestDate(leadDays)) return notify('Pilih jadwal yang masih tersedia.')
  cart.addItem({
    id: p.id,
    name: p.name,
    image: selected.value?.image||p.image,
    price: price.value,
    quantity: quantity.value,
    stock: stock.value,
    individual:p.variants?.individual,
    variants: variants.value,
    optionIds: {
      size: p.variants?.sizes?.some(s => s.id && s.id === selected.value?.id) ? String(selected.value?.id) : undefined,
      wrapping: wrappings.find(w => w.name === wrap.value)?.id,
      addons: chosen.value.every(a => p.variants?.addons?.some(o => o.id && o.id === a.id))
        ? chosen.value.map(a => String(a.id)) : undefined,
    },
    greeting: greeting.value.trim(),
    leadDays,
    date: date.value,
    slot: date.value ? slot.value : undefined,
  })
  quantity.value = 1
}
async function share() {
  try {
    await navigator.clipboard.writeText(location.href)
    notify('Tautan produk disalin.')
  } catch {
    notify('Salin tautan dari bilah alamat browser.')
  }
}
</script>
<template>
  <article class="grid gap-6 lg:grid-cols-2 lg:gap-x-14 lg:grid-rows-[auto_1fr] items-start">
    <header class="lg:col-start-2 lg:row-start-1 min-w-0 break-words">
        <div class="row">
          <span class="eyebrow">{{ p.category }}</span>
          <span class="badge" :class="{ positive: stock }">{{
            stock
              ? p.type === 'preorder'
                ? 'Pre-order ' + leadDays + ' hari'
                : 'Tersedia ' + stock
              : 'Stok habis'
          }}</span>
        </div>
        <h1 class="text-3xl sm:text-4xl my-3">{{ p.name }}</h1>
        <p v-if="p.rating || locality" class="text-sm text-muted">
          <span v-if="p.rating"
            ><Icon name="ph:star-fill" class="text-gold" /> {{ p.rating }} ({{ p.reviewCount }} ulasan) </span
          >{{ locality }}
        </p>
        <p v-if="p.type==='preorder'">Persiapan {{ leadDays }} hari. Jadwal dikonfirmasi saat pemesanan.</p>
        <p class="price text-2xl mt-4" aria-live="polite">{{ money(price) }}</p>
        <a v-if="hasChoices" href="#pilihan-produk" class="link inline-flex min-h-12 items-center gap-2">
          Sesuaikan pilihan <Icon name="ph:arrow-down" />
        </a>
    </header>
    <div class="lg:row-start-1 lg:col-start-1 lg:row-span-2 lg:sticky lg:top-24 min-w-0">
      <div class="relative max-w-[520px] mx-auto">
        <ProductPhoto
          class="rounded-[24px]"
          :src="photos[photo]"
          :alt="p.imageAlts?.[photos[photo]!] || p.name + ' • foto ' + (photo + 1)"
          eager
        />
        <div class="absolute top-4 right-4 flex gap-2">
          <button class="icon-btn bg-white" aria-label="Salin tautan produk" @click="share">
            <Icon name="ph:share-network" />
          </button>
          <ClientOnly>
            <button
              class="icon-btn bg-white text-bronze"
              aria-label="Simpan ke favorit"
              :aria-pressed="wishlist.isWishlisted(p.id)"
              @click="wishlist.toggleItem(p)"
            >
              <Icon :name="wishlist.isWishlisted(p.id) ? 'ph:heart-fill' : 'ph:heart'" />
            </button>
          </ClientOnly>
        </div>
      </div>
      <div v-if="photos.length > 1" class="row mt-4 justify-center">
        <button
          v-for="(url, i) in photos"
          :key="url"
          :aria-pressed="i === photo"
          :aria-label="p.imageAlts?.[url] || 'Foto ' + (i + 1)"
          class="w-16 overflow-hidden rounded-xl border-2 min-h-11"
          :class="i === photo ? 'border-gold' : 'border-transparent'"
          @click="photo = i"
        >
          <ProductPhoto :src="url" alt="" />
        </button>
      </div>
    </div>
    <div class="flow !gap-5 lg:col-start-2 min-w-0">
      <section v-if="hasChoices" id="pilihan-produk" class="panel flow scroll-mt-36" aria-label="Pilihan produk">
      <h2 class="!text-xl">Pilihan produk</h2>
      <fieldset v-if="sizes.length" class="min-w-0">
        <legend class="font-bold mb-2">{{ label }}</legend>
        <div class="row">
          <button
            v-for="s in sizes"
            :key="s.id"
            class="chip"
            :aria-pressed="selected?.id === s.id"
            @click="selectSize(s.id)"
          >
            {{ s.name }} · {{ money(p.price + s.price) }}{{ s.stock === undefined ? '' : s.stock ? ' · Stok ' + s.stock : ' · Habis' }}
          </button>
        </div>
      </fieldset>
      <fieldset v-if="wrappings.length" class="min-w-0">
        <legend class="font-bold mb-2">Warna pembungkus</legend>
        <div class="row">
          <button
            v-for="w in wrappings"
            :key="w.name"
            class="chip"
            :aria-pressed="wrap === w.name"
            @click="wrap = w.name"
          >
            <span class="size-5 rounded-full border border-line" :style="{ backgroundColor: w.color }" />{{
              w.name
            }}
          </button>
        </div>
      </fieldset>
      <fieldset v-if="addons.length" class="min-w-0">
        <legend class="font-bold">Pelengkap (opsional)</legend>
        <label v-for="a in addons" :key="a.id" class="row min-h-12"
          ><input v-model="extras" type="checkbox" class="size-5 accent-obsidian" :value="a.id" />{{ a.name }} (+{{
            money(a.price)
          }})</label
        >
      </fieldset>
      <div class="between border-t border-line pt-4" aria-live="polite">
        <span>Harga per produk</span><strong class="price">{{ money(price) }}</strong>
      </div>
      </section>
      <p v-if="p.description" class="text-muted whitespace-pre-line">{{ p.description }}</p>
      <label class="field"
        >Kartu ucapan gratis
        <textarea
          v-model="greeting"
          class="input"
          rows="3"
          maxlength="200"
          placeholder="Tulis pesan untuk penerima (opsional)"
        />
      </label>
      <blockquote v-if="greeting.trim()" class="panel text-center !bg-linen italic whitespace-pre-wrap">
        “{{ greeting }}”
      </blockquote>
      <ClientOnly>
        <div class="grid sm:grid-cols-2 gap-3">
          <label class="field"
            >Rencana pengiriman<input v-model="date" class="input" type="date" :min="earliestDate(leadDays)"
          /></label>
          <label class="field"
            >Waktu (WIB)<select v-model="slot" class="input">
              <option value="">Pilih saat checkout</option>
              <option v-for="s in deliverySlots" :key="s">{{ s }}</option>
            </select></label
          >
        </div>
        <p class="between font-bold" aria-live="polite">Total pilihan <span>{{ money(price * quantity) }}</span></p>
        <div class="flex flex-wrap items-center gap-3">
          <StepperControl v-if="available > 0" v-model="quantity" :max="available" :name="p.name" />
          <button class="btn grow !px-2" :disabled="!available" @click="add">
            {{ !stock ? 'Stok habis' : available ? 'Tambah ke keranjang' : 'Semua stok di keranjang' }}
          </button>
        </div>
      </ClientOnly>
      <OrderLinks :channels="p.orderChannels" :product-id="p.id" :message="inquiry" />
      <div class="notice">
        Anda akan menerima foto rangkaian melalui WhatsApp sebelum pengiriman. Jadwal akhir berlaku untuk seluruh
        keranjang.
      </div>
      <p v-if="selected?.sku && p.variants?.individual || p.sku" class="text-muted">Kode produk {{ p.variants?.individual?selected?.sku:p.sku }}</p>
      <p v-if="policy.shipping">Ongkos kirim ke {{ policy.shipping.region }} {{ money(policy.shipping.cost) }}. Perjalanan maksimal {{ policy.shipping.days }} hari setelah dikirim.</p>
      <NuxtLink v-if="policy.returns" class="link" to="/returns">Syarat retur dalam {{ policy.returns.days }} hari sejak diterima</NuxtLink>
      <NuxtLink class="link inline-flex items-center min-h-11" to="/shipping">Lihat area dan informasi pengiriman</NuxtLink>
      <h2 v-if="specs.length" class="!text-xl">Spesifikasi produk</h2>
      <dl v-if="specs.length" class="panel">
        <div v-for="(s, i) in specs" :key="i" class="between py-2">
          <dt>{{ s.label }}</dt>
          <dd>{{ s.value }}</dd>
        </div>
      </dl>
      <details
        v-if="
          Array.isArray(p.specifications?.careInstructions) &&
          p.specifications.careInstructions.length
        "
        class="panel"
      >
        <summary class="font-bold">Cara merawat buket</summary>
        <p v-for="step in p.specifications.careInstructions" :key="step.step" class="mb-3">
          <strong>{{ step.title }}</strong> {{ step.description }}
        </p>
      </details>
    </div>
  </article>
</template>

<style scoped>
#pilihan-produk { overflow-wrap: anywhere; }
#pilihan-produk .chip { max-width: 100%; white-space: normal; text-align: left; min-height: 48px; }
</style>
