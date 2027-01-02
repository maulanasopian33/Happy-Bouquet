<script setup lang="ts">
definePageMeta({ key: (route) => route.path })
const route = useRoute()
const { data, error } = await useProductDetail(computed(() => String(route.params.slug)))
if (!data.value)
  throw createError({ statusCode: error.value?.statusCode || 503, statusMessage: 'Produk tidak tersedia' })
const { product, related } = data.value
const {settings,error:storeError}=useStoreSettings()
if (storeError.value) throw createError({ statusCode:503, statusMessage:'Pengaturan toko belum tersedia' })
const store=settings.value
const origin=publicOrigin(store.seo_canonical_url)
const url=origin+'/products/'+product.slug
const policy=profileFrom(store.seo_merchant)
const first=selectedSize(product)
const image=first?.image||product.image
const images=[...new Set([image,...product.images].filter(path=>path && path!=='/default.png'))]
const description=product.description || product.seo?.description || product.name+' dari HappyBouquet.'
if (route.params.slug !== product.slug) await navigateTo({path:'/products/' + product.slug,query:route.query}, {redirectCode:301,replace:true})
useSeo({
  entry:product.seo,
  title: product.name,
  description: product.description || product.name + ' dari HappyBouquet.',
  image,
  imageAlt:product.imageAlts?.[image] || product.name,
  type: 'product',
  listing: {
    id:product.id,origin,url,brand:store.brand_name||'HappyBouquet',name:product.name,sku:product.sku,
    description,images,category:product.category,price:initialPrice(product),stock:product.stock,
    preorder:product.type==='preorder',rating:product.rating,reviewCount:product.reviewCount,
    shipping:policy.shipping,returns:policy.returns?{...policy.returns,url:origin+'/returns'}:undefined,
    sizes:product.variants?.individual ? optionsFor(product).sizes.map(s=>({
      id:s.id,name:product.variants?.sizes?.find(o=>o.id===s.id)?.name||s.name,
      stock:s.stock||0,sku:s.sku||'',price:product.price+s.price,image:s.image,
    })) : undefined,
  },
  breadcrumbs: [
    { name: 'Beranda', path: '/' },
    { name: 'Katalog', path: '/products' },
    { name: product.name, path: route.path },
  ],
})
</script>
<template>
  <div class="wrap pb-16">
    <nav aria-label="Jejak halaman" class="flex items-center py-1 text-sm gap-2 text-muted">
      <NuxtLink class="link inline-flex min-h-11 items-center" to="/">Beranda</NuxtLink> / <NuxtLink class="link inline-flex min-h-11 items-center" to="/products">Katalog</NuxtLink> /
      <span class="truncate">{{ product.name }}</span>
    </nav>
    <ProductDetailPage :product="product" />
    <section v-if="product.reviews?.length" class="section-space flow">
      <h2>Ulasan pembeli terverifikasi</h2>
      <article v-for="review in product.reviews" :key="review.createdAt" class="panel">
        <strong>{{ review.rating }} dari 5 bintang</strong>
        <p>{{ review.comment }}</p>
      </article>
    </section>
    <section v-if="related.length" class="section-space">
      <h2 class="mb-6">Buket serupa</h2>
      <ProductGrid :products="related" />
    </section>
  </div>
</template>
