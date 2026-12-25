<script setup lang="ts">
const { message } = useNotice()
let timer: ReturnType<typeof setTimeout>
watch(message, (text) => {
  clearTimeout(timer)
  if (text)
    timer = setTimeout(() => {
      message.value = ''
    }, 4200)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <div role="status" aria-live="polite">
    <div v-if="message" class="toast between" @keydown.esc="message = ''">
      {{ message }}
      <button class="icon-btn hover:text-ink" aria-label="Tutup notifikasi" @click="message = ''">
        <Icon name="ph:x" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.toast {
  z-index: var(--hb-z-toast);
  position: fixed;
  inset: 16px 12px auto;
  margin: auto;
  max-width: 480px;
  padding: 6px 8px 6px 20px;
  background: var(--hb-obsidian);
  color: white;
  border: 1px solid var(--hb-gold);
  border-radius: 16px;
  box-shadow: var(--hb-shadow-luxe);
}
</style>
