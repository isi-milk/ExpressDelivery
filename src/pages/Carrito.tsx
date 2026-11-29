import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ImagenProducto } from '../components/ImagenProducto'
import { useAuth, useAvisos, useCarrito, useProductos } from '../hooks/useContextos'
import { mensajeDe } from '../services/api'
import { crearPedido } from '../services/servicios'
import { formatearPrecio } from '../utils/formato'

export function Carrito() {
  const { lineas, subtotal, descuento, total, cupon, cambiarCantidad, quitar, vaciar, aplicarCupon } =
    useCarrito()
  const { sesion } = useAuth()
  const { mostrarAviso } = useAvisos()
  const { recargar } = useProductos()
  const navigate = useNavigate()
  const [codigoCupon, setCodigoCupon] = useState('')
  const [direccion, setDireccion] = useState(sesion?.direccion ?? '')
  const [procesando, setProcesando] = useState(false)

  async function pagar() {
    if (!sesion) {
      navigate('/login', { state: { aviso: 'Inicia sesion para finalizar tu compra.' } })
      return
    }
    if (direccion.trim() === '') {
      mostrarAviso('Ingresa la direccion de entrega.', 'warning')
      return
    }
    setProcesando(true)
    try {
      const pedido = await crearPedido({
        direccion: direccion.trim(),
        cupon: cupon ? cupon.codigo : undefined,
        items: lineas.map((l) => ({ codigoProducto: l.codigo, cantidad: l.cantidad })),
      })
      vaciar()
      setCodigoCupon('')
      await recargar()
      navigate('/mis-pedidos', {
        state: { aviso: 'Compra confirmada. Numero de seguimiento: ED-' + pedido.id + '. Estado inicial: Solicitado.' },
      })
    } catch (error) {
      mostrarAviso(mensajeDe(error), 'danger')
    } finally {
      setProcesando(false)
    }
  }

  function confirmarVaciar() {
    if (confirm('Seguro que quieres vaciar el carrito?')) {
      vaciar()
      setCodigoCupon('')
    }
  }

  return (
    <section aria-labelledby="titulo-carrito">
      <title>Carrito | ExpressDelivery</title>
      <h1 id="titulo-carrito" className="titulo-seccion h3">Mi carrito de compras</h1>

      <div className="row">
        <div className="col-lg-8">
          <div className="bg-white border rounded p-3" id="lista-carrito">
            {lineas.length === 0 ? (
              <div className="text-center py-5">
                <p className="mb-3">Tu carrito esta vacio.</p>
                <Link to="/productos" className="btn btn-ed">Ver productos</Link>
              </div>
            ) : (
              lineas.map((item) => (
                <article className="fila-carrito" key={item.codigo}>
                  <ImagenProducto src={item.imagen} alt={item.nombre} />
                  <div className="flex-grow-1">
                    <h3 className="h6 mb-1">{item.nombre}</h3>
                    <p className="small text-muted mb-1">{item.descripcion.substring(0, 80)}...</p>
                    <span className="small">Precio unitario: {formatearPrecio(item.precio)}</span>
                  </div>
                  <div className="control-cantidad">
                    <button type="button" aria-label="Restar una unidad" onClick={() => cambiarCantidad(item.codigo, item.cantidad - 1)}>-</button>
                    <input
                      type="number"
                      min={1}
                      max={item.stock}
                      value={item.cantidad}
                      aria-label="Cantidad"
                      onChange={(e) => cambiarCantidad(item.codigo, Number(e.target.value))}
                    />
                    <button type="button" aria-label="Sumar una unidad" onClick={() => cambiarCantidad(item.codigo, item.cantidad + 1)}>+</button>
                  </div>
                  <div className="text-end" style={{ minWidth: 110 }}>
                    <strong>{formatearPrecio(item.subtotal)}</strong>
                    <br />
                    <button type="button" className="btn btn-sm btn-link text-danger p-0" onClick={() => quitar(item.codigo)}>
                      Quitar
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger mt-3" onClick={confirmarVaciar}>
            Vaciar carrito
          </button>
        </div>

        <div className="col-lg-4">
          <aside className="resumen-carrito" aria-labelledby="titulo-resumen">
            <h2 id="titulo-resumen" className="h6">Resumen de la compra</h2>
            <hr />
            <div className="d-flex justify-content-between mb-2">
              <span>Subtotal</span>
              <strong>{formatearPrecio(subtotal)}</strong>
            </div>
            {cupon && (
              <div className="d-flex justify-content-between mb-2">
                <span>Descuento</span>
                <strong className="text-success">-{formatearPrecio(descuento)}</strong>
              </div>
            )}
            <hr />
            <div className="d-flex justify-content-between mb-3">
              <span className="h6 mb-0">TOTAL</span>
              <span className="h5 mb-0">{formatearPrecio(total)}</span>
            </div>

            <label className="form-label" htmlFor="cupon">Ingresa el cupon de descuento</label>
            <div className="input-group mb-3">
              <input
                type="text"
                className="form-control"
                id="cupon"
                placeholder="EXPRESS10"
                autoComplete="off"
                value={codigoCupon}
                onChange={(e) => setCodigoCupon(e.target.value)}
              />
              <button className="btn btn-ed-outline" type="button" onClick={() => void aplicarCupon(codigoCupon)}>
                Aplicar
              </button>
            </div>
            <p className="mensaje-ayuda mb-3">Cupones de prueba: EXPRESS10, FLOTA20 y DUOC15.</p>

            <label className="form-label" htmlFor="direccion-entrega">Direccion de entrega</label>
            <textarea
              className="form-control mb-3"
              id="direccion-entrega"
              rows={2}
              maxLength={300}
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />

            <button className="btn btn-ed w-100" disabled={lineas.length === 0 || procesando} onClick={() => void pagar()}>
              Pagar
            </button>
          </aside>
        </div>
      </div>
    </section>
  )
}
