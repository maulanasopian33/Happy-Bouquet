import type { Ref } from 'vue'
import type { Product } from './useProducts'

export const useProductDetail = (slug: Ref<string>) => {
  const api = useRuntimeConfig().public.apiUrl
  return useAsyncData(
    () => 'product:' + slug.value,
    async () => {
      const key = slug.value
      const active = $fetch<{ data: any[] }>(api + '/products?active=true')
        .then((res) => res.data.map((p) => mapProduct(p, api)))
        .catch(() => [] as Product[])
      const [list, detail] = await Promise.all([
        active,
        /^\d+$/.test(key) ? undefined : $fetch<{ data: any }>(api + '/products/slug/' + encodeURIComponent(key)),
      ])
      const product =
        detail?.data && detail.data.is_active !== false
          ? mapProduct(detail.data, api)
          : list.find((p) => String(p.id) === key)
      if (!product) throw createError({ statusCode: 404, statusMessage: 'Produk tidak ditemukan' })
      const related = list
        .filter((p) => p.category === product.category && p.id !== product.id && p.stock > 0)
        .slice(0, 4)
      return { product, related }
    }
  )
}
