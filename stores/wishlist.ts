import { defineStore, skipHydrate } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

export const useWishlistStore = defineStore('wishlist', () => {
  // Daftar di perangkat tidak boleh ditimpa hasil render server.
  const items = skipHydrate(useLocalStorage<{ id: number }[]>('happybouquet-wishlist', []))

  const toggleItem = (product: { id: number }) => {
    const index = items.value.findIndex((i) => i.id === product.id)
    if (index > -1) {
      items.value.splice(index, 1)
    } else {
      items.value.push({ id: product.id })
    }
  }

  const isWishlisted = (productId: number) => {
    return items.value.some((i) => i.id === productId)
  }

  const removeItem = (productId: number) => {
    const index = items.value.findIndex((i) => i.id === productId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  const clearWishlist = () => {
    items.value = []
  }

  return {
    items,
    toggleItem,
    isWishlisted,
    removeItem,
    clearWishlist,
  }
})
