export interface OrderChannel {
  id: number
  name: string
  is_active: boolean
  icon_url?: string | null
  ProductOrderChannel?: { store_url?: string | null }
}

type Contact = {
  whatsapp_number?: string
  shopee_url?: string
  tiktok_shop_url?: string
  instagram_url?: string
  tiktok_url?: string
}

function secureLink(input?: string | null) {
  if (!input || !/^https:\/\//i.test(input.trim())) return
  try {
    const url = new URL(input)
    if (!url.username && !url.password) return url.href
  } catch { return }
}

export function whatsAppLink(number = '', message = '') {
  const phone = number.replace(/\D/g, '').replace(/^0/, '62')
  if (!/^[1-9]\d{7,14}$/.test(phone)) return
  return 'https://wa.me/' + phone + (message ? '?text=' + encodeURIComponent(message) : '')
}

export function orderLinks(channels: OrderChannel[], store: Contact, message = '') {
  const profiles = new Map([
    ['shopee', store.shopee_url], ['tiktokshop', store.tiktok_shop_url],
    ['instagram', store.instagram_url], ['tiktok', store.tiktok_url],
  ])
  return channels.flatMap(channel => {
    if (!channel?.is_active || !channel.name?.trim()) return []
    const key = channel.name.toLowerCase().replace(/[\s_-]+/g, '')
    const whatsapp = key === 'whatsapp' || key === 'wa'
    const direct = secureLink(channel.ProductOrderChannel?.store_url)
    const href = direct || (whatsapp ? whatsAppLink(store.whatsapp_number, message) : secureLink(profiles.get(key)))
    const icon = channel.icon_url?.trim()
    return [{
      id: channel.id, name: channel.name.trim(), href, whatsapp,
      image: secureLink(icon),
      symbol: icon && /\p{Extended_Pictographic}/u.test(icon) && icon.length <= 12 ? icon : undefined,
    }]
  })
}
