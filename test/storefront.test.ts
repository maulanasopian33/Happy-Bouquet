import { describe, expect, it } from 'vitest'
import { mapProduct } from '../composables/useProducts'
import { activePromos } from '../composables/usePromos'
import { optionsFor, earliestDate } from '../utils/productOptions'
import { cartProblem, manualOrderPattern, orderMessage, orderPattern, orderPayload, sharedCartSchedule, validPhone } from '../utils/checkout'
import type { CartItem } from '../stores/cart'

const api = 'https://api.example.test/api'
const raw = {
  id: 2,
  name: 'Buket',
  price: '120000.00',
  is_active: true,
  stock: '2',
  category: { name: 'Buket Bunga' },
}
const item: CartItem = { id: 2, name: 'Buket', price: 120000, quantity: 2, image: '' }

describe('Katalog berdasarkan API', () => {
  it('menerima produk uji aktif dan mempertahankan stok serta ulasan nol', () => {
    const p = mapProduct(
      { ...raw, name: 'Test Produk', stock: '0', rating: '4.9', review_count: '0', category: null },
      api
    )
    expect(p.name).toBe('Test Produk')
    expect(p.stock).toBe(0)
    expect(p.rating).toBeUndefined()
    expect(p.reviewCount).toBe(0)
    expect(p.originalPrice).toBeUndefined()
  })
  it('memakai foto galeri yang tersedia tanpa duplikat', () => {
    const p = mapProduct({ ...raw, gallery_urls: '["/foto.jpg",null,"foto.jpg"]' }, api)
    expect(p.images).toEqual(['https://api.example.test/foto.jpg'])
    expect(p.image).toBe(p.images[0])
  })
  it('menyaring promo kedaluwarsa sekalipun berstatus aktif', () => {
    const promo = {
      id: '1',
      name: 'Promo',
      code: 'KODE',
      status: 'active',
      minOrderAmount: 0,
      startDate: '2026-07-01',
      endDate: '2026-08-01',
    }
    expect(activePromos([promo], Date.parse('2026-08-01'))).toEqual([])
    expect(activePromos([promo, { ...promo, status: 'inactive' }], Date.parse('2026-07-01'))).toEqual([promo])
  })
  it.each(['Buket Uang', 'Buket Snack', 'Hampers', 'Buket Bulan'])('menghormati pilihan yang diisi admin pada %s', (category) => {
    const p = mapProduct(
      {
        ...raw,
        category,
        variants: JSON.stringify({
          sizes: [{ name: '10 Tangkai' }, { name: 'Paket', stems: 'Mawar', priceModifier: '1200' }],
        }),
      },
      api
    )
    const opts = optionsFor(p)
    expect(opts.sizes).toEqual([
      { id: '0', name: '10 Tangkai', price: 0 },
      { id: '1', name: 'Paket • Mawar', price: 1200 },
    ])
    expect(opts.addons).toEqual([])
  })
  it('menerima harga pilihan API dan memeriksa perubahan sebelum checkout', () => {
    const p = mapProduct({ ...raw, variants: { sizes: [{ name: 'Besar', priceModifier: 15000 }] } }, api)
    const configured = { ...item, variants: { 'Ukuran buket': 'Besar' }, price: 135000 }
    expect(cartProblem([configured], [p])).toBe('')
    expect(cartProblem([item], [p])).toContain('berubah')
    expect(cartProblem([configured, { ...configured, quantity: 1 }], [p])).toContain('Stok')
    expect(cartProblem([configured], [])).toContain('Stok')
  })
})

describe('Pesanan publik', () => {
  it('hanya memakai jadwal awal jika semua item terjadwal sama', () => {
    expect(
      sharedCartSchedule([
        { ...item, date: '2027-01-02', slot: 'Pagi' },
        { ...item, date: '2027-01-02', slot: 'Pagi' },
      ])
    ).toEqual({ conflict: false, schedule: { date: '2027-01-02', slot: 'Pagi' } })
    expect(
      sharedCartSchedule([
        { ...item, date: '2027-01-02', slot: 'Pagi' },
        { ...item, date: '2027-01-03', slot: 'Sore' },
      ])
    ).toEqual({ conflict: true, schedule: undefined })
  })
  it('menghitung H+1 dan pre-order dari tanggal WIB', () => {
    const now = Date.parse('2026-12-31T17:05:00Z')
    expect(earliestDate(0, now)).toBe('2027-01-02')
    expect(earliestDate(3, now)).toBe('2027-01-04')
  })
  it('memeriksa nomor telepon dan nomor pesanan', () => {
    expect(validPhone('+62 812-3456-7890')).toBe(true)
    expect(validPhone('08')).toBe(false)
    expect(orderPattern.test('HB-251226-1234')).toBe(true)
    expect(orderPattern.test('HB-1234')).toBe(false)
    expect(manualOrderPattern.test('ORD-20261230-001')).toBe(true)
    expect(manualOrderPattern.test('ORD-20261230-01')).toBe(false)
  })
  it.each(['Web', 'WhatsApp'] as const)(
    'mengirim ID produk, opsi ongkir/pembayaran, dan menjaga privasi kartu pada kanal %s',
    (channel) => {
      const payload = orderPayload([{ ...item, greeting: 'Pesan pribadi' }], {
        name: 'Ayu',
        phone: '081234567890',
        address: '',
        date: '',
        slot: '',
        bank: 'QRIS',
        channel,
        payment:
          channel === 'Web'
            ? { id: 'dp_50', name: 'DP 50%', rate: 0.5 }
            : { id: 'full_payment', name: 'Pembayaran penuh', rate: 1 },
        shipping: channel === 'Web' ? { id: 1, name: 'Standar', cost: 15000 } : undefined,
      })
      expect(payload.channel).toBe(channel)
      expect(payload.items).toEqual([
        { product_id: 2, qty: 2, variants: {}, greeting: 'Pesan pribadi' },
      ])
      expect(payload.items[0]).not.toHaveProperty('price')
      expect(payload.shipping_option_id).toBe(channel === 'Web' ? 1 : undefined)
      expect(payload.payment_method_id).toBe(channel === 'Web' ? 'dp_50' : undefined)
      expect(payload.notes).not.toContain('Pesan pribadi')
      expect(payload.notes).not.toContain('15.000')
      expect(payload).not.toHaveProperty('payment_type')
      expect(payload.delivery_date).toBeUndefined()
      expect(orderMessage(payload, 'HB-251226-1234', 255000, '/tracking', [
        { name: 'Buket', qty: 2, price: 120000 },
      ])).toContain('240.000')
      expect(orderMessage({ ...payload, delivery_date: '2027-01-02', delivery_slot: 'Pagi' }, 'HB-251226-1234', 255000, '/tracking', [
        { name: 'Buket', qty: 2, price: 120000 },
      ])).toContain('Pagi WIB')
    }
  )
})
