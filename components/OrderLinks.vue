<script setup lang="ts">
import { orderLinks, whatsAppLink, type OrderChannel } from '~/utils/orderChannels'
const props = defineProps<{ channels: OrderChannel[]; productId?: number; message?: string }>()
const { settings } = useStoreSettings()
const { trackChannelOutbound } = useAnalytics()
const links = computed(() => orderLinks(props.channels, settings.value, props.message))
const contact = computed(() => links.value.some(c => c.whatsapp) ? undefined :
  whatsAppLink(settings.value.whatsapp_number, props.message))
</script>

<template>
  <div v-if="contact || links.length" class="flow min-w-0">
    <a v-if="contact" class="btn btn-wa" :href="contact" target="_blank" rel="noopener noreferrer"
      @click="trackChannelOutbound('WhatsApp', productId)">
      <Icon name="ph:whatsapp-logo" /> Tanya via WhatsApp
    </a>
    <section v-if="links.length" class="flow !gap-3" aria-label="Kanal pemesanan">
      <h2 class="!text-lg">Kanal pemesanan</h2>
      <template v-for="link in links" :key="link.id">
        <a v-if="link.href" class="btn" :class="link.whatsapp ? 'btn-wa' : 'btn-outline'"
          :href="link.href" target="_blank" rel="noopener noreferrer"
          @click="trackChannelOutbound(link.name, productId)">
          <img v-if="link.image" :src="link.image" alt="" width="24" height="24" referrerpolicy="no-referrer" />
          <span v-else-if="link.symbol" aria-hidden="true">{{ link.symbol }}</span>
          <Icon v-else :name="link.whatsapp ? 'ph:whatsapp-logo' : 'ph:storefront'" />
          {{ link.whatsapp ? 'Pesan via' : 'Beli di' }} {{ link.name }}
          <Icon name="ph:arrow-up-right" />
        </a>
        <NuxtLink v-else class="btn btn-outline" to="/contact">
          <Icon name="ph:chats" /> Tanya toko tentang {{ link.name }}
        </NuxtLink>
      </template>
    </section>
  </div>
</template>

<style scoped>
.btn { overflow-wrap: anywhere; white-space: normal; }
img { object-fit: contain; border-radius: .25rem; }
</style>
