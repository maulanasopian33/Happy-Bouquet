<script setup lang="ts">
const { waHref } = useStoreSettings()
const name = ref('')
const text = ref('')
useSeo({ title: 'Hubungi kami' })
function submit() {
  window.open(
    waHref('Halo HappyBouquet, saya ' + name.value.trim() + '.\n' + text.value.trim()),
    '_blank',
    'noopener'
  )
}
</script>
<template>
  <div class="wrap page flow !gap-6">
    <h1 class="display">Hubungi kami</h1>
    <StoreInfo />
    <form class="panel flow" @submit.prevent="submit">
      <h2>Kirim pertanyaan</h2>
      <label class="field"
        >Nama<input v-model="name" class="input" required maxlength="100" autocomplete="name"
      /></label>
      <label class="field">Pesan<textarea v-model="text" class="input" required maxlength="800" rows="4" /></label>
      <button class="btn btn-wa justify-self-start" :disabled="!name.trim() || !text.trim()">
        <Icon name="ph:whatsapp-logo" />Buka pesan di WhatsApp
      </button>
    </form>
  </div>
</template>
