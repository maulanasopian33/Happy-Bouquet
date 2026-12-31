export interface SeoEntry {
  title?:string; description?:string; og_title?:string; og_description?:string; og_image?:string
  image_alt?:string; canonical_path?:string; index_policy?:string; updatedAt?:string
}
export const pageKey = (path:string) => path === '/' ? 'home' : path === '/lacak-pesanan' ? 'tracking' : path.slice(1)
export const categoryPath = (category:{id:number;name:string}) => '/category/' + category.id + '-' +
  (category.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'koleksi')
export const publicOrigin = (source?:string) => {
  if (source && /^https:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(source)) {
    try { return new URL(source).origin } catch { /* data lama */ }
  }
  return 'https://happybouquet.web.id'
}
export function imageUrl(photo:string|undefined, api:string, origin:string) {
  if (!photo || photo === '/default.png') return origin + '/default.png'
  return /^https?:\/\//.test(photo) ? photo : new URL(api).origin + '/' + photo.replace(/^\/+/, '')
}
export function indexRule(path:string, global?:string, entry?:SeoEntry) {
  if (['account','checkout','tracking','maintenance','wishlist'].includes(pageKey(path))) return 'noindex, nofollow'
  if (global?.includes('noindex')) return global
  if (entry?.index_policy) return entry.index_policy + ', follow'
  return ['/blog','/links','/promo','/returns'].includes(path) ? 'noindex, follow' : 'index, follow'
}
export const profileFrom = (text?:string) => {
  try { return JSON.parse(text || '{}') || {} } catch { return {} }
}

type Opening = { day:string;opens:string;closes:string }
export function openingTimes(profile:any):Opening[] {
  if (Array.isArray(profile.schedule) && profile.schedule.length) return profile.schedule
  return profile.days?.length && profile.opens && profile.closes ? profile.days.map((day:string)=>({
    day, opens:profile.opens,closes:profile.closes,
  })) : []
}
export function openingLabel(profile:any, fallback?:string) {
  const days:Record<string,string> = {Monday:'Senin',Tuesday:'Selasa',Wednesday:'Rabu',Thursday:'Kamis',Friday:'Jumat',Saturday:'Sabtu',Sunday:'Minggu'}
  const times = openingTimes(profile)
  if (!times.length) return fallback
  const groups = new Map<string,string[]>()
  for (const slot of times) {
    const range = slot.opens + '–' + slot.closes + ' WIB'
    groups.set(range,[...(groups.get(range) || []),days[slot.day] || slot.day])
  }
  return [...groups].map(([range,names])=>names.join(', ') + ' ' + range).join(' • ')
}
