import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useContextos'
import type { TipoUsuario } from '../types'

export function RutaProtegida({ roles, children }: { roles: TipoUsuario[]; children: ReactNode }) {
  const { sesion } = useAuth()

  if (!sesion) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ aviso: 'Debes iniciar sesion para acceder al panel de administracion.' }}
      />
    )
  }
  if (!roles.includes(sesion.tipoUsuario)) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ aviso: 'Tu perfil (' + sesion.tipoUsuario + ') no tiene permisos para esta vista.' }}
      />
    )
  }
  return <>{children}</>
}
