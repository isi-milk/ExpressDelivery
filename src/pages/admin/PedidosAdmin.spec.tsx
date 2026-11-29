import { PedidosAdmin } from './PedidosAdmin'
import { api } from '../../test/apiFalsa'
import { act, fireEvent, renderConApp, screen, SESION_ADMIN, SESION_VENDEDOR } from '../../test/utils'
import type { Pedido } from '../../types'

function pedido(id: number, estado: string): Pedido {
  return {
    id, runCliente: '201234565', nombreCliente: 'Isidora', direccion: 'Calle 1', fecha: '2026-11-20T10:00:00',
    estado, cupon: null, subtotal: 5000, descuento: 0, total: 5000,
    lineas: [{ codigoProducto: 'SE001', nombreProducto: 'Envio estandar', precioUnitario: 5000, cantidad: 1 }],
  }
}

describe('PedidosAdmin', () => {
  beforeEach(() => localStorage.clear())

  it('el administrador ve todos los pedidos', async () => {
    api.pedidos.push(pedido(1, 'Solicitado'), pedido(2, 'En ruta'))
    await renderConApp(<PedidosAdmin />, { sesion: SESION_ADMIN })
    expect(screen.getByText('2 pedidos')).toBeTruthy()
    expect(screen.getByText('ED-1')).toBeTruthy()
    expect(screen.getByText('ED-2')).toBeTruthy()
  })

  it('el vendedor tambien puede cambiar el estado de un pedido', async () => {
    api.pedidos.push(pedido(1, 'Solicitado'))
    await renderConApp(<PedidosAdmin />, { sesion: SESION_VENDEDOR })
    await act(async () => {
      fireEvent.change(screen.getByLabelText('Estado del pedido ED-1'), { target: { value: 'En ruta' } })
    })
    expect(api.pedidos[0].estado).toBe('En ruta')
  })

  it('un pedido entregado o cancelado ya no se puede modificar', async () => {
    api.pedidos.push(pedido(1, 'Entregado'), pedido(2, 'Cancelado'))
    await renderConApp(<PedidosAdmin />, { sesion: SESION_ADMIN })
    expect((screen.getByLabelText('Estado del pedido ED-1') as HTMLSelectElement).disabled).toBe(true)
    expect((screen.getByLabelText('Estado del pedido ED-2') as HTMLSelectElement).disabled).toBe(true)
  })

  it('un cliente recibe el rechazo del servidor', async () => {
    await renderConApp(<PedidosAdmin />, {
      sesion: { ...SESION_ADMIN, run: '201234565', tipoUsuario: 'Cliente' },
    })
    expect(screen.getByText('Tu perfil no tiene permisos para esta accion.')).toBeTruthy()
  })
})
