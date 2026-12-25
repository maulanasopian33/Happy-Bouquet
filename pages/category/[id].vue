<script setup lang="ts">
const route = useRoute()
const apiUrl = useRuntimeConfig().public.apiUrl
const { data, error } = await useFetch<{ data: { name: string } }>(
  apiUrl + '/categories/' + encodeURIComponent(String(route.params.id))
)
if (error.value || !data.value?.data.name)
  throw createError({ statusCode: error.value?.statusCode || 404, statusMessage: 'Kategori tidak ditemukan' })
await navigateTo(
  { path: '/products', query: { ...route.query, cat: data.value.data.name } },
  { replace: true, redirectCode: 302 }
)
</script>
<template><div class="wrap page">Membuka kategori…</div></template>
