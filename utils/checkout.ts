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
  shipping?: { name: string; cost: number }
  payment: { name: string; rate: number }
  bank: string
}

export const orderPattern = /^HB-\d{6}-\d{4}$/
export const cleanPhone = (s: string) => s.replace(/[\s-]/g, '')
export const validPhone = (s: string) => /^(?:\+?62|0)8\d{8,11}$/.test(cleanPhone(s))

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
    const size = sizes.find((s) => s.name === values[label])
    const selected = addons.filter((a) => values.Pelengkap?.split(', ').includes(a.name))
    const price = p.price + (size?.price || 0) + selected.reduce((sum, a) => sum + a.price, 0)
    if (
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
  const notes = [
    ...items.map((i, n) => {
      const fields = Object.entries(i.variants || {}).map(([k, v]) => k + ': ' + v)
      if (i.greeting) fields.push('Kartu: ' + i.greeting)
      return fields.length ? 'Item ' + (n + 1) + ' • ' + fields.join(' | ') : ''
    }),
    slot && 'Slot: ' + slot + ' WIB',
    shipping && 'Pengiriman: ' + shipping.name + ' (estimasi ' + money(shipping.cost) + ')',
    'Pembayaran: ' + payment.name + (bank ? ' • ' + bank : ''),
  ]
    .filter(Boolean)
    .join('\n')
  return {
    customer_name: details.name.trim(),
    customer_phone: cleanPhone(details.phone),
    delivery_address: details.address.trim() || undefined,
    delivery_date: date || undefined,
    notes,
    items: items.map((i) => ({ name: i.name, qty: i.quantity, price: i.price })),
    payment_type: payment.rate < 1 ? 'dp' : 'full',
    channel: details.channel,
  }
}

export function orderMessage(
  payload: ReturnType<typeof orderPayload>,
  number: string,
  total: number,
  trackingUrl: string
) {
  return [
    'Halo HappyBouquet, saya ingin mengonfirmasi pesanan ' + number + '.',
    ...payload.items.map((i) => '• ' + i.name + ' × ' + i.qty + ' = ' + money(i.qty * i.price)),
    payload.notes,
    payload.delivery_date && 'Jadwal: ' + payload.delivery_date,
    'Estimasi total: ' + money(total),
    'Mohon konfirmasi biaya dan petunjuk pembayaran.',
    'Lacak pesanan: ' + trackingUrl,
  ]
    .filter(Boolean)
    .join('\n')
}
