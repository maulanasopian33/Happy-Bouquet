import type { CartItem } from '../stores/cart'
import type { Product } from '../composables/useProducts'
import { optionsFor } from './productOptions'
import { money } from './shop'

export interface CheckoutDetails {
  channel: 'Web' | 'WhatsApp'
  name: string
  phone: string
  address: string
  date: string
  slot: string
  shipping?: { id: number; name: string; cost: number }
  payment: { id: string; name: string; rate: number }
  recipient?: { name: string; phone: string }
  promo?: string
  reminders?: boolean
  bank: string
}

export const orderPattern = /^HB-\d{6}-\d{4}$/
export const manualOrderPattern = /^ORD-\d{8}-\d{3,}$/
export const cleanPhone = (s: string) => s.replace(/[\s-]/g, '')
export const validPhone = (s: string) => /^(?:\+?62|0)8\d{8,11}$/.test(cleanPhone(s))

export function sharedCartSchedule(items: CartItem[]) {
  const schedules = items
    .filter((item) => item.date || item.slot)
    .map((item) => ({ date: item.date || '', slot: item.slot || '' }))
  const first = schedules[0]
  const conflict = schedules.some((schedule) => schedule.date !== first?.date || schedule.slot !== first?.slot)
  return { conflict, schedule: conflict ? undefined : first }
}

// Validasi ulang keranjang lama terhadap katalog saat ini, termasuk stok lintas varian.
export function cartProblem(items: CartItem[], products: Product[]) {
  for (const item of items) {
    const p = products.find((p) => p.id === item.id)
    if (
      !p ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      items.filter((i) => i.id === item.id).reduce((n, i) => n + i.quantity, 0) > p.stock
    ) {
      return 'Stok ' + item.name + ' tidak mencukupi atau produk sudah tidak tersedia. Perbarui keranjang.'
    }
    const { label, sizes, wrappings, addons } = optionsFor(p)
    const values = item.variants || {}
    const ids=item.optionIds
    const size = sizes.find(s=>ids?.size ? s.id===ids.size : s.name===values[label])
    if (size?.stock!==undefined && items.filter(i=>i.id===p.id && (i.optionIds?.size
      ? i.optionIds.size===size.id : i.variants?.[label]===size.name)).reduce((n,i)=>n+i.quantity,0)>size.stock)
      return 'Stok '+item.name+' untuk '+size.name+' tidak mencukupi. Perbarui keranjang.'
    const selected = addons.filter(a=>ids?.addons ? ids.addons.includes(a.id) : values.Pelengkap?.split(', ').includes(a.name))
    const price = p.price + (size?.price || 0) + selected.reduce((sum, a) => sum + a.price, 0)
    if (
      (ids?.size && size?.name!==values[label]) ||
      (ids?.wrapping && !wrappings.some(w=>w.id===ids.wrapping && w.name===values.Pembungkus)) ||
      (ids?.addons && selected.length!==ids.addons.length) ||
      price !== item.price ||
      p.name !== item.name ||
      (sizes.length && !size) ||
      (values[label] && !size) ||
      (wrappings.length && !wrappings.some((w) => w.name === values.Pembungkus)) ||
      (values.Pembungkus && !wrappings.length) ||
      (values.Pelengkap || '') !== selected.map((a) => a.name).join(', ') ||
      Object.keys(values).some((k) => ![label, 'Pembungkus', 'Pelengkap'].includes(k))
    ) {
      return 'Harga atau pilihan ' + item.name + ' berubah. Hapus dan pilih kembali dari katalog.'
    }
  }
  return ''
}

export function orderPayload(items: CartItem[], details: CheckoutDetails) {
  const { shipping, payment, bank, date, slot } = details
  const notes = bank ? 'Preferensi metode: ' + bank : ''
  return {
    promo_code: details.promo?.trim() || undefined,
    recipient: details.recipient,
    reminders: !!details.reminders,
    customer_name: details.name.trim(),
    customer_phone: cleanPhone(details.phone),
    delivery_address: details.address.trim() || undefined,
    delivery_date: date || undefined,
    notes,
    items: items.map((i) => ({
      product_id: i.id,
      qty: i.quantity,
      option_ids: i.optionIds,
      variants: i.variants || {},
      greeting: i.greeting || undefined,
    })),
    shipping_option_id: details.channel === 'Web' ? shipping?.id : undefined,
    payment_method_id: details.channel === 'Web' ? payment.id : undefined,
    delivery_slot: date && slot || undefined,
    channel: details.channel,
  }
}

export function orderMessage(
  payload: ReturnType<typeof orderPayload>,
  number: string,
  total: number,
  trackingUrl: string,
  orderItems: Array<{ name: string; qty: number; price: number }>
) {
  return [
    'Halo HappyBouquet, saya ingin mengonfirmasi pesanan ' + number + '.',
    ...orderItems.map((i) => '• ' + i.name + ' × ' + i.qty + ' = ' + money(i.qty * i.price)),
    payload.notes,
    payload.delivery_date &&
      'Jadwal: ' +
        payload.delivery_date +
        (payload.delivery_slot ? ' • ' + payload.delivery_slot + ' WIB' : ''),
    'Estimasi total: ' + money(total),
    'Mohon konfirmasi biaya dan petunjuk pembayaran.',
    'Lacak pesanan: ' + trackingUrl,
  ]
    .filter(Boolean)
    .join('\n')
}
