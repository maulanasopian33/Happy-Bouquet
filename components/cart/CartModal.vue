<script setup lang="ts">
const cart = useCartStore()
const removing = ref<string>()
function confirmRemoval() {
  if (removing.value) cart.removeItem(removing.value)
  removing.value = undefined
}
function close() {
  cart.showCart(false)
}
</script>
<template>
  <StoreDialog title="Keranjang Anda" @close="close">
    <div v-if="!cart.items.length" class="empty">
      <Icon name="ph:shopping-bag-open" class="text-5xl text-bronze" />
      <p>Keranjang masih kosong.</p>
      <NuxtLink class="btn" to="/products" @click="close">Lihat koleksi</NuxtLink>
    </div>
    <template v-else>
      <div v-for="item in cart.items" :key="item.cartItemId" class="flex gap-3 mb-5 pb-4 border-b border-line">
        <ProductPhoto class="w-16 self-start rounded-xl shrink-0" :src="item.image" :alt="item.name" />
        <div class="min-w-0 grow">
          <h3 class="text-base">{{ item.name }}</h3>
          <p v-for="(value, key) in item.variants" :key="key" class="text-sm text-muted">
            {{ key }} • {{ value }}
          </p>
          <p v-if="item.greeting" class="text-sm italic">“{{ item.greeting }}”</p>
          <p v-if="item.date || item.slot" class="text-sm text-muted">{{ item.date }} {{ item.slot }}</p>
          <p class="price mt-2">{{ money(item.price * item.quantity) }}</p>
          <div v-if="removing === item.cartItemId" class="row mt-3">
            <button class="btn btn-outline" @click="removing = undefined">Batal</button>
            <button
              class="btn"
              @click="confirmRemoval"
            >
              Ya, hapus
            </button>
          </div>
          <div v-else class="between mt-3">
            <StepperControl
              v-model="item.quantity"
              :name="item.name"
              :max="cart.canIncrease(item) ? item.quantity + 1 : item.quantity"
            />
            <button
              class="icon-btn text-danger"
              :aria-label="'Hapus ' + item.name"
              @click="removing = item.cartItemId"
            >
              <Icon name="ph:trash" />
            </button>
          </div>
        </div>
      </div>
      <div class="sticky bottom-0 bg-white pt-3 flow">
        <p class="between">
          Subtotal <strong class="price">{{ money(cart.totalPrice) }}</strong>
        </p>
        <NuxtLink class="btn" to="/checkout" @click="close"
          >Lanjut ke checkout <Icon name="ph:arrow-right-bold"
        /></NuxtLink>
      </div>
    </template>
  </StoreDialog>
</template>
