import { Link } from 'react-router-dom'
import { CATEGORIAS } from '../../data/datos'
import { useAuth, useAvisos, useProductos } from '../../hooks/useContextos'
import { mensajeDe } from '../../services/api'
import { formatearPrecio } from '../../utils/formato'

export function ProductosAdmin() {
  const { productos, cargando, eliminarProducto } = useProductos()
  const { mostrarAviso } = useAvisos()
  const { sesion } = useAuth()
  const esAdmin = sesion?.tipoUsuario === 'Administrador'

  async function confirmarBorrar(codigo: string, nombre: string) {
    if (!confirm('Eliminar el producto ' + nombre + '? Esta accion no se puede deshacer.')) return
    try {
      await eliminarProducto(codigo)
      mostrarAviso('El producto ' + nombre + ' fue eliminado.', 'success')
    } catch (error) {
      mostrarAviso(mensajeDe(error), 'danger')
    }
  }

  return (
    <>
      <title>Productos | Administrador ExpressDelivery</title>
      <header className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Productos</h1>
          <span className="small text-muted">{cargando ? 'Cargando productos...' : productos.length + ' productos'}</span>
        </div>
        {esAdmin && <Link to="/admin/productos/nuevo" className="btn btn-ed">Nuevo producto</Link>}
      </header>

      <section className="panel-admin" aria-label="Listado de productos">
        <div className="table-responsive">
          <table className="table tabla-admin align-middle mb-0">
            <caption className="small">Listado completo de productos publicados.</caption>
            <thead>
              <tr>
                <th scope="col">Codigo</th>
                <th scope="col">Nombre</th>
                <th scope="col">Categoria</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                <th scope="col">Estado</th>
                <th scope="col" className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => {
                const categoria = CATEGORIAS.find((c) => c.codigo === p.categoria)
                const ruta = '/admin/productos/' + p.codigo
                return (
                  <tr key={p.codigo}>
                    <td><strong>{p.codigo}</strong></td>
                    <td>{p.nombre}</td>
                    <td>{categoria ? categoria.nombre : p.categoria}</td>
                    <td>{formatearPrecio(p.precio)}</td>
                    <td>{p.stock}</td>
                    <td>
                      {p.stock === 0 ? (
                        <span className="badge-estado cancelado">Agotado</span>
                      ) : p.stockCritico > 0 && p.stock <= p.stockCritico ? (
                        <span className="badge-estado retrasado">Critico</span>
                      ) : (
                        <span className="badge-estado entregado">Normal</span>
                      )}
                    </td>
                    <td className="text-end">
                      {esAdmin ? (
                        <>
                          <Link to={ruta} className="btn btn-sm btn-ed-outline me-1">Editar</Link>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => confirmarBorrar(p.codigo, p.nombre)}>
                            Eliminar
                          </button>
                        </>
                      ) : (
                        <Link to={ruta} className="btn btn-sm btn-ed-outline">Ver detalle</Link>
                      )}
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