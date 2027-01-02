import { expect, it } from 'vitest'
import { orderLinks, whatsAppLink } from '../utils/orderChannels'

it('memilih tautan produk sebelum profil dan hanya menampilkan kanal aktif', () => {
  const channels = [
    { id:1, name:'WhatsApp', is_active:true },
    { id:2, name:'Shopee', is_active:true, ProductOrderChannel:{store_url:'https://example.org/buket'} },
    { id:3, name:'Lama', is_active:false },
    { id:4, name:'TikTok Shop', is_active:true, ProductOrderChannel:{store_url:'javascript:alert(1)'} },
  ]
  const links = orderLinks(channels, {
    whatsapp_number:'081234567890', shopee_url:'https://example.org/toko', tiktok_shop_url:'https://example.org/shop',
  }, 'Pita emas')
  expect(links.map(link => link.href)).toEqual([
    'https://wa.me/6281234567890?text=Pita%20emas', 'https://example.org/buket', 'https://example.org/shop',
  ])
})

it('tidak membuat tujuan palsu jika nomor, URL atau ikon tidak valid', () => {
  expect(whatsAppLink('12345')).toBeUndefined()
  const [link] = orderLinks([{id:1, name:'Kios', is_active:true, icon_url:'javascript:bad',
    ProductOrderChannel:{store_url:'https://nama:password@example.org'}}], {})
  expect(link?.href).toBeUndefined()
  expect(link?.image).toBeUndefined()
})
