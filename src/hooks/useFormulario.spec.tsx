import { act, renderHook } from '@testing-library/react'
import { useFormulario } from './useFormulario'

const crear = () =>
  renderHook(() =>
    useFormulario(
      { region: '', comuna: '', nombre: '' },
      {
        nombre: (v) => (v.trim() === '' ? 'obligatorio' : ''),
        region: (v) => (v === '' ? 'elige region' : ''),
      },
    ),
  )

describe('useFormulario', () => {
  it('parte con los valores iniciales y sin errores', () => {
    const { result } = crear()
    expect(result.current.valores.nombre).toBe('')
    expect(result.current.errores).toEqual({})
  })

  it('cambiar() actualiza el valor y valida en vivo', () => {
    const { result } = crear()
    act(() => result.current.cambiar('nombre', ''))
    expect(result.current.errores.nombre).toBe('obligatorio')
    act(() => result.current.cambiar('nombre', 'Ana'))
    expect(result.current.errores.nombre).toBe('')
    expect(result.current.validados.nombre).toBe(true)
    expect(result.current.valores.nombre).toBe('Ana')
  })

  it('tocar() valida al salir del campo', () => {
    const { result } = crear()
    act(() => result.current.tocar('nombre'))
    expect(result.current.errores.nombre).toBe('obligatorio')
  })

  it('cambiar() con "limpiar" vacia campos dependientes sin mostrar su error', () => {
    const { result } = crear()
    act(() => result.current.cambiar('comuna', 'Maipu'))
    act(() => result.current.cambiar('region', 'RM', ['comuna']))
    expect(result.current.valores.region).toBe('RM')
    expect(result.current.valores.comuna).toBe('')
    expect(result.current.validados.comuna).toBe(false)
  })

  it('validarTodo() devuelve false si hay errores y true si todo esta bien', () => {
    const { result } = crear()
    let ok = true
    act(() => {
      ok = result.current.validarTodo()
    })
    expect(ok).toBe(false)
    expect(result.current.errores.region).toBe('elige region')

    act(() => result.current.cambiar('nombre', 'Ana'))
    act(() => result.current.cambiar('region', 'RM'))
    act(() => {
      ok = result.current.validarTodo()
    })
    expect(ok).toBe(true)
  })

  it('validarTodo() suma errores extra (ej: dato duplicado)', () => {
    const { result } = crear()
    act(() => result.current.cambiar('nombre', 'Ana'))
    act(() => result.current.cambiar('region', 'RM'))
    let ok = true
    act(() => {
      ok = result.current.validarTodo({ nombre: 'ya existe' })
    })
    expect(ok).toBe(false)
    expect(result.current.errores.nombre).toBe('ya existe')
  })

  it('reiniciar() vuelve al estado inicial', () => {
    const { result } = crear()
    act(() => result.current.cambiar('nombre', 'Ana'))
    act(() => result.current.reiniciar())
    expect(result.current.valores.nombre).toBe('')
    expect(result.current.errores).toEqual({})
  })

  it('setError() fuerza un mensaje', () => {
    const { result } = crear()
    act(() => result.current.setError('nombre', 'manual'))
    expect(result.current.errores.nombre).toBe('manual')
  })
})
