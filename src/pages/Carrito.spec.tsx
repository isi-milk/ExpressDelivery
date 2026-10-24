import { Carrito } from './Carrito'
import { fireEvent, renderConApp, screen, within } from '../test/utils'

function conCarrito(items: { codigo: string; cantidad: number }[]) {
  localStorage.clear()
  localStorage.setItem('ed_carrito', JSON.stringify(items))
}

describe('Carrito (pagina)', () => {
  it('con el carrito vacio ofrece volver a los productos y deshabilita "Pagar"', () => {
    conCarrito([])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Pagar' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('lista las lineas con su subtotal y el total', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 2 }, { codigo: 'EMB010', cantidad: 1 }])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    expect(document.querySelectorAll('.fila-carrito').length).toBe(2)
    const resumen = within(document.querySelector('.resumen-carrito') as HTMLElement)
    expect(resumen.getAllByText('$11.990').length).toBe(2)
  })

  it('los botones + y - cambian la cantidad', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 2 }])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Sumar una unidad' }))
    expect((screen.getByLabelText('Cantidad') as HTMLInputElement).value).toBe('3')
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })

  it('"Quitar" elimina la linea', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })

  it('aplica un cupon y muestra la fila de descuento', () => {
    conCarrito([{ codigo: 'SE002', cantidad: 1 }])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    expect(screen.queryByText('Descuento')).toBeNull()
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'DUOC15' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText('Descuento')).toBeTruthy()
    expect(screen.getByText('-$1.500')).toBeTruthy()
    expect(screen.getByText('$8.500')).toBeTruthy()
  })

  it('un cupon invalido muestra un aviso de error', () => {
    conCarrito([{ codigo: 'SE002', cantidad: 1 }])
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'XXXX' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText('El cupon ingresado no es valido.')).toBeTruthy()
  })

  it('"Pagar" confirma la compra (alert simulado) y vacia el carrito', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {})
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Pagar' }))
    expect(alerta).toHaveBeenCalledTimes(1)
    expect(alerta.mock.lastCall![0]).toContain('Total pagado: $5.000')
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })

  it('"Vaciar carrito" pide confirmacion: si se cancela no borra nada', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }))
    expect(confirmar).toHaveBeenCalled()
    expect(document.querySelectorAll('.fila-carrito').length).toBe(1)
  })

  it('"Vaciar carrito" confirmado deja el carrito vacio', () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })
})
