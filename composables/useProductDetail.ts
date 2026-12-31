import type { Ref } from 'vue'

export const useProductDetail = (slug: Ref<string>) => {
  const api = useRuntimeConfig().public.apiUrl
  return useAsyncData(() => 'product:' + slug.value, async () => {
    const result = await $fetch<{data:any}>(api + '/products/slug/' + encodeURIComponent(slug.value), {retry:0})
      .catch(error => { throw createError({statusCode:error.statusCode === 404 ? 404 : 503, statusMessage:'Produk tidak tersedia'}) })
    if (!result.data?.is_active) throw createError({statusCode:404,statusMessage:'Produk tidak ditemukan'})
    return { product:mapProduct(result.data,api), related:(result.data.related || []).map((p:any) => mapProduct(p,api)) }
  })
}
