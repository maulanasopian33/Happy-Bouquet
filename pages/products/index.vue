<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { data, status, error, refresh } = useCatalog()
const { waHref } = useStoreSettings()
const { trackAction } = useAnalytics()
useSeo({
  title: 'Koleksi Buket & Hadiah',
  description: 'Pilih buket bunga, buket uang, buket snack dan hampers HappyBouquet di Leuwiliang, Bogor.',
})
const query = (key: string) => String(route.query[key] || '')
const search = ref(query('q'))
const minimum = ref(query('min'))
const maximum = ref(query('max'))
const availability = ref(query('stock'))
const selected = computed(() => query('cat'))
const sort = computed(() => query('sort'))
const page = computed(() => Math.max(1, Math.floor(Number(query('page'))) || 1))
const categories = computed(() => [
  ...new Set((data.value || []).filter((p) => p.stock > 0 && p.category).map((p) => p.category!)),
])
const results = computed(() => {
  const items = (data.value || []).filter(
    (p) =>
      (!selected.value ||
        selected.value === 'all' ||
        normalized(p.category || '') === normalized(selected.value)) &&
      (query('stock') !== 'ready' || (p.stock > 0 && p.type !== 'preorder')) &&
      (query('stock') !== 'preorder' || (p.stock > 0 && p.type === 'preorder')) &&
      normalized([p.name, p.category, p.description].join(' ')).includes(normalized(query('q'))) &&
      (!query('min') || p.price >= Number(query('min'))) &&
      (!query('max') || p.price <= Number(query('max')))
  )
  if (sort.value === 'asc') items.sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') items.sort((a, b) => b.price - a.price)
  if (sort.value === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'id'))
  return items
})
watch(
  () => route.query,
  () => {
    availability.value = query('stock')
    search.value = query('q')
    minimum.value = query('min')
    maximum.value = query('max')
  }
)
function update(values: Record<string, string | undefined>) {
  router.push({ query: { ...route.query, page: undefined, ...values } })
}
function submit() {
  update({
    stock: availability.value || undefined,
    q: search.value.trim() || undefined,
    min: minimum.value !== '' ? String(minimum.value) : undefined,
    max: maximum.value !== '' ? String(maximum.value) : undefined,
  })
  if (search.value.trim()) trackAction('search', { query: search.value.trim() })
}
</script>
<template>
  <div class="wrap page">
    <div class="eyebrow mb-2">Katalog HappyBouquet</div>
    <h1 class="display">Koleksi Buket &amp; Hadiah</h1>
    <div class="row mt-6" aria-label="Kategori">
      <button class="chip" :aria-pressed="!selected || selected === 'all'" @click="update({ cat: undefined })">
        Semua
      </button>
      <button
        v-for="c in categories"
        :key="c"
        class="chip"
        :aria-pressed="normalized(c) === normalized(selected)"
        @click="update({ cat: c })"
      >
        {{ c }}
      </button>
    </div>
    <form class="my-5 grid sm:grid-cols-[1fr_auto] gap-3" @submit.prevent="submit">
      <div class="flex gap-2">
        <input
          v-model="search"
          type="search"
          class="input"
          placeholder="Cari buket atau hadiah"
          aria-label="Cari produk"
          @search="submit"
        />
        <button class="btn shrink-0"><Icon name="ph:magnifying-glass-bold" />Cari</button>
      </div>
      <select
        class="input sm:max-w-60"
        aria-label="Urutkan produk"
        :value="sort"
        @change="update({ sort: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">Urutan katalog</option>
        <option value="asc">Harga terendah</option>
        <option value="desc">Harga tertinggi</option>
        <option value="name">Nama A–Z</option>
      </select>
      <details class="sm:col-span-2">
        <summary class="font-semibold content-center text-sm text-bronze">
          Harga dan ketersediaan {{ query('stock') || query('min') || query('max') ? '• aktif' : '' }}
        </summary>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] items-end">
          <label class="field"
            >Ketersediaan<select v-model="availability" class="input">
              <option value="">Semua produk</option>
              <option value="ready">Stok tersedia</option>
              <option value="preorder">Pre-order</option>
            </select></label
          >
          <label class="field"
            >Harga minimum<input v-model="minimum" class="input" inputmode="numeric" type="number" min="0"
          /></label>
          <label class="field"
            >Harga maksimum<input
              v-model="maximum"
              class="input"
              inputmode="numeric"
              type="number"
              :min="minimum || 0"
          /></label>
          <button class="btn btn-outline">Terapkan</button>
        </div>
      </details>
    </form>
    <div class="between mb-4 border-t border-line pt-3">
      <p aria-live="polite" class="font-bold">
        {{ results.length }} produk {{ selected && selected !== 'all' ? '• ' + selected : '' }}
      </p>
      <NuxtLink v-if="Object.keys(route.query).length" class="link" to="/products">Hapus filter</NuxtLink>
    </div>
    <ProductGrid
      :products="results.slice((page - 1) * 12, page * 12)"
      :pending="status === 'pending'"
      :failed="!!error"
      @retry="refresh()"
    >
      <p>Coba kata kunci lain atau tanyakan buket kustom ke admin.</p>
      <div class="row justify-center">
        <NuxtLink to="/products" class="btn">Lihat semua koleksi</NuxtLink>
        <a class="btn btn-wa" :href="waHref('Halo, saya mencari buket ' + (query('q') || selected))"
          >Tanya admin WA</a
        >
      </div>
    </ProductGrid>
    <div v-if="results.length > 12" class="row justify-center mt-8">
      <button class="btn btn-outline" :disabled="page <= 1" @click="update({ page: String(page - 1) })">
        Sebelumnya
      </button>
      <span>{{ page }} / {{ Math.ceil(results.length / 12) }}</span>
      <button
        class="btn btn-outline"
        :disabled="page * 12 >= results.length"
        @click="update({ page: String(page + 1) })"
      >
        Berikutnya
      </button>
    </div>
  </div>
</template>
