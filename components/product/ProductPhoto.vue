<script setup lang="ts">
const props = defineProps<{ src?: string, alt: string, eager?: boolean }>()
const failed = ref(false)
const photo = ref<HTMLImageElement>()
onMounted(() => {
  if (photo.value?.complete && !photo.value.naturalWidth) failed.value = true
})
watch(() => props.src, () => { failed.value = false })
</script>
<template>
  <div class="aspect-[4/5] bg-linen overflow-hidden grid place-items-center">
    <img ref="photo" v-if="src && src!=='/default.png' && !failed" :src="src" :alt="alt" :loading="eager?'eager':'lazy'" class="w-full h-full object-cover" @error="failed=true"/>
    <div v-else class="text-center text-xs text-muted p-2"><img class="mx-auto mb-2" width="44" src="/icon.png" alt=""/>Foto belum tersedia</div>
  </div>
</template>
