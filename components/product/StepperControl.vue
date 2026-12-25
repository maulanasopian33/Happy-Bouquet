<script setup lang="ts">
const quantity = defineModel<number>({ required: true })
defineProps<{ max: number; name: string }>()
</script>
<template>
  <div class="inline-flex items-center border border-line rounded-xl bg-white shrink-0">
    <button
      type="button"
      class="icon-btn !min-h-12"
      :aria-label="'Kurangi ' + name"
      :disabled="quantity <= 1"
      @click="quantity--"
    >
      <Icon name="ph:minus" class="text-base" />
    </button>
    <output class="min-w-7 text-center price">{{ quantity }}</output>
    <button
      type="button"
      class="icon-btn !min-h-12"
      :aria-label="'Tambah ' + name"
      :disabled="quantity >= max"
      @click="quantity++"
    >
      <Icon name="ph:plus" class="text-base" />
    </button>
  </div>
</template>
