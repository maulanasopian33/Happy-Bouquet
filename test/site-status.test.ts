import { describe, expect, it } from 'vitest'
import { statusRedirect } from '../utils/siteStatus'

describe('Akses toko', () => {
  it('mengarahkan pengunjung ke halaman yang sesuai tanpa putaran', () => {
    for (const path of ['/', '/products/buket.mawar', '/checkout', '/account']) {
      expect(statusRedirect(path, 'open')).toBeUndefined()
      expect(statusRedirect(path, 'prelaunch')).toBe('/launching')
      expect(statusRedirect(path, 'maintenance')).toBe('/maintenance')
    }
    expect(statusRedirect('/maintenance', 'prelaunch')).toBe('/launching')
    expect(statusRedirect('/launching', 'open')).toBe('/')
    expect(statusRedirect('/maintenance/', 'maintenance')).toBeUndefined()
    expect(statusRedirect('/launching', 'prelaunch')).toBeUndefined()
  })
})
