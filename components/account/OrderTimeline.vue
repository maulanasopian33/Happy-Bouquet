<script setup lang="ts">
defineProps<{
  status: string
  expired?: boolean
  steps: { status: string; label: string; done: boolean }[]
}>()
</script>
<template>
  <p v-if="status === 'cancelled'" class="notice !text-danger font-bold" role="status">
    {{
      expired
        ? 'Batas pembayaran berakhir dan reservasi stok dilepas. Silakan buat pesanan baru.'
        : 'Pesanan dibatalkan'
    }}
  </p>
  <ol v-else class="border-t border-line pt-5">
    <li
      v-for="step in steps"
      :key="step.status"
      class="flex min-h-14 items-center gap-3"
      :aria-current="status === step.status ? 'step' : undefined"
      :class="[step.done ? 'text-sage' : 'text-subtle', status === step.status && 'font-extrabold']"
    >
      <Icon class="text-2xl" :name="step.done ? 'ph:check-circle-fill' : 'ph:circle'" />
      {{ step.label }} <span v-if="status === step.status" class="badge positive">Saat ini</span>
    </li>
  </ol>
</template>
