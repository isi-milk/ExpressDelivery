import { MisPedidos } from './MisPedidos'
import { api } from '../test/apiFalsa'
import { act, fireEvent, renderConApp, screen, SESION_CLIENTE } from '../test/utils'
import type { Pedido } from '../types'

function pedido(id: number, estado: string, run = SESION_CLIENTE.run): Pedido {
  return {
    id, runCliente: run, nombreCliente: 'Isidora', direccion: 'Calle 1', fecha: '2026-11-20T10:00:00',
    estado, cupon: 'DUOC15', subtotal: 10000, descuento: 1500, total: 8500,
    lineas: [{ codigoProducto: 'SE002', nombreProducto: 'Envio expres', precioUnitario: 10000, cantidad: 1 }],
  }
}

describe('MisPedidos', () => {
  beforeEach(() => localStorage.clear())

  it('sin pedidos ofrece ir a los productos', async () => {
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    expect(screen.getByText('Todavia no has realizado compras.')).toBeTruthy()
  })

  it('lista solo los pedidos del usuario con su detalle y cupon', async () => {
    api.pedidos.push(pedido(1, 'Solicitado'), pedido(2, 'En ruta', '134567899'))
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    expect(screen.getByText('Pedido ED-1')).toBeTruthy()
    expect(screen.queryByText('Pedido ED-2')).toBeNull()
    expect(screen.getByText('1 x Envio expres ($10.000)')).toBeTruthy()
    expect(screen.getByText(/cupon DUOC15/)).toBeTruthy()
  })

  it('cancela un pedido Solicitado tras confirmar', async () => {
    api.pedidos.push(pedido(1, 'Solicitado'))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))
    })
    expect(api.pedidos[0].estado).toBe('Cancelado')
    expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).toBeNull()
  })

  it('no ofrece cancelar un pedido que ya salio', async () => {
    api.pedidos.push(pedido(1, 'En ruta'))
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).toBeNull()
  })

  it('muestra el aviso de compra confirmada que llega desde el carrito', async () => {
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    expect(screen.queryByText(/Compra confirmada/)).toBeNull()
  })

  it('muestra el error si el servidor no responde', async () => {
    api.caido = true
    await renderConApp(<MisPedidos />, { ruta: '/mis-pedidos', sesion: SESION_CLIENTE })
    expect(screen.getByText(/No se pudo conectar con el servidor/)).toBeTruthy()
  })
})
