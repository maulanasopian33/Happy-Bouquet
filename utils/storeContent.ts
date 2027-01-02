export interface FaqItem {
  q: string
  a: string
}

export interface PolicySection {
  title: string
  content: string
}

type PolicySectionInput = { title?: string; content: string }

export const defaultFaqs: FaqItem[] = [
  {
    q: 'Kapan pesanan saya bisa dikirim?',
    a: 'Pilih jadwal mulai besok. Untuk produk pre-order, waktu persiapan mengikuti keterangan produk. Admin akan mengonfirmasi slot melalui WhatsApp.',
  },
  {
    q: 'Apakah saya boleh menambahkan kartu ucapan?',
    a: 'Ya. Tulis pesan di halaman produk. Kartu ucapan dan segel emas sudah termasuk dalam pesanan.',
  },
]

function isFaqItem(value: unknown): value is FaqItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return typeof item.q === 'string' && !!item.q.trim() && typeof item.a === 'string' && !!item.a.trim()
}

export function resolveFaqs(value: unknown): FaqItem[] {
  if (value === undefined || value === null || value === '') return defaultFaqs
  let parsed = value
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      return []
    }
  }
  return Array.isArray(parsed) ? parsed.filter(isFaqItem) : []
}

export function resolvePolicySections(content: string | undefined, fallback: PolicySection[] = []) {
  if (!content?.trim()) return fallback
  let parsed: unknown
  try {
    parsed = JSON.parse(content)
  } catch {
    return [{ title: '', content }]
  }
  if (Array.isArray(parsed)) {
    return parsed.filter(
      (section): section is PolicySectionInput =>
        !!section &&
        typeof section === 'object' &&
        typeof section.content === 'string' &&
        !!section.content.trim() &&
        (section.title === undefined || typeof section.title === 'string')
    ).map((section) => ({ title: section.title || '', content: section.content }))
  }
  if (typeof parsed === 'string' && parsed.trim()) return [{ title: '', content: parsed }]
  return fallback
}
