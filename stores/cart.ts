import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export interface CartItem  {
  id: number
  name: string
  price: number
  image: string
  quantity: number
  stock?: number
  variants?: Record<string, string>
  cartItemId?: string // Unique ID for cart item including variants
}

export const useCartStore = defineStore('cart', () => {
  const items = useLocalStorage<CartItem[]>('happybouquet-cart', [])
  const isOpen = ref(false)

  const totalItems = computed(() =>
    items.value.reduce((t, i) => t + i.quantity, 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce((t, i) => t + i.price * i.quantity, 0)
  )

  const formattedTotalPrice = computed(() =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(totalPrice.value)
  )

  const showCart = (open: boolean = true) => {
    isOpen.value = open
  }

  const addItem = (product: CartItem) => {
    // Buat ID unik berdasarkan produk dan variannya
    const cartItemId = product.id + '-' + Object.values(product.variants || {}).join('-')

    const exist = items.value.find((i) => i.cartItemId === cartItemId)

    if (exist) {
      const maximum = Math.max(1, exist.stock || product.stock || 99)
      exist.quantity = Math.min(exist.quantity + (product.quantity || 1), maximum)
    } else {
      items.value.push({
        ...product,
        price: Number(product.price), // Pastikan harga adalah angka
        cartItemId: cartItemId,
        quantity: product.quantity || 1
      })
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
          quantity: product.quantity || 1,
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
    if (item) {
      const maximum = Math.max(1, item.stock || 99)
      item.quantity = Math.min(item.quantity + 1, maximum)
    }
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
    removeItem,
    increase,
    decrease,
    clearCart
  }
})
