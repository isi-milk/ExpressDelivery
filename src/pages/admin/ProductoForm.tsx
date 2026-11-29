import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FormularioProducto } from '../../components/FormularioProducto'
import { useAuth, useProductos } from '../../hooks/useContextos'
import type { Producto } from '../../types'

function Marco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <title>{titulo + ' | Administrador ExpressDelivery'}</title>
      <header className="mb-4">
        <h1 className="h3 mb-0" id="titulo-form">{titulo}</h1>
        <Link to="/admin/productos" className="small">Volver al listado de productos</Link>
      </header>
      <section className="row justify-content-center" aria-label="Formulario de producto">
        <div className="col-12 col-xl-9">
          <div className="caja-formulario">
            <div className="encabezado-form">Datos del producto</div>
            {children}
          </div>
        </div>
      </section>
    </>
  )
}

export function ProductoNuevo() {
  return (
    <Marco titulo="Nuevo producto">
      <FormularioProducto />
    </Marco>
  )
}

function EditarProductoPagina({ codigo }: { codigo: string }) {
  const { sesion } = useAuth()
  const { buscarProducto } = useProductos()

  const [producto] = useState<Producto | undefined>(() => buscarProducto(codigo))

  if (!producto) {
    return (
      <Marco titulo="Editar producto">
        <div className="alert alert-danger">
          <strong>Revisa el formulario.</strong> No encontramos el producto solicitado.
        </div>
      </Marco>
    )
  }
  return (
    <Marco titulo={'Editar producto ' + producto.codigo}>
      <FormularioProducto productoInicial={producto} soloLectura={sesion?.tipoUsuario === 'Vendedor'} />
    </Marco>
  )
}

export function ProductoEditar() {
  const { codigo = '' } = useParams()
  const { cargando } = useProductos()

  if (cargando) {
    return (
      <Marco titulo="Editar producto">
        <p className="mb-0">Cargando producto...</p>
      </Marco>
    )
  }
  return <EditarProductoPagina key={codigo} codigo={codigo} />
}
