import type { Product } from '../composables/useProducts'

export function optionsFor(product: Product) {
  const category = product.category?.toLowerCase() || ''
  const kind=product.variants?.kind
  const flower = kind ? kind==='flower' : category.includes('bunga')
  const label = (kind ? kind==='money' : category.includes('uang'))
    ? 'Jumlah slot uang'
    : (kind ? kind==='package' : /snack|hampers/.test(category))
      ? 'Pilihan paket'
      : 'Ukuran buket'
  const raw = product.variants
  const sizes = Array.isArray(raw?.sizes)
    ? raw.sizes.flatMap((s, i) => {
        const title = s?.name || s?.label
        if (!title || (!kind && !flower && /tangkai|mawar/i.test(title))) return []
        const details = [flower && s.stems && !/tangkai/i.test(title) && s.stems, s.diameter].filter(Boolean)
        const price = Number(s.priceModifier ?? 0)
        if (!Number.isFinite(price) || product.price + price <= 0) return []
        return [{ id: s.id || String(i), image:s.photo_url, sku:s.sku,
          stock:raw.individual ? Number(s.stock)||0 : undefined, name: [title, ...details].join(' • '), price }]
      })
    : []
  const wrappings = Array.isArray(raw?.wrappings) ? raw.wrappings.filter((w) => w?.name) : []
  const addons = Array.isArray(raw?.addons)
    ? raw.addons
        .filter((a) => a?.name && a.active!==false && Number(a.price) >= 0)
        .map((a, i) => ({ ...a, id: a.id || String(i), price: Number(a.price) }))
    : []
  return { label, sizes, wrappings, addons }
}

export const deliverySlots = ['Pagi (09.00–12.00)', 'Siang (13.00–16.00)', 'Sore (17.00–20.00)']

export function earliestDate(days = 1, now = Date.now()) {
  const dayMs = 86400000
  return new Date(now + 7 * 3600000 + Math.max(1, Math.ceil(Number(days) || 1)) * dayMs).toISOString().slice(0, 10)
}

export function selectedSize(product:Product,id?:unknown) {
  const {sizes}=optionsFor(product)
  return sizes.find(s=>s.id===id) || sizes.find(s=>s.stock!==0) || sizes[0]
}
export const initialPrice = (product: Product) => product.price + (selectedSize(product)?.price || 0)
