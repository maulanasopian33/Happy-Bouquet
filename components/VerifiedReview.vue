<script setup lang="ts">
const props = defineProps<{ number:string; token:string; item:{product_id:number; name:string} }>()
const api = useRuntimeConfig().public.apiUrl
const rating = ref(5)
const comment = ref('')
const busy = ref(false)
const done = ref(false)
const message = ref('')
async function send() {
  if (busy.value || done.value) return
  busy.value = true
  try {
    await $fetch(api + '/reviews', {
      method:'POST', retry:0, headers:{'X-Requested-With':'XMLHttpRequest'},
      body:{ number:props.number, token:props.token, product_id:props.item.product_id, rating:rating.value, comment:comment.value },
    })
    done.value = true
    message.value = 'Terima kasih. Admin akan meninjau ulasan sebelum ditampilkan.'
  } catch (err:any) { message.value = err.data?.message || 'Belum dapat mengirim ulasan.' }
  finally { busy.value = false }
}
</script>
<template>
  <form class="flow" @submit.prevent="send">
    <template v-if="!done">
      <label class="field">Nilai {{ item.name }}
        <select v-model.number="rating" class="input"><option v-for="n in 5" :key="n" :value="n">{{ n }} bintang</option></select>
      </label>
      <label class="field">Ulasan tanpa nama, nomor telepon, atau alamat
        <textarea class="input" v-model="comment" required minlength="3" maxlength="600" />
      </label>
      <button class="btn" :disabled="busy">Kirim ulasan</button>
    </template>
    <p role="status">{{ message }}</p>
  </form>
</template>
