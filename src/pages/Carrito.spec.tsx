import { Carrito } from './Carrito'
import { api } from '../test/apiFalsa'
import { act, fireEvent, renderConApp, screen, SESION_CLIENTE, within } from '../test/utils'

const clic = (nombre: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name: nombre }))
  })

function conCarrito(items: { codigo: string; cantidad: number }[]) {
  localStorage.clear()
  localStorage.setItem('ed_carrito', JSON.stringify(items))
}

describe('Carrito (pagina)', () => {
  it('con el carrito vacio ofrece volver a los productos y deshabilita "Pagar"', async () => {
    conCarrito([])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Pagar' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('lista las lineas con su subtotal y el total', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 2 }, { codigo: 'EMB010', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    expect(document.querySelectorAll('.fila-carrito').length).toBe(2)
    const resumen = within(document.querySelector('.resumen-carrito') as HTMLElement)
    expect(resumen.getAllByText('$11.990').length).toBe(2)
  })

  it('los botones + y - cambian la cantidad', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 2 }])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Sumar una unidad' }))
    expect((screen.getByLabelText('Cantidad') as HTMLInputElement).value).toBe('3')
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Restar una unidad' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })

  it('"Quitar" elimina la linea', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })

  it('aplica un cupon y muestra la fila de descuento', async () => {
    conCarrito([{ codigo: 'SE002', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    expect(screen.queryByText('Descuento')).toBeNull()
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'DUOC15' } })
    await clic('Aplicar')
    expect(screen.getByText('Descuento')).toBeTruthy()
    expect(screen.getByText('-$1.500')).toBeTruthy()
    expect(screen.getByText('$8.500')).toBeTruthy()
  })

  it('un cupon invalido muestra un aviso de error', async () => {
    conCarrito([{ codigo: 'SE002', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'XXXX' } })
    await clic('Aplicar')
    expect(screen.getByText('El cupon ingresado no es valido.')).toBeTruthy()
  })

  it('sin sesion pide iniciar sesion para aplicar un cupon', async () => {
    conCarrito([{ codigo: 'SE002', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'DUOC15' } })
    await clic('Aplicar')
    expect(screen.getByText('Inicia sesion para aplicar un cupon de descuento.')).toBeTruthy()
  })

  it('"Pagar" crea el pedido en el servidor, descuenta stock y vacia el carrito', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    await clic('Pagar')
    expect(api.pedidos.length).toBe(1)
    expect(api.pedidos[0].total).toBe(5000)
    expect(api.pedidos[0].runCliente).toBe(SESION_CLIENTE.run)
    expect(api.productos.find((p) => p.codigo === 'SE001')!.stock).toBe(119)
    expect(screen.getByTestId('ubicacion').textContent).toBe('/mis-pedidos')
    expect(JSON.parse(localStorage.getItem('ed_carrito')!)).toEqual([])
  })

  it('redondea el descuento a pesos enteros igual que el servidor', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }, { codigo: 'EMB010', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    fireEvent.change(screen.getByLabelText(/cupon de descuento/), { target: { value: 'DUOC15' } })
    await clic('Aplicar')
    expect(screen.getByText('-$1.049')).toBeTruthy()
    expect(screen.getByText('$5.941')).toBeTruthy()
  })

  it('"Pagar" sin sesion lleva al login', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    await clic('Pagar')
    expect(screen.getByTestId('ubicacion').textContent).toBe('/login')
    expect(api.pedidos.length).toBe(0)
  })

  it('"Pagar" sin direccion no crea el pedido', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    fireEvent.change(screen.getByLabelText('Direccion de entrega'), { target: { value: '  ' } })
    await clic('Pagar')
    expect(screen.getByText('Ingresa la direccion de entrega.')).toBeTruthy()
    expect(api.pedidos.length).toBe(0)
  })

  it('"Pagar" muestra el error del servidor si no hay stock suficiente', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 2 }])
    await renderConApp(<Carrito />, { ruta: '/carrito', sesion: SESION_CLIENTE })
    api.productos.find((p) => p.codigo === 'SE001')!.stock = 1
    await clic('Pagar')
    expect(screen.getByText(/No hay stock suficiente/)).toBeTruthy()
    expect(api.pedidos.length).toBe(0)
  })

  it('"Vaciar carrito" pide confirmacion: si se cancela no borra nada', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }))
    expect(confirmar).toHaveBeenCalled()
    expect(document.querySelectorAll('.fila-carrito').length).toBe(1)
  })

  it('"Vaciar carrito" confirmado deja el carrito vacio', async () => {
    conCarrito([{ codigo: 'SE001', cantidad: 1 }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await renderConApp(<Carrito />, { ruta: '/carrito' })
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }))
    expect(screen.getByText('Tu carrito esta vacio.')).toBeTruthy()
  })
})
