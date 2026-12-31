// Data toko tunggal untuk seluruh storefront.
// Terintegrasi dengan GET /api/settings dan Panel Admin (CR-0006 & CR-0007).

export interface ShippingOption {
  pickup?: boolean
  zone?: string
  id: number
  name: string
  description: string
  cost: number
  is_active?: boolean
  eta?: string
}

export interface PaymentMethodConfig {
  id: string
  name: string
  rate: number
  is_active?: boolean
  hint?: string
}

export interface BankAccount {
  bank_name: string
  is_active?: boolean
}

export interface TrustStat {
  value: string
  label: string
  icon: string
}

export interface TrustBadge {
  icon: string
  title: string
  text: string
}

export interface TestimonialItem {
  name: string
  location: string
  initials: string
  tag: string
  text: string
}

export interface FaqItem {
  q: string
  a: string
}

export interface BrandStory {
  title: string
  subtitle: string
  story_p1: string
  story_p2: string
  years_experience: string
}

export interface BrandValue {
  title: string
  icon: string
  desc: string
}

export interface StoreSettings {
  brand_name: string
  whatsapp_number: string
  email: string
  address: string
  hours: string
  instagram_url: string
  tiktok_url: string
  shopee_url: string
  tiktok_shop_url: string
  // SEO & Webmaster Settings (CR-0006)
  page_seo?: Record<string, import('../utils/publication').SeoEntry>
  seo_profile?: string
  seo_title_pattern?: string
  seo_meta_title?: string
  seo_meta_description?: string
  seo_meta_keywords?: string
  seo_canonical_url?: string
  seo_og_image?: string
  seo_google_verification?: string
  seo_bing_verification?: string
  seo_robots_directive?: string
  seo_llms_summary?: string
  // Dynamic Content & CMS Settings (CR-0007)
  delivery_rules?: string
  shipping_options?: string | ShippingOption[]
  payment_methods_config?: string | PaymentMethodConfig[]
  store_bank_accounts?: string | BankAccount[]
  home_trust_stats?: string | TrustStat[]
  home_trust_badges?: string | TrustBadge[]
  home_testimonials?: string | TestimonialItem[]
  store_faqs?: string | FaqItem[]
  about_brand_story?: string | BrandStory
  about_values?: string | BrandValue[]
  page_shipping_content?: string
  page_terms_content?: string
  page_privacy_content?: string
}

const fallback: StoreSettings = {
  brand_name: 'HappyBouquet',
  whatsapp_number: '6285150573089',
  email: 'sales@happybouquet.web.id',
  address: 'Kp Cibeber 4, Cibeber II, Kec. Leuwiliang, Kabupaten Bogor, Jawa Barat 16640',
  hours: 'Buka Setiap Hari: 08:00 - 21:00 WIB',
  instagram_url: 'https://www.instagram.com/happybouquet_24/',
  tiktok_url: 'https://www.tiktok.com/@happybouquet_24',
  shopee_url: '',
  tiktok_shop_url: '',
}

export const formatWaDisplay = (n: string) => n.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '+$1 $2-$3-$4')

function list<T>(value: unknown): T[] {
  const parsed = safeJsonParse(value)
  return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x === 'object') : []
}

// Hanya nama kanal yang diperlukan untuk konfirmasi manual.
function storefrontSettings(response: { data: StoreSettings }) {
  const store = response.data || ({} as StoreSettings)
  const banks = list<BankAccount>(store.store_bank_accounts).map(({ bank_name, is_active }) => ({
    bank_name,
    is_active,
  }))
  return { data: { ...store, store_bank_accounts: banks } }
}

export const useStoreSettings = () => {
  const config = useRuntimeConfig()
  const { data, error, refresh } = useFetch(config.public.apiUrl + '/settings', {
    key: 'store-settings',
    transform: storefrontSettings,
  })
  const settings = computed(() => {
    const raw = data.value?.data
    const valid = Object.fromEntries(Object.entries(raw || {}).filter(([, v]) => v != null && v !== ''))
    const s = { ...fallback, ...valid } as StoreSettings
    s.whatsapp_number = s.whatsapp_number.replace(/\D/g, '').replace(/^0/, '62') || fallback.whatsapp_number
    const profile = profileFrom(s.seo_profile)
    if (profile.days?.length && profile.opens && profile.closes) {
      const labels:Record<string,string> = { Monday:'Senin',Tuesday:'Selasa',Wednesday:'Rabu',Thursday:'Kamis',Friday:'Jumat',Saturday:'Sabtu',Sunday:'Minggu' }
      s.hours = profile.days.map((d:string)=>labels[d]).join(', ') + ' • ' + profile.opens + '–' + profile.closes + ' WIB'
    }
    return s
  })
  const waHref = (text?: string) =>
    'https://wa.me/' + settings.value.whatsapp_number + (text ? '?text=' + encodeURIComponent(text) : '')
  const shippingOptions = computed(() =>
    list<ShippingOption>(settings.value.shipping_options)
      .filter((s) => s.is_active !== false && s.name && s.cost != null && Number(s.cost) >= 0)
      .map((s) => ({ ...s, cost: Number(s.cost) }))
  )
  const paymentMethods = computed(() => {
    const raw = settings.value.payment_methods_config
    if (!raw) return [{ id: 'full_payment', name: 'Pembayaran penuh', rate: 1 }]
    return list<PaymentMethodConfig>(raw)
      .filter((p) => p.is_active !== false && p.id && p.name && p.rate > 0 && p.rate <= 1)
      .map((p) => ({ ...p, rate: Number(p.rate) }))
  })
  const bankAccounts = computed(() =>
    list<BankAccount>(settings.value.store_bank_accounts)
      .filter((b) => b.is_active !== false && b.bank_name)
      .map((b) => b.bank_name)
  )
  const faqs = computed(() => {
    const items = list<FaqItem>(settings.value.store_faqs).filter(
      (f) => f.q && f.a && !/same day|kirim hari ini/i.test(f.a)
    )
    return [
      {
        q: 'Kapan pesanan saya bisa dikirim?',
        a: 'Pilih jadwal mulai besok. Untuk produk pre-order, waktu persiapan mengikuti keterangan produk. Admin akan mengonfirmasi slot melalui WhatsApp.',
      },
      {
        q: 'Apakah saya boleh menambahkan kartu ucapan?',
        a: 'Ya. Tulis pesan di halaman produk. Kartu ucapan dan segel emas sudah termasuk dalam pesanan.',
      },
      ...items,
    ]
  })
  const brandStory = computed<BrandStory | null>(() => {
    const story = safeJsonParse(settings.value.about_brand_story)
    return story?.story_p1 ? story : null
  })
  const brandValues = computed(() => list<BrandValue>(settings.value.about_values))
  return {
    settings,
    waHref,
    shippingOptions,
    paymentMethods,
    bankAccounts,
    faqs,
    brandStory,
    brandValues,
    error,
    refresh,
  }
}
