<script setup lang="ts">
const { promos, copyCode } = usePromos()
</script>
<template>
  <div class="bg-obsidian text-white text-xs sm:text-sm font-semibold">
    <div class="wrap flex items-center justify-center gap-2 text-center">
      <template v-if="promos[0]">
        <NuxtLink class="truncate" to="/promo">{{ promos[0].name }}</NuxtLink>
        <button class="flex items-center gap-2 min-h-12 text-gold shrink-0" @click="copyCode(promos[0].code)">
          {{ promos[0].code }} <Icon name="ph:copy" class="text-lg" /> Salin
        </button>
      </template>
      <template v-else>
        <Icon name="ph:envelope-simple" class="text-gold text-lg shrink-0" />
        <span class="py-2">Gratis kartu ucapan untuk setiap pesanan</span>
      </template>
    </div>
  </div>
</template>
