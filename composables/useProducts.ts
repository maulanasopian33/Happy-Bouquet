import { ref } from 'vue'

export interface ProductVariantItem {
  id: string
  name: string
  label?: string
  stock?: number
  sku?: string
  photo_url?: string
  stems?: string
  priceModifier: number
  priceModifierText?: string
  diameter?: string
}

export interface ProductWrappingItem {
  id?: string
  name: string
  color: string
}

export interface ProductAddonItem {
  active?:boolean
  id: string
  name: string
  price: number
}

export interface ProductVariants {
  kind?: 'flower'|'money'|'package'|'other'
  individual?: boolean
  sizes?: ProductVariantItem[]
  wrappings?: ProductWrappingItem[]
  addons?: ProductAddonItem[]
}

export interface KeyValueSpec {
  label: string
  value: string
}

export interface CareInstructionItem {
  step: number
  title: string
  description: string
}

export interface ProductSpecifications {
  composition?: KeyValueSpec[]
  dimensions?: KeyValueSpec[]
  careInstructions?: CareInstructionItem[]
}

export interface Product {
  sku?: string
  imageAlts?: Record<string,string>
  id: number
  seo?: import('../utils/publication').SeoEntry
  slug: string
  name: string
  price: number
  originalPrice?: number
  image: string
  description: string
  stock: number
  variants: ProductVariants | null
  rating?: number
  reviewCount?: number
  reviews?: { rating:number; comment:string; createdAt:string }[]
  images: string[]
  galleryUrls?: string[]
  specifications?: ProductSpecifications | null
  categoryId?: number
  category?: string
  type?: string
  preorderDuration?: number
  // Channel order produk dari API (bentuk: { name, icon_url, ProductOrderChannel: { store_url } })
  orderChannels: import('../utils/orderChannels').OrderChannel[]
}

// photo_url API berupa path relatif ("public/uploads/...") atau URL absolut.
// Origin diambil dari apiUrl — jangan replace('/api','') karena memotong 'https://api.' juga.
export const resolveImageUrl = (photo: string | undefined | null, apiUrl: string): string => {
  if (typeof photo !== 'string' || !photo.trim()) return '/default.png'
  if (/^https?:\/\//.test(photo)) return photo
  return `${new URL(apiUrl).origin}/${photo.replace(/^\/+/, '')}`
}

export const safeJsonParse = (val: any) => {
  if (!val) return null
  if (typeof val === 'object') return val
  try {
    return JSON.parse(val)
  } catch {
    return val
  }
}

export const mapProduct = (p: any, apiUrl: string): Product => {
  const imageUrl = resolveImageUrl(p.photo_url, apiUrl)
  const rawGallery = safeJsonParse(p.gallery_urls)
  const extraImages = Array.isArray(rawGallery)
    ? rawGallery
        .filter((img) => typeof img === 'string' && img)
        .map((img: string) => resolveImageUrl(img, apiUrl))
        .filter(Boolean)
    : []
  const allImages = [...new Set<string>([...(p.photo_url ? [imageUrl] : []), ...extraImages])]
  const rawVariants = safeJsonParse(safeJsonParse(p.variants))
  const parsedVariants: ProductVariants | null = rawVariants && typeof rawVariants === 'object'
    ? { ...rawVariants } : null
  if (Array.isArray(parsedVariants?.sizes)) {
    parsedVariants.sizes = parsedVariants.sizes.map(s => s?.photo_url
      ? { ...s, photo_url: resolveImageUrl(s.photo_url, apiUrl) } : s)
  }
  const parsedSpecs = safeJsonParse(safeJsonParse(p.specifications))

  return {
    id: p.id,
    sku:p.sku,
    imageAlts:Object.fromEntries(Object.entries(p.image_alts||{}).map(([key,alt])=>[resolveImageUrl(key,apiUrl),String(alt)])),
    seo:p.seo,
    slug:
      p.slug ||
      (p.name
        ? p.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '')
        : `product-${p.id}`),
    name: p.name,
    price: Number(p.price),
    originalPrice: Number(p.strike_price) > Number(p.price) ? Number(p.strike_price) : undefined,
    image: allImages[0] || imageUrl,
    description: /^(sadasd|test)$/i.test(p.description?.trim()) ? '' : p.description || '',
    stock: Math.max(0, Math.floor(Number(p.stock) || 0)),
    variants: parsedVariants || null,
    reviews:p.reviews,
    rating: Number(p.review_count) > 0 && Number(p.rating) > 0 ? Number(p.rating) : undefined,
    reviewCount: Number(p.review_count) || 0,
    images: allImages.length > 0 ? allImages : [imageUrl],
    galleryUrls: extraImages,
    specifications: parsedSpecs || null,
    categoryId: p.category_id ?? p.category?.id,
    category: p.category && typeof p.category === 'object' ? p.category.name || p.category.NAME : p.category,
    type: p.type,
    preorderDuration: p.preorder_duration,
    orderChannels: Array.isArray(p.orderChannels) ? p.orderChannels : [],
  }
}

export function useCatalog(ids?: () => number[]) {
  const api = useRuntimeConfig().public.apiUrl
  return useAsyncData(() => ids ? 'wishlist:' + ids().join(',') : 'featured', async () => {
    const selected = ids?.()
    const items: Product[] = []
    for (let offset=0; offset<(selected?.length ?? 1); offset+=100) {
      const response = await $fetch<{data:{rows:any[]}}>(api + '/products', {query:{
        active:true,limit:selected ? 100 : 24, ids:selected?.slice(offset,offset+100).join(','),
        stock:selected ? undefined : 'available',
      }})
      items.push(...response.data.rows.map(p=>mapProduct(p,api)))
    }
    return items
  })
}

export function useCategories() {
  const apiUrl = useRuntimeConfig().public.apiUrl
  return useFetch<{ data: { id: number; name: string; product_count:number; available_count?:number; seo?:import('../utils/publication').SeoEntry }[] }>(apiUrl + '/categories', { key: 'store-categories' })
}
