import { render } from '@testing-library/react'
import { useCarrito } from './useContextos'

describe('useContextos', () => {
  it('lanza un error claro si se usa fuera de su Provider', () => {
    function SinProvider() {
      useCarrito()
      return null
    }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<SinProvider />)).toThrowError(/useCarrito debe usarse dentro de su Provider/)
  })
})
