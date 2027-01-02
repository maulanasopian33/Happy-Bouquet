import { helpGroups, isHelpPage } from '../utils/helpPages'
import { describe, expect, it } from 'vitest'
import { defaultFaqs, resolveFaqs, resolvePolicySections } from '../utils/storeContent'

describe('Konten FAQ dan kebijakan storefront', () => {
  it('memakai FAQ bawaan hanya sebelum konfigurasi disimpan', () => {
    expect(resolveFaqs(undefined)).toEqual(defaultFaqs)
    expect(resolveFaqs(JSON.stringify([{ q: 'Tanya?', a: 'Jawab.' }]))).toEqual([{ q: 'Tanya?', a: 'Jawab.' }])
    expect(resolveFaqs('[]')).toEqual([])
  })

  it('menampilkan privasi legacy dan membiarkan daftar bagian kosong secara eksplisit', () => {
    const fallback = [{ title: 'Bawaan', content: 'Isi bawaan.' }]
    expect(resolvePolicySections(undefined, fallback)).toEqual(fallback)
    expect(resolvePolicySections('Teks lama.', fallback)).toEqual([{ title: '', content: 'Teks lama.' }])
    expect(resolvePolicySections('[]', fallback)).toEqual([])
    expect(resolvePolicySections('[{"content":"Tanpa judul."}]')).toEqual([{ title: '', content: 'Tanpa judul.' }])
  })
})

it('mengenali lima halaman bantuan dan mempertahankan urutan kebijakan', () => {
  const urls = helpGroups.flatMap(group => group.pages.map(page => page.url))
  expect(urls).toEqual(['/faq', '/shipping', '/returns', '/terms', '/privacy'])
  expect(urls.every(url => isHelpPage(url) && isHelpPage(url + '/'))).toBe(true)
  expect(isHelpPage('/checkout')).toBe(false)
  const sections = [{ title: 'Klaim', content: 'Satu.\nDua.' }, { title: 'Waktu', content: 'Sore.' }]
  expect(resolvePolicySections(JSON.stringify(sections))).toEqual(sections)
  expect(resolvePolicySections('"Isi lama"')).toEqual([{ title: '', content: 'Isi lama' }])
})
