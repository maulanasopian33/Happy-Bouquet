import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const css = readFileSync('assets/css/main.css', 'utf8')
const color = (token: string) => css.match(new RegExp('--hb-' + token + ':\\s*(#[a-f0-9]{6})', 'i'))?.[1]
function luminance(hex: string) {
  return [1, 3, 5].reduce((sum, i, index) => {
    const x = parseInt(hex.slice(i, i + 2), 16) / 255
    return sum + [0.2126, 0.7152, 0.0722][index] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  }, 0)
}

describe('Obsidian, Lotus Gold dan Warm Ivory', () => {
  it('mengunci warna identitas dan ukuran kontrol', () => {
    expect(['obsidian', 'gold', 'gold-text', 'ivory'].map(color)).toEqual([
      '#181818',
      '#d4af37',
      '#85600e',
      '#faf8f4',
    ])
    expect(css).toMatch(/--hb-tap-target:\s*48px/)
  })
  it('menjaga kontras teks pada permukaan terang dan gelap', () => {
    for (const surface of ['#ffffff', color('ivory')!, color('linen')!]) {
      for (const text of ['gold-text', 'ink', 'muted', 'subtle']) {
        expect((luminance(surface) + 0.05) / (luminance(color(text)!) + 0.05)).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect((luminance(color('gold')!) + 0.05) / (luminance(color('obsidian')!) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
