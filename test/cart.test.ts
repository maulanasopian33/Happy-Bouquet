import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia, shouldHydrate } from 'pinia'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { toRaw } from 'vue'

const productA = { id: 1, name: 'Buket Mawar', price: 150_000, image: 'a.jpg' }
const productB = { id: 2, name: 'Buket Tulip', price: 200_000, image: 'b.jpg' }

describe('useCartStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('addItem membuat item baru dengan quantity 1 dan cartItemId', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, quantity: 0 as any })
    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].quantity).toBe(1)
    expect(cart.items[0].cartItemId).toBe('1-')
    expect(cart.totalItems).toBe(1)
    expect(cart.totalPrice).toBe(150_000)
  })

  it('addItem produk sama (tanpa varian) menumpuk quantity', () => {
    const cart = useCartStore()
    cart.addItem(productA)
    cart.addItem(productA)
    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].quantity).toBe(2)
  })

  it('varian berbeda = item terpisah', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, variants: { warna: 'Pink' } })
    cart.addItem({ ...productA, variants: { warna: 'Putih' } })
    expect(cart.items).toHaveLength(2)
  })

  it('increase/decrease; decrease berhenti di 1', () => {
    const cart = useCartStore()
    cart.addItem(productA)
    const id = cart.items[0].cartItemId!
    cart.increase(id)
    cart.increase(id)
    expect(cart.items[0].quantity).toBe(3)
    cart.decrease(id)
    expect(cart.items[0].quantity).toBe(2)
    cart.decrease(id)
    cart.decrease(id)
    cart.decrease(id)
    expect(cart.items[0].quantity).toBe(1)
  })

  it('removeItem dan clearCart', () => {
    const cart = useCartStore()
    cart.addItem(productA)
    cart.addItem(productB)
    cart.removeItem('1-')
    expect(cart.items).toHaveLength(1)
    cart.clearCart()
    expect(cart.items).toHaveLength(0)
    expect(cart.totalItems).toBe(0)
    expect(cart.totalPrice).toBe(0)
  })

  it('melindungi isi perangkat dari status kosong server', () => {
    expect(shouldHydrate(toRaw(useCartStore()).items)).toBe(false)
    expect(shouldHydrate(toRaw(useWishlistStore()).items)).toBe(false)
  })

  it('menghormati stok nol dan membatasi stok lintas varian', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, stock: 0, quantity: 1 })
    expect(cart.items).toHaveLength(0)
    cart.addItem({ ...productA, quantity: 2, stock: 3, variants: { warna: 'Putih' } })
    cart.addItem({ ...productA, quantity: 4, stock: 3, variants: { warna: 'Krem' } })
    cart.increase(cart.items[0].cartItemId!)
    expect(cart.quantityFor(1)).toBe(3)
    expect(cart.items.map((i) => i.quantity)).toEqual([2, 1])
  })

  it('memisahkan pesan kartu yang berbeda', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, quantity: 1, greeting: 'Selamat wisuda' })
    cart.addItem({ ...productA, quantity: 1, greeting: 'Terima kasih' })
    expect(cart.items).toHaveLength(2)
  })

  it('totalPrice menghitung harga x quantity', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, quantity: 2 })
    cart.addItem(productB)
    expect(cart.totalPrice).toBe(150_000 * 2 + 200_000)
  })

  it('kuantitas tidak melebihi stok produk', () => {
    const cart = useCartStore()
    cart.addItem({ ...productA, quantity: 2, stock: 3 })
    const id = cart.items[0].cartItemId!

    cart.increase(id)
    cart.increase(id)
    cart.increase(id)

    expect(cart.items[0].quantity).toBe(3)

    cart.addItem({ ...productA, quantity: 5, stock: 3 })
    expect(cart.items[0].quantity).toBe(3)
  })
})
