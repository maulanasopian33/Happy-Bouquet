import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'

describe('palet gold mewah storefront', () => {
  const css = readFileSync(resolve(process.cwd(), 'assets/css/main.css'), 'utf8')

  const sourceFiles = (directory: string): string[] =>
    readdirSync(directory).flatMap((entry) => {
      const path = resolve(directory, entry)
      if (statSync(path).isDirectory()) {
        if (['node_modules', '.nuxt', '.output', 'test'].includes(entry)) return []
        return sourceFiles(path)
      }
      return /\.(vue|css|ts)$/.test(entry) ? [path] : []
    })

  it('menggunakan gold mewah sebagai primary, hover, dan dim', () => {
    expect(css).toContain('--noir-gold: #C9A227')
    expect(css).toContain('--noir-gold-hover: #DFC15A')
    expect(css).toContain('--noir-gold-dim: #A88624')
  })

  it('tidak mempertahankan amber sebagai primary accent global', () => {
    expect(css).not.toContain('--color-accent: #F59E0B')
  })

  it('tidak ada hex kuning/amber lama pada sumber storefront', () => {
    const source = sourceFiles(process.cwd()).map((path) => readFileSync(path, 'utf8')).join('\n')
    expect(source).not.toMatch(/#(?:d4af37|D4AF37|e9c349|E9C349|ffe088|FFE088|c5a059|C5A059|F59E0B|FCD34D|EAB308)/)
  })
})
