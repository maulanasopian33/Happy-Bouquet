const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
export const money = (value: number) => 'Rp ' + rupiah.format(value)
export const normalized = (s: string) => s.trim().toLowerCase().replace(/[-_]+/g, ' ')
export function externalUrl(url?: string) {
  return url && /^https?:\/\//i.test(url) ? url : undefined
}
