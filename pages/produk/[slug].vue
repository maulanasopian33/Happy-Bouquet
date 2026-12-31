<script setup lang="ts">
const route = useRoute()
const {data,error} = await useProductDetail(computed(()=>String(route.params.slug)))
if (!data.value) throw createError({statusCode:error.value?.statusCode || 503,statusMessage:'Produk tidak tersedia'})
await navigateTo('/products/' + data.value.product.slug,{redirectCode:301,replace:true})
</script>
<template><p>Membuka halaman produk…</p></template>
