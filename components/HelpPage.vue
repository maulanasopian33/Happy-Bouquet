<script setup lang="ts">
import { helpGroups } from '~/utils/helpPages'

defineProps<{ title: string; effective?: string; contact?: string; question?: string }>()
const route = useRoute()
const { waHref, error, refresh } = useStoreSettings()
const { trackChannelOutbound } = useAnalytics()
const expanded = ref(false)
const toggle = ref<HTMLButtonElement>()
function closeTopics() {
  if (expanded.value) {
    expanded.value = false
    toggle.value?.focus()
  }
}
</script>

<template>
  <div class="wrap page help">
    <nav class="topics card" aria-label="Topik bantuan" @keydown.esc="closeTopics">
      <button ref="toggle" type="button" class="between w-full px-5 py-4 font-bold lg:hidden"
        :aria-expanded="expanded" aria-controls="help-links" @click="expanded = !expanded">
        <span class="flex items-center gap-3"><Icon name="ph:list" class="text-xl text-bronze" />Pilih topik bantuan</span>
        <Icon name="ph:caret-down-bold" :class="{ 'rotate-180': expanded }" />
      </button>
      <div id="help-links" class="p-3 pt-0 lg:block lg:p-4" :class="{ hidden: !expanded }">
        <div v-for="group in helpGroups" :key="group.label" class="group-links">
          <p class="eyebrow px-3 py-2">{{ group.label }}</p>
          <NuxtLink v-for="page in group.pages" :key="page.url" :to="page.url" class="topic"
            :aria-current="route.path.replace(/\/$/, '') === page.url ? 'page' : undefined">
            <Icon :name="page.icon" class="shrink-0 text-xl" />
            {{ page.title }}
          </NuxtLink>
        </div>
      </div>
    </nav>
    <div class="flow !gap-6">
      <header class="flow !gap-3">
        <p class="eyebrow">Pusat bantuan</p>
        <h1 class="display">{{ title }}</h1>
        <p v-if="effective && !error" class="text-muted">
          Berlaku sejak <time :datetime="effective">{{ new Date(effective).toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }) }}</time>
        </p>
      </header>
      <div v-if="error" class="notice" role="alert">
        <p>Informasi toko belum dapat dimuat. Silakan coba lagi atau hubungi tim kami.</p>
        <button class="link min-h-12" type="button" @click="refresh()">Coba lagi</button>
      </div>
      <slot v-else />
      <aside class="notice flex flex-wrap items-center justify-between gap-4 sm:!p-6">
        <div>
          <p class="font-bold text-ink">Masih ada pertanyaan?</p>
          <NuxtLink class="link inline-flex min-h-12 items-center" to="/contact">Lihat kontak toko</NuxtLink>
        </div>
        <a :href="waHref(question)" @click="trackChannelOutbound('WhatsApp')" class="btn btn-wa w-full sm:w-auto">
          <Icon name="ph:whatsapp-logo" aria-hidden="true" />{{ contact || 'Tanya lewat WhatsApp' }}
        </a>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.help { max-width: 1140px; display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: 1.5rem; overflow-wrap: anywhere; }
.group-links + .group-links { margin-top: .875rem; padding-top: .875rem; border-top: 1px solid var(--hb-border); }
.topic { display: flex; align-items: center; gap: .75rem; padding: .75rem; min-height: 3rem; border-radius: .75rem; font-size: .9375rem; font-weight: 600; line-height: 1.55; }
.topic:hover { background: var(--hb-linen); }
.topic[aria-current="page"] { background: var(--hb-obsidian); color: white; font-weight: 700; }
.topic[aria-current="page"] :deep(.iconify) { color: var(--hb-gold); }
@media (min-width: 64rem) {
  .help { grid-template-columns: 18rem minmax(0, 1fr); gap: clamp(2rem, 4vw, 4rem); }
}
@media (min-width: 64rem) and (min-height: 46rem) {
  .topics { position: sticky; top: 8rem; }
}
</style>
