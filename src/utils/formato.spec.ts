import { formatearPrecio } from './formato'

describe('formatearPrecio', () => {
  it('muestra GRATIS cuando el precio es 0', () => {
    expect(formatearPrecio(0)).toBe('GRATIS')
  })
  it('antepone $ y separa miles con punto (es-CL)', () => {
    expect(formatearPrecio(5000)).toBe('$5.000')
    expect(formatearPrecio(780000)).toBe('$780.000')
  })
})
