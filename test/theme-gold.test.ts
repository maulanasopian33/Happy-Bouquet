import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

describe('palet gold mewah storefront', () => {
  const css = readFileSync(resolve(process.cwd(), 'assets/css/main.css'), 'utf8')

  it('menggunakan gold mewah sebagai primary, hover, dan dim', () => {
    expect(css).toContain('--noir-gold: #C9A227')
    expect(css).toContain('--noir-gold-hover: #DFC15A')
    expect(css).toContain('--noir-gold-dim: #A88624')
  })

  it('tidak mempertahankan amber sebagai primary accent global', () => {
    expect(css).not.toContain('--color-accent: #F59E0B')
  })
})
