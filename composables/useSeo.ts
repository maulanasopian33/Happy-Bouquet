import { computed } from 'vue'
import { useStoreSettings } from './useStoreSettings'

export interface SeoOptions {
  entry?: import('../utils/publication').SeoEntry
  list?: {slug:string;name:string}[]
  title?: string
  description?: string
  keywords?: string
  image?: string
  url?: string
  type?: 'website' | 'article' | 'product'
  robots?: string
  product?: {
    name: string
    price: number
    image?: string
    description?: string
    sku?: string
    category?: string
    availability?: 'InStock' | 'PreOrder' | 'OutOfStock'
    rating?: number
    reviewCount?: number
  }
  breadcrumbs?: Array<{ name: string; path: string }>
  faqs?: Array<{ q: string; a: string }>
}

export const useSeo = (options: SeoOptions = {}) => {
  const { settings } = useStoreSettings()
  const route = useRoute()

  const config = useRuntimeConfig()
  const baseUrl = computed(() => publicOrigin(settings.value.seo_canonical_url))
  const entry = computed(() => options.entry || settings.value.page_seo?.[pageKey(route.path)])
  const page = computed(() => route.path === '/products' || route.path.startsWith('/category/')
    ? Math.max(1, Math.floor(Number(route.query.page)) || 1) : 1)
  const currentUrl = computed(() => baseUrl.value + (entry.value?.canonical_path || (route.path === '/tracking' ? '/lacak-pesanan' : route.path))
    + (page.value > 1 ? '?page=' + page.value : ''))
  const pageTitle = computed(() => {
    const s = settings.value
    const label = options.title || ''
    const fallback = !label ? s.seo_meta_title || s.brand_name : label.toLowerCase().includes(s.brand_name.toLowerCase())
      ? label : (s.seo_title_pattern || '{title} — {brand}').replace('{title}',label).replace('{brand}',s.brand_name)
    return (entry.value?.title || fallback) + (page.value > 1 ? ' · Halaman ' + page.value : '')
  })
  const pageDescription = computed(() => entry.value?.description || options.description ||
    (options.title ? options.title + ' di ' + settings.value.brand_name + '. ' : '') +
    (settings.value.seo_meta_description || 'Temukan buket dan hadiah, pilihan pengiriman, serta bantuan pemesanan.'))
  const pageImage = computed(() => imageUrl(entry.value?.og_image || options.image || settings.value.seo_og_image,
    config.public.apiUrl, baseUrl.value))
  const pageKeywords = computed(() => options.keywords || settings.value.seo_meta_keywords || '')
  const robotsDirective = computed(() => {
    if (config.public.maintenance.enabled) return 'noindex, nofollow'
    if (['q','min','max','cat','sort','stock','filter'].some(k => k in route.query)) return 'noindex, follow'
    return options.robots || indexRule(route.path, settings.value.seo_robots_directive, entry.value)
  })
  const socialTitle = computed(() => entry.value?.og_title || pageTitle.value)
  const socialDescription = computed(() => entry.value?.og_description || pageDescription.value)
  const profile = computed(() => profileFrom(settings.value.seo_profile))

  // Injeksi Meta Tags Standar & Open Graph / Twitter Card
  useHead(() => ({
    title: pageTitle,
    link: [{ rel: 'canonical', href: currentUrl }],
    meta: [
      { name: 'description', content: pageDescription },
      { name: 'keywords', content: pageKeywords },
      { name: 'robots', content: robotsDirective },
      // Open Graph
      { property: 'og:site_name', content: computed(() => settings.value.brand_name || 'HappyBouquet') },
      { property: 'og:title', content: socialTitle },
      { property: 'og:description', content: socialDescription },
      { property: 'og:url', content: currentUrl },
      { property: 'og:type', content: options.type || 'website' },
      { property: 'og:image', content: pageImage },
      { property: 'og:image:alt', content: entry.value?.image_alt || pageTitle.value },
      { property: 'og:locale', content: 'id_ID' },
      // Twitter Card
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: socialTitle },
      { name: 'twitter:description', content: socialDescription },
      { name: 'twitter:image', content: pageImage },
      // Search Console Verifications
      ...(settings.value.seo_google_verification
        ? [{ name: 'google-site-verification', content: settings.value.seo_google_verification }]
        : []),
      ...(settings.value.seo_bing_verification
        ? [{ name: 'msvalidate.01', content: settings.value.seo_bing_verification }]
        : []),
    ],
  }))

  // Injeksi Schema.org JSON-LD
  useHead(() => {
    const schemas: any[] = []

    if (route.path === '/' || route.path === '/contact') {
      const s = settings.value
      const p = profile.value
      schemas.push({
        '@context':'https://schema.org', '@type':'Florist', '@id':baseUrl.value + '/#organization',
        name:s.brand_name, url:baseUrl.value, logo:baseUrl.value + '/icon.png', image:pageImage.value,
        telephone:'+' + s.whatsapp_number, email:s.email,
        address: { '@type':'PostalAddress', streetAddress:s.address, addressLocality:p.locality,
          addressRegion:p.province, postalCode:p.postal_code, addressCountry:'ID' },
        areaServed:p.areas?.length ? p.areas : undefined, hasMap:p.maps,
        geo:p.latitude != null && p.longitude != null ? { '@type':'GeoCoordinates', latitude:p.latitude, longitude:p.longitude } : undefined,
        openingHoursSpecification:openingTimes(p).map(slot=>({
          '@type':'OpeningHoursSpecification', dayOfWeek:slot.day, opens:slot.opens, closes:slot.closes,
        })),
        specialOpeningHoursSpecification:profileFrom(s.delivery_rules).holidays?.map((date:string)=>({
          '@type':'OpeningHoursSpecification',validFrom:date,validThrough:date,opens:'00:00',closes:'00:00',
        })),
        sameAs:[s.instagram_url,s.tiktok_url].filter(url => url?.startsWith('https://')),
      })
      if (route.path === '/') schemas.push({
        '@context':'https://schema.org', '@type':'WebSite', name:s.brand_name, url:baseUrl.value,
        publisher:{'@id':baseUrl.value + '/#organization'},
      })
    }
    if (options.list?.length) schemas.push({
      '@context':'https://schema.org', '@type':'ItemList',
      itemListElement:options.list.map((p,i) => ({
        '@type':'ListItem', position:(page.value - 1) * 12 + i + 1, name:p.name, url:baseUrl.value + '/products/' + p.slug,
      })),
    })

    // 2. Schema Product (Halaman Detail Produk)
    if (options.product) {
      const prod = options.product
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': baseUrl.value + '/#product-' + prod.sku,
        name: prod.name,
        image: prod.image && prod.image !== '/default.png' ? imageUrl(prod.image, config.public.apiUrl, baseUrl.value) : undefined,
        description: prod.description || pageDescription.value,
        sku: prod.sku || `HB-${prod.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`,
        brand: {
          '@type': 'Brand',
          name: settings.value.brand_name || 'HappyBouquet',
        },
        category: prod.category,
        offers: {
          '@type': 'Offer',
          url: currentUrl.value,
          priceCurrency: 'IDR',
          price: prod.price,
          itemCondition: 'https://schema.org/NewCondition',
          availability:
            prod.availability === 'OutOfStock'
              ? 'https://schema.org/OutOfStock'
              : prod.availability === 'PreOrder'
                ? 'https://schema.org/PreOrder'
                : 'https://schema.org/InStock',
          seller: {
            '@id': baseUrl.value + '/#organization',
            '@type': 'Florist',
            name: settings.value.brand_name || 'HappyBouquet',
          },
        },
        aggregateRating:
          prod.reviewCount && prod.rating
            ? {
                '@type': 'AggregateRating',
                ratingValue: prod.rating.toString(),
                reviewCount: prod.reviewCount.toString(),
                bestRating: '5',
                worstRating: '1',
              }
            : undefined,
      })
    }

    // 3. Schema Breadcrumbs
    if (options.breadcrumbs && options.breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: options.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: b.path.startsWith('http') ? b.path : `${baseUrl.value}${b.path}`,
        })),
      })
    }

    // 4. Schema FAQ
    if (options.faqs && options.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: options.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      })
    }

    return {
      script: schemas.map((schema, i) => ({
        key: 'schema-jsonld-' + i,
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema).replace(/</g, '\\u003c'),
      })),
    }
  })

  return { pageTitle, pageDescription, pageImage, currentUrl }
}
