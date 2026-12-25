<script setup lang="ts">
const props = defineProps<{ src?: string; alt: string; eager?: boolean }>()
const failed = ref(false)
const photo = ref<HTMLImageElement>()
onMounted(() => {
  if (photo.value?.complete && !photo.value.naturalWidth) failed.value = true
})
watch(
  () => props.src,
  () => {
    failed.value = false
  }
)
</script>
<template>
  <div class="aspect-[4/5] bg-linen overflow-hidden grid grid-rows-[minmax(0,1fr)] place-items-center">
    <img
      ref="photo"
      v-if="src && src !== '/default.png' && !failed"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      class="w-full h-full object-contain"
      @error="failed = true"
    />
    <div v-else class="photo-empty text-center text-xs text-muted p-2">
      <img class="mx-auto mb-2" width="44" src="/icon.png" alt="" /><span>Foto belum tersedia</span>
    </div>
  </div>
</template>
<style scoped>
.photo-empty {
  container-type: inline-size;
  width: 100%;
}
@container (width < 74px) {
  .photo-empty img {
    width: 24px;
    margin: 0 auto;
  }
  .photo-empty span {
    display: none;
  }
}
</style>
