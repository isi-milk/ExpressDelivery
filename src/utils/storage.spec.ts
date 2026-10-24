import { borrarDeStorage, escribirEnStorage, leerDeStorage } from './storage'

describe('storage (localStorage)', () => {
  beforeEach(() => localStorage.clear())

  it('guarda y lee objetos como JSON', () => {
    expect(escribirEnStorage('k', { a: 1 })).toBe(true)
    expect(leerDeStorage<{ a: number } | null>('k', null)).toEqual({ a: 1 })
  })

  it('devuelve el valor por defecto si la clave no existe', () => {
    expect(leerDeStorage('no-existe', [1, 2])).toEqual([1, 2])
  })

  it('devuelve el valor por defecto si el JSON esta corrupto (y registra el error)', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem('k', '{malo')
    expect(leerDeStorage('k', 'defecto')).toBe('defecto')
    expect(error).toHaveBeenCalled()
  })

  it('escribirEnStorage devuelve false si localStorage falla (mock con spy)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('cuota excedida') })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(escribirEnStorage('k', 1)).toBe(false)
  })

  it('borra una clave', () => {
    escribirEnStorage('k', 1)
    borrarDeStorage('k')
    expect(localStorage.getItem('k')).toBeNull()
  })
})