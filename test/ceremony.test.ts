import { describe, expect, it } from 'vitest'
import { pullDistance, ribbonCurve } from '../utils/ceremony'

describe('Peresmian toko', () => {
  it('membutuhkan seretan ke atas minimal 44 piksel dan menyesuaikan tinggi layar', () => {
    expect(pullDistance(100, 150, 300)).toBe(0)
    expect(pullDistance(100, 57, 200)).toBeLessThan(1)
    expect(pullDistance(100, 56, 200)).toBe(1)
    expect(pullDistance(100, 70, 300)).toBe(.5)
    expect(pullDistance(100, 0, 300)).toBe(1)
  })

  it('mempertemukan kedua ujung sebelum dilepas lalu melenting dan jatuh', () => {
    const tip = (time: number) => ribbonCurve(time).split(' ').slice(-2).map(Number)
    expect(tip(0)).toEqual([500, 117])
    expect(tip(.2)[0]).toBeLessThan(500)
    expect(tip(1)[1]).toBeGreaterThan(300)
    expect(tip(10)).toEqual(tip(1.35))
  })
})
