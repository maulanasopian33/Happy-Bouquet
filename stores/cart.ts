import { ref, computed } from 'vue'
import { defineStore, skipHydrate } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export interface CartItem {
  id: number
  name: string
  price: number
  image: string
  quantity: number
  stock?: number
  individual?: boolean
  leadDays?: number
  greeting?: string
  date?: string
  slot?: string
  optionIds?: { size?: string; wrapping?: string; addons?: string[] }
  variants?: Record<string, string>
  cartItemId?: string // Identitas baris beserta pilihan produk
}

export const useCartStore = defineStore('cart', () => {
  const items = skipHydrate(useLocalStorage<CartItem[]>('happybouquet-cart', []))
  const isOpen = ref(false)

  const totalItems = computed(() => items.value.reduce((t, i) => t + i.quantity, 0))

  const totalPrice = computed(() => items.value.reduce((t, i) => t + i.price * i.quantity, 0))

  const formattedTotalPrice = computed(() =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(totalPrice.value)
  )

  const showCart = (open: boolean = true) => {
    isOpen.value = open
  }

  const quantityFor = (id: number, size?: string) =>
    items.value.reduce((qty, item) => qty + (item.id === id && (size===undefined || item.optionIds?.size===size) ? item.quantity : 0), 0)
  const canIncrease = (item: CartItem) => quantityFor(item.id,item.individual?item.optionIds?.size:undefined) < (item.stock ?? 99)

  const addItem = (product: CartItem) => {
    const left = (product.stock ?? 99) - quantityFor(product.id,product.individual?product.optionIds?.size:undefined)
    if (left <= 0) return
    const quantity = Math.min(Math.max(1, product.quantity || 1), left)
    const details = [product.variants || {}, product.greeting, product.date, product.slot, product.optionIds]
    const cartItemId =
      product.id +
      '-' +
      (Object.keys(product.variants || {}).length || product.greeting || product.date || product.slot
        ? JSON.stringify(details)
        : '')
    const exist = items.value.find((i) => i.cartItemId === cartItemId)
    if (exist) {
      exist.quantity += quantity
      exist.individual=product.individual
      exist.stock = product.stock
      exist.price = Number(product.price)
    } else {
      items.value.push({ ...product, price: Number(product.price), cartItemId, quantity })
    }
    showCart(true)

    // Telemetri E-Commerce: Catat event add_to_cart untuk funnel analisis (CR-0005)
    if (import.meta.client) {
      try {
        const { trackAction } = useAnalytics()
        trackAction('add_to_cart', {
          product_id: product.id,
          name: product.name,
          price: product.price,
          quantity,
        })
      } catch {
        // Silent catch untuk test environment
      }
    }
  }

  const removeItem = (cartItemId: string) => {
    items.value = items.value.filter((i) => i.cartItemId !== cartItemId)
  }

  const increase = (cartItemId: string) => {
    const item = items.value.find((i) => i.cartItemId === cartItemId)
    if (item && canIncrease(item)) item.quantity++
  }

  const decrease = (cartItemId: string) => {
    const item = items.value.find((i) => i.cartItemId === cartItemId)
    if (item && item.quantity > 1) item.quantity--
  }

  const clearCart = () => {
    items.value = []
  }

  return {
    items,
    isOpen,
    totalItems,
    totalPrice,
    formattedTotalPrice,
    showCart,
    addItem,
    quantityFor,
    canIncrease,
    removeItem,
    increase,
    decrease,
    clearCart,
  }
})
