<script setup lang="ts">
definePageMeta({ key: (route) => route.path })
const route = useRoute()
const { data, error } = await useProductDetail(computed(() => String(route.params.slug)))
if (!data.value)
  throw createError({ statusCode: error.value?.statusCode || 503, statusMessage: 'Produk tidak tersedia' })
const { product, related } = data.value
if (route.params.slug !== product.slug) await navigateTo('/products/' + product.slug, {redirectCode:301,replace:true})
useSeo({
  entry:product.seo,
  title: product.name,
  description: product.description || product.name + ' dari HappyBouquet.',
  image: product.image,
  type: 'product',
  product: {
    ...product,
    price:initialPrice(product),
    sku: String(product.id),
    availability: !product.stock ? 'OutOfStock' : product.type === 'preorder' ? 'PreOrder' : 'InStock',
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
    <nav aria-label="Jejak halaman" class="flex items-center py-3 text-sm gap-2 text-muted">
      <NuxtLink class="link" to="/">Beranda</NuxtLink> / <NuxtLink class="link" to="/products">Katalog</NuxtLink> /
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
