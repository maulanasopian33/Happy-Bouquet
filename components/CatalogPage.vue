<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const api = useRuntimeConfig().public.apiUrl
const { waHref } = useStoreSettings()
const { trackAction } = useAnalytics()
const { data: groups, error: groupError } = await useCategories()
const categories = computed(() => (groups.value?.data || []).filter(c => c.product_count > 0))
const query = (key:string) => String(route.query[key] || '')
const categoryId = Number(String(route.params.id || '').split('-')[0])
const category = categories.value.find(c => c.id === categoryId || (!categoryId && c.name === query('cat')))
if (route.params.id && !category) throw createError({statusCode:groupError.value ? 503 : 404,statusMessage:'Kategori tidak tersedia'})
if (category && categoryPath(category) !== route.path) {
  await navigateTo({path:categoryPath(category),query:{...route.query,cat:undefined}}, {redirectCode:301,replace:true})
}
const selected = category?.name || ''
const categoryLinks=computed(()=>categories.value.filter(row=>Number(row.available_count)!==0 || row.id===category?.id))
const page = computed(() => Math.max(1, Math.floor(Number(query('page'))) || 1))
const search = ref(query('q'))
const minimum = ref(query('min'))
const maximum = ref(query('max'))
const availability = ref(query('stock'))
const sort = computed(() => query('sort'))
const args = computed(() => ({
  limit:12,page:page.value,active:true,category_id:category?.id, q:query('q') || undefined,
  stock:query('stock') || undefined, sort:sort.value || undefined,min:query('min') || undefined,max:query('max') || undefined,
}))
const { data, status, error, refresh } = await useAsyncData(() => 'catalog:' + JSON.stringify(args.value), async () => {
  const res = await $fetch<{data:{rows:any[];total:number}}>(api + '/products',{query:args.value,retry:0})
  return { rows:res.data.rows.map(p=>mapProduct(p,api)), total:res.data.total }
})
if (error.value && import.meta.server) setResponseStatus(error.value.statusCode === 422 ? 400 : 503)
const results = computed(() => data.value?.rows || [])
const total = computed(() => data.value?.total || 0)
if (!error.value && page.value > Math.max(1,Math.ceil(total.value/12))) throw createError({statusCode:404,statusMessage:'Halaman tidak ditemukan'})
const title = selected || 'Koleksi Buket & Hadiah'
useSeo({
  title, entry:category?.seo, get list() { return results.value },
  description:'Pilih ' + title.toLowerCase() + ' sesuai anggaran, ketersediaan dan jadwal pemberian hadiah.',
  breadcrumbs:category ? [{name:'Beranda',path:'/'},{name:'Katalog',path:'/products'},{name:title,path:route.path}] : undefined,
})
const pageLink = (number:number) => ({path:route.path,query:{...route.query,page:number > 1 ? String(number) : undefined}})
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
  if (search.value.trim()) trackAction('search')
}
</script>
<template>
  <div class="wrap page">
    <div class="eyebrow mb-2">Katalog HappyBouquet</div>
    <h1 class="display">{{ title }}</h1>
    <p v-if="category" class="mt-3">{{ category.seo?.description || 'Pilih ' + category.name + ' dari koleksi yang tersedia dan periksa waktu persiapannya.' }}</p>
    <nav v-if="category" aria-label="Jejak halaman" class="row my-3"><NuxtLink class="link inline-flex items-center min-h-11" to="/">Beranda</NuxtLink> / <NuxtLink class="link inline-flex items-center min-h-11" to="/products">Katalog</NuxtLink> / {{ selected }}</nav>
    <nav class="row mt-6" aria-label="Kategori">
      <NuxtLink class="chip" to="/products" :aria-current="!selected?'page':undefined">Semua</NuxtLink>
      <NuxtLink v-for="c in categoryLinks" :key="c.id" class="chip" :aria-current="c.id===category?.id?'page':undefined" :to="categoryPath(c)">
        {{ c.name }}
      </NuxtLink>
    </nav>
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
              <option value="available">Semua yang tersedia</option>
              <option value="ready">Siap dipesan</option>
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
        {{ total }} produk {{ selected && selected !== 'all' ? '• ' + selected : '' }}
      </p>
      <NuxtLink v-if="Object.keys(route.query).length" class="link" to="/products">Hapus filter</NuxtLink>
    </div>
    <ProductGrid
      :products="results"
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
    <nav v-if="total > 12" aria-label="Halaman katalog" class="row justify-center mt-8">
      <NuxtLink v-if="page > 1" class="btn btn-outline" :to="pageLink(page-1)">Sebelumnya</NuxtLink>
      <span>{{ page }} / {{ Math.ceil(total / 12) }}</span>
      <NuxtLink v-if="page * 12 < total" class="btn btn-outline" :to="pageLink(page+1)">Berikutnya</NuxtLink>
    </nav>
  </div>
</template>
