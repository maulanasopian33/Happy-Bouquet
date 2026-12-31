import { describe, it, expect } from 'vitest'
import { categoryPath, imageUrl, indexRule, publicOrigin } from '../utils/publication'
import { initialPrice } from '../utils/productOptions'
import type { Product } from '../composables/useProducts'

describe('Penerbitan publik', () => {
  it('memisahkan domain API, toko dan aset bawaan', () => {
    const origin = publicOrigin('https://contoh.id/')
    expect(origin).toBe('https://contoh.id')
    expect(publicOrigin('https://contoh.id@lain.id')).toBe('https://happybouquet.web.id')
    expect(imageUrl('/public/uploads/a.jpg','https://api.contoh.id/api',origin)).toBe('https://api.contoh.id/public/uploads/a.jpg')
    expect(imageUrl(undefined,'https://api.contoh.id/api',origin)).toBe('https://contoh.id/default.png')
  })
  it('menjaga kebijakan sistem serta alamat kategori', () => {
    expect(indexRule('/lacak-pesanan','index, follow',{index_policy:'index'})).toContain('noindex')
    expect(indexRule('/products/a','noindex, follow',{index_policy:'index'})).toContain('noindex')
    expect(indexRule('/products/a','index, follow',{index_policy:'noindex'})).toContain('noindex')
    expect(categoryPath({id:3,name:'Uang & Snack'})).toBe('/category/3-uang-snack')
  })
  it('menampilkan harga opsi awal yang sah', () => {
    expect(initialPrice({price:100000, variants:{sizes:[{name:'M',priceModifier:25000}]}} as Product)).toBe(125000)
  })
})
