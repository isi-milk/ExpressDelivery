import { useEffect, useState } from 'react'
import { EtiquetaEstado } from '../../components/EtiquetaEstado'
import { ESTADOS_ENVIO } from '../../data/datos'
import { useAvisos } from '../../hooks/useContextos'
import { mensajeDe } from '../../services/api'
import { cambiarEstadoPedido, listarTodosLosPedidos } from '../../services/servicios'
import type { Pedido } from '../../types'
import { formatearPrecio } from '../../utils/formato'

export function PedidosAdmin() {
  const { mostrarAviso } = useAvisos()
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    listarTodosLosPedidos()
      .then((lista) => {
        if (activo) setPedidos(lista)
      })
      .catch((e) => {
        if (activo) setError(mensajeDe(e))
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  async function cambiar(id: number, estado: string) {
    try {
      const actualizado = await cambiarEstadoPedido(id, estado)
      setPedidos(pedidos.map((p) => (p.id === id ? actualizado : p)))
      mostrarAviso('El pedido ED-' + id + ' ahora esta ' + estado + '.', 'success')
    } catch (e) {
      mostrarAviso(mensajeDe(e), 'danger')
    }
  }

  return (
    <>
      <title>Pedidos | Administrador ExpressDelivery</title>
      <header className="mb-4">
        <h1 className="h3 mb-0">Pedidos</h1>
        <span className="small text-muted">{cargando ? 'Cargando pedidos...' : pedidos.length + ' pedidos'}</span>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      <section className="panel-admin" aria-label="Listado de pedidos">
        <div className="table-responsive">
          <table className="table tabla-admin align-middle mb-0">
            <caption className="small">Pedidos realizados por los clientes.</caption>
            <thead>
              <tr>
                <th scope="col">N&deg;</th>
                <th scope="col">Cliente</th>
                <th scope="col">Fecha</th>
                <th scope="col">Detalle</th>
                <th scope="col">Total</th>
                <th scope="col">Estado</th>
                <th scope="col" className="text-end">Cambiar estado</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => {
                const cerrado = p.estado === 'Entregado' || p.estado === 'Cancelado'
                return (
                  <tr key={p.id}>
                    <td><strong>ED-{p.id}</strong></td>
                    <td>{p.nombreCliente}<br /><span className="small text-muted">{p.runCliente}</span></td>
                    <td>{p.fecha.replace('T', ' ')}</td>
                    <td>{p.lineas.map((l) => l.cantidad + ' x ' + l.nombreProducto).join(', ')}</td>
                    <td>{formatearPrecio(p.total)}</td>
                    <td><EtiquetaEstado estado={p.estado} /></td>
                    <td className="text-end">
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: 130 }}
                        aria-label={'Estado del pedido ED-' + p.id}
                        value={p.estado}
                        disabled={cerrado}
                        onChange={(e) => void cambiar(p.id, e.target.value)}
                      >
                        {ESTADOS_ENVIO.map((e) => (
                          <option key={e.estado} value={e.estado}>{e.estado}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
