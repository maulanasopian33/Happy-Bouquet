<script setup lang="ts">
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog
    ref="dialog"
    class="store-dialog"
    aria-labelledby="dialog-heading"
    @cancel.prevent="emit('close')"
    @click.self="emit('close')"
  >
    <div class="bg-white">
      <div class="between sticky top-0 bg-white px-5 py-3 border-b border-line z-10">
        <h2 id="dialog-heading" class="text-xl">{{ title }}</h2>
        <button class="icon-btn" aria-label="Tutup" @click="emit('close')"><Icon name="ph:x-bold" /></button>
      </div>
      <div class="p-5"><slot /></div>
    </div>
  </dialog>
</template>

<style scoped>
.store-dialog {
  margin: auto;
  width: min(540px, calc(100% - 24px));
  max-width: none;
  max-height: 85dvh;
  color: var(--hb-ink);
  border-radius: 24px;
  overscroll-behavior: contain;
  box-shadow: var(--hb-shadow-luxe);
  z-index: var(--hb-z-modal);
}
.store-dialog::backdrop {
  background: rgb(24 24 24 / 54%);
  backdrop-filter: blur(3px);
}
</style>
