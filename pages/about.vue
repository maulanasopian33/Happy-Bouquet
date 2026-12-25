<script setup lang="ts">
const { brandStory, brandValues, faqs } = useStoreSettings()
useSeo({
  title: 'Tentang kami',
  get faqs() {
    return faqs.value
  },
})
</script>
<template>
  <div class="wrap page">
    <section class="grid md:grid-cols-[1fr_340px] gap-8 items-center mb-10">
      <div class="flow max-w-2xl">
        <p class="eyebrow">Tentang kami</p>
        <h1 class="display">{{ brandStory?.title || 'HappyBouquet Leuwiliang' }}</h1>
        <p>
          {{
            brandStory?.story_p1 ||
            'Di Leuwiliang, Kabupaten Bogor, kami merangkai buket bunga, uang, snack, dan hampers sesuai momen dan pesan yang ingin Anda sampaikan.'
          }}
        </p>
        <p v-if="brandStory?.story_p2">{{ brandStory.story_p2 }}</p>
        <p v-for="value in brandValues" :key="value.title">
          <strong>{{ value.title }}</strong> {{ value.desc }}
        </p>
        <NuxtLink to="/products" class="btn justify-self-start">Lihat koleksi</NuxtLink>
      </div>
      <img
        src="/buket-pilihan.png"
        alt="Rangkaian bunga dengan pita satin"
        class="rounded-[24px] aspect-[4/5] object-cover"
      />
    </section>
    <StoreInfo />
    <h2 class="section-space mb-6">Pertanyaan umum</h2>
    <FaqList />
  </div>
</template>
