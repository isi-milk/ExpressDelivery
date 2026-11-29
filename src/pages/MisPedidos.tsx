import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { EtiquetaEstado } from '../components/EtiquetaEstado'
import { useAvisos } from '../hooks/useContextos'
import { mensajeDe } from '../services/api'
import { cancelarMiPedido, listarMisPedidos } from '../services/servicios'
import type { Pedido } from '../types'
import { formatearPrecio } from '../utils/formato'

export function MisPedidos() {
  const location = useLocation()
  const aviso = (location.state as { aviso?: string } | null)?.aviso
  const { mostrarAviso } = useAvisos()
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    listarMisPedidos()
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

  async function cancelar(id: number) {
    if (!confirm('Seguro que quieres cancelar el pedido ED-' + id + '?')) return
    try {
      const actualizado = await cancelarMiPedido(id)
      setPedidos(pedidos.map((p) => (p.id === id ? actualizado : p)))
      mostrarAviso('El pedido ED-' + id + ' fue cancelado.', 'success')
    } catch (e) {
      mostrarAviso(mensajeDe(e), 'danger')
    }
  }

  return (
    <section aria-labelledby="titulo-pedidos">
      <title>Mis pedidos | ExpressDelivery</title>
      <h1 id="titulo-pedidos" className="titulo-seccion h3">Mis pedidos</h1>

      {aviso && <div className="alert alert-success">{aviso}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {cargando ? (
        <p>Cargando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <div className="bg-white border rounded p-4 text-center">
          <p className="mb-3">Todavia no has realizado compras.</p>
          <Link to="/productos" className="btn btn-ed">Ver productos</Link>
        </div>
      ) : (
        pedidos.map((p) => (
          <article className="bg-white border rounded p-3 mb-3" key={p.id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <h2 className="h6 mb-1">Pedido ED-{p.id}</h2>
                <span className="small text-muted">{p.fecha.replace('T', ' ')} - {p.direccion}</span>
              </div>
              <EtiquetaEstado estado={p.estado} />
            </div>
            <ul className="small mt-2 mb-2">
              {p.lineas.map((l) => (
                <li key={l.codigoProducto}>
                  {l.cantidad} x {l.nombreProducto} ({formatearPrecio(l.precioUnitario)})
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <span>
                Total: <strong>{formatearPrecio(p.total)}</strong>
                {p.cupon && <span className="small text-muted"> (cupon {p.cupon}: -{formatearPrecio(p.descuento)})</span>}
              </span>
              {p.estado === 'Solicitado' && (
                <button className="btn btn-sm btn-outline-danger" onClick={() => void cancelar(p.id)}>
                  Cancelar pedido
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </section>
  )
}
