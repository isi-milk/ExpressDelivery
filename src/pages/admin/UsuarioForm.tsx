import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FormularioUsuario } from '../../components/FormularioUsuario'
import { useUsuarios } from '../../hooks/useContextos'
import type { Usuario } from '../../types'

function Marco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <title>{titulo + ' | Administrador ExpressDelivery'}</title>
      <header className="mb-4">
        <h1 className="h3 mb-0" id="titulo-form">{titulo}</h1>
        <Link to="/admin/usuarios" className="small">Volver al listado de usuarios</Link>
      </header>
      <section className="row justify-content-center" aria-label="Formulario de usuario">
        <div className="col-12 col-xl-9">
          <div className="caja-formulario">
            <div className="encabezado-form">Datos del usuario</div>
            {children}
          </div>
        </div>
      </section>
    </>
  )
}

export function UsuarioNuevo() {
  return (
    <Marco titulo="Nuevo usuario">
      <FormularioUsuario publico={false} />
    </Marco>
  )
}

function EditarUsuarioPagina({ run }: { run: string }) {
  const { buscarUsuario } = useUsuarios()

  const [usuario] = useState<Usuario | undefined>(() => buscarUsuario(run))

  if (!usuario) {
    return (
      <Marco titulo="Editar usuario">
        <div className="alert alert-danger">
          <strong>Revisa el formulario.</strong> No encontramos el usuario solicitado.
        </div>
      </Marco>
    )
  }
  return (
    <Marco titulo={'Editar usuario ' + usuario.run}>
      <FormularioUsuario publico={false} usuarioInicial={usuario} />
    </Marco>
  )
}

export function UsuarioEditar() {
  const { run = '' } = useParams()
  const { cargando } = useUsuarios()
  if (cargando) {
    return (
      <Marco titulo="Editar usuario">
        <p className="mb-0">Cargando usuario...</p>
      </Marco>
    )
  }
  return <EditarUsuarioPagina key={run} run={run} />
}
