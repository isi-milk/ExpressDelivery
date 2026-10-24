import { Link } from 'react-router-dom'
import { useAuth, useUsuarios } from '../../hooks/useContextos'
import type { Usuario } from '../../types'

export function UsuariosAdmin() {
  const { usuarios, eliminarUsuario } = useUsuarios()
  const { sesion } = useAuth()

  function confirmarBorrar(usuario: Usuario) {
    if (sesion && sesion.run === usuario.run) {
      alert('No puedes eliminar el usuario con el que iniciaste sesion.')
      return
    }
    if (confirm('Eliminar al usuario ' + usuario.nombre + ' ' + usuario.apellidos + '?')) {
      eliminarUsuario(usuario.run)
    }
  }

  return (
    <>
      <title>Usuarios | Administrador ExpressDelivery</title>
      <header className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Usuarios</h1>
          <span className="small text-muted">{usuarios.length} usuarios</span>
        </div>
        <Link to="/admin/usuarios/nuevo" className="btn btn-ed">Nuevo usuario</Link>
      </header>

      <section className="panel-admin" aria-label="Listado de usuarios">
        <div className="table-responsive">
          <table className="table tabla-admin align-middle mb-0">
            <caption className="small">Usuarios registrados en el sistema.</caption>
            <thead>
              <tr>
                <th scope="col">RUN</th>
                <th scope="col">Nombre completo</th>
                <th scope="col">Correo</th>
                <th scope="col">Perfil</th>
                <th scope="col">Comuna</th>
                <th scope="col" className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.run}>
                  <td><strong>{u.run}</strong></td>
                  <td>{u.nombre} {u.apellidos}</td>
                  <td>{u.correo}</td>
                  <td>{u.tipoUsuario}</td>
                  <td>{u.comuna}</td>
                  <td className="text-end">
                    <Link to={'/admin/usuarios/' + u.run} className="btn btn-sm btn-ed-outline me-1">Editar</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => confirmarBorrar(u)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}