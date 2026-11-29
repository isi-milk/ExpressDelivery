import { act } from '@testing-library/react'
import { useCarrito } from '../hooks/useContextos'
import { renderConApp, SESION_CLIENTE } from '../test/utils'
import type { CarritoContexto } from './contextos'

let carrito: CarritoContexto
function Sonda() {
  carrito = useCarrito()
  return <output data-testid="unidades">{carrito.unidades}</output>
}

describe('CarritoProvider', () => {
  beforeEach(async () => {
    localStorage.clear()
    await renderConApp(<Sonda />)
  })

  it('parte vacio', () => {
    expect(carrito.unidades).toBe(0)
    expect(carrito.lineas).toEqual([])
    expect(carrito.total).toBe(0)
  })

  it('agrega productos, suma cantidades y calcula subtotal', () => {
    act(() => void carrito.agregar('SE001', 2))
    act(() => void carrito.agregar('SE001', 1))
    act(() => void carrito.agregar('EMB010', 1))
    expect(carrito.unidades).toBe(4)
    expect(carrito.lineas.length).toBe(2)
    expect(carrito.subtotal).toBe(3 * 5000 + 1990)
  })

  it('persiste el carrito en localStorage', () => {
    act(() => void carrito.agregar('SE001', 2))
    expect(JSON.parse(localStorage.getItem('ed_carrito')!)).toEqual([{ codigo: 'SE001', cantidad: 2 }])
  })

  it('no permite agregar un producto sin stock', () => {
    let ok = true
    act(() => {
      ok = carrito.agregar('EMB012', 1)
    })
    expect(ok).toBe(false)
    expect(carrito.unidades).toBe(0)
  })

  it('no permite superar el stock disponible', () => {
    let ok = true
    act(() => {
      ok = carrito.agregar('SE004', 19)
    })
    expect(ok).toBe(false)
    expect(carrito.unidades).toBe(0)
  })

  it('rechaza un producto inexistente', () => {
    let ok = true
    act(() => {
      ok = carrito.agregar('XXX', 1)
    })
    expect(ok).toBe(false)
  })

  it('cambiarCantidad ajusta, limita al stock y elimina con cantidad < 1', () => {
    act(() => void carrito.agregar('SE004', 1))
    act(() => carrito.cambiarCantidad('SE004', 5))
    expect(carrito.unidades).toBe(5)
    act(() => carrito.cambiarCantidad('SE004', 500))
    expect(carrito.unidades).toBe(18)
    act(() => carrito.cambiarCantidad('SE004', 0))
    expect(carrito.lineas.length).toBe(0)
  })

  it('quitar elimina una linea y vaciar deja todo en cero', () => {
    act(() => void carrito.agregar('SE001', 1))
    act(() => void carrito.agregar('SE002', 1))
    act(() => carrito.quitar('SE001'))
    expect(carrito.lineas.map((l) => l.codigo)).toEqual(['SE002'])
    act(() => carrito.vaciar())
    expect(carrito.unidades).toBe(0)
  })

  describe('cupones', () => {
    beforeEach(async () => {
      localStorage.clear()
      await renderConApp(<Sonda />, { sesion: SESION_CLIENTE })
    })

    it('aplica un cupon valido (sin importar mayusculas) y descuenta', async () => {
      act(() => void carrito.agregar('SE001', 2))
      await act(async () => void (await carrito.aplicarCupon(' express10 ')))
      expect(carrito.cupon?.codigo).toBe('EXPRESS10')
      expect(carrito.descuento).toBe(1000)
      expect(carrito.total).toBe(9000)
    })
    it('rechaza un cupon invalido', async () => {
      act(() => void carrito.agregar('SE001', 1))
      let ok = true
      await act(async () => {
        ok = await carrito.aplicarCupon('NOEXISTE')
      })
      expect(ok).toBe(false)
      expect(carrito.cupon).toBeNull()
    })
    it('no deja aplicar cupon con el carrito vacio', async () => {
      let ok = true
      await act(async () => {
        ok = await carrito.aplicarCupon('DUOC15')
      })
      expect(ok).toBe(false)
    })
    it('vaciar el carrito quita el cupon', async () => {
      act(() => void carrito.agregar('SE001', 1))
      await act(async () => void (await carrito.aplicarCupon('FLOTA20')))
      act(() => carrito.vaciar())
      expect(carrito.cupon).toBeNull()
    })
  })
})

describe('CarritoProvider: carga inicial', () => {
  it('recupera el carrito guardado en localStorage', async () => {
    localStorage.clear()
    localStorage.setItem('ed_carrito', JSON.stringify([{ codigo: 'SE002', cantidad: 3 }]))
    await renderConApp(<Sonda />)
    expect(carrito.unidades).toBe(3)
    expect(carrito.subtotal).toBe(30000)
  })
})
