import type { H3Event } from 'h3'
import { categoryPath, imageUrl, indexRule, openingLabel, pageKey, profileFrom, publicOrigin } from '../../utils/publication'
import { initialPrice, optionsFor, selectedSize } from '../../utils/productOptions'

const paths = ['/','/products','/about','/contact','/faq','/shipping','/privacy','/terms','/returns','/links','/blog','/promo']
export const xml = (value:string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&apos;')
const markdown = (value?:string) => String(value || '').replace(/[<>\r\n\t]/g,' ').replace(/([\\[\]()*_#`])/g,'\\$1').trim()
export async function publication(event:H3Event, robotsOnly = false, skipProducts = false) {
  const config = useRuntimeConfig(event)
  const api = config.public.apiUrl
  setHeader(event,'Cache-Control','no-cache')
  try {
    const get = async (path:string) => {
      const result = await $fetch<{data:any}>(api+path,{timeout:6000,retry:0})
      if (!result?.data) throw new Error('Sumber kosong')
      return result.data
    }
    const store = await get('/settings')
    const origin = publicOrigin(store.seo_canonical_url)
    const entries:{url:string;title:string;lastmod?:string;image?:string;summary?:string}[] = []
    const add = (path:string, title:string, seo:any, row?:any, summary?:string) => {
      if (indexRule(path,store.seo_robots_directive,seo).includes('noindex') ||
          (seo?.canonical_path && seo.canonical_path !== path)) return
      const changed = [row?.updatedAt,seo?.updatedAt].filter(Boolean).sort().pop()
      const image = path.startsWith('/products/') ? row?.photo_url || row?.gallery_urls?.[0] : seo?.og_image || row?.photo_url
      entries.push({url:origin + path,title:summary && seo?.title && seo.title!==title ? title+' · '+seo.title : seo?.title || title,summary,
        lastmod:changed && new Date(changed).toISOString(),image:image && imageUrl(image,api,origin)})
    }
    if (!robotsOnly && config.public.maintenance.enabled) throw new Error('Pemeliharaan')
    if (!robotsOnly && !store.seo_robots_directive?.includes('noindex')) {
      for (const path of paths) add(path,path === '/' ? store.brand_name || 'Beranda' : path.slice(1),store.page_seo?.[pageKey(path)])
      for (const category of await get('/categories')) {
        if (category.product_count > 0) add(categoryPath(category),category.name,category.seo,category)
      }
      if (skipProducts) return {entries,store,origin}
      let page = 1
      for (;;) {
        const batch = await get('/products?active=true&limit=100&page=' + page)
        if (!Array.isArray(batch.rows) || !Number.isFinite(batch.total)) throw new Error('Katalog tidak lengkap')
        for (const item of batch.rows) {
          if (!item.is_active || !item.slug) continue
          const product={...item,category:item.category?.name,price:Number(item.price)}
          const price=initialPrice(product)
          const first=selectedSize(product)
          const status=item.stock<1?'Stok habis':item.type==='preorder'?'Pre-order '+item.preorder_duration+' hari':'Tersedia'
          const options=optionsFor(product)
          const sizes=options.sizes.map(s=>s.name+' Rp'+(product.price+s.price).toLocaleString('id-ID')+(s.stock===0?' (habis)':''))
          const extras=options.addons.map(a=>a.name+' +Rp'+a.price.toLocaleString('id-ID')).join(', ')
          const colors=options.wrappings.map(w=>w.name).join(', ')
          const description=/^(sadasd|test)$/i.test(item.description?.trim())?'':item.description
          add('/products/' + encodeURIComponent(item.slug),item.name,item.seo,{...item,photo_url:first?.image||item.photo_url},
            [product.category,'Rp'+price.toLocaleString('id-ID'),status,sizes.join(', '),colors && 'Pembungkus '+colors,extras && 'Pelengkap '+extras,description||item.seo?.description].filter(Boolean).join(' · '))
        }
        if (page * 100 >= batch.total) break
        page++
      }
    }
    return {entries,store,origin}
  } catch {
    setHeader(event,'Retry-After','300')
    throw createError({statusCode:503,statusMessage:'Publikasi belum tersedia'})
  }
}

export async function llms(event:H3Event, full:boolean) {
  const {entries,store,origin} = await publication(event,false,!full)
  setHeader(event,'Content-Type','text/markdown; charset=utf-8')
  if (!entries.length) return '# Publikasi dinonaktifkan\n'
  const profile = profileFrom(store.seo_profile)
  const hours = openingLabel(profile,store.hours)
  const lines = ['# ' + markdown(store.brand_name || 'HappyBouquet'),'',
    '> ' + markdown(store.seo_llms_summary || store.seo_meta_description || 'Katalog buket dan hadiah'),
    '', ...[store.address,hours,profile.areas?.join(', '),store.email].filter(Boolean).map(v=>'- ' + markdown(v)),
    '', '## Halaman']
  for (const item of entries) {
    if (!full && item.summary) continue
    lines.push('- [' + markdown(item.title) + '](' + item.url + ')' + (item.summary ? ' — ' + markdown(item.summary) : ''))
  }
  if (!full) lines.push('- [Katalog lengkap](' + origin + '/llms-full.txt)')
  else {
    const faq = profileFrom(store.store_faqs)
    if (Array.isArray(faq) && entries.some(e=>e.url === origin+'/faq')) {
      lines.push('', '## Pertanyaan umum')
      for (const item of faq) if (item?.q && item.a && !/same day|kirim hari ini/i.test(item.a)) lines.push('- '+markdown(item.q)+' — '+markdown(item.a))
    }
    lines.push('', 'Harga dan ketersediaan diperiksa ulang saat checkout. Data diambil pada ' + new Date().toISOString())
  }
  return lines.join('\n') + '\n'
}
