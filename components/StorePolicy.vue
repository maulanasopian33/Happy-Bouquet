<script setup lang="ts">
import { resolvePolicySections, type PolicySection } from '~/utils/storeContent'

const props = defineProps<{
  title: string
  content?: string
  sections?: PolicySection[]
  contact?: string
  question?: string
}>()
const route = useRoute()
const { settings } = useStoreSettings()
const effective = computed(() => profileFrom(settings.value.policy_dates)[pageKey(route.path.replace(/\/$/, ''))])
const blocks = computed(() => resolvePolicySections(props.content, props.sections))
</script>

<template>
  <HelpPage :title="title" :effective="effective" :contact="contact" :question="question">
    <p v-if="blocks.length === 1 && !blocks[0]?.title.trim()" class="panel whitespace-pre-line leading-7">{{ blocks[0]?.content }}</p>
    <HelpSections v-else-if="blocks.length" :items="blocks" open-first />
    <p v-else class="notice" role="status">Belum ada keterangan untuk topik ini. Hubungi tim kami untuk informasi lebih lanjut.</p>
    <slot />
  </HelpPage>
</template>
