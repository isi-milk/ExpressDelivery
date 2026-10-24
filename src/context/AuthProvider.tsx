import { useState, type ReactNode } from 'react'
import type { Sesion, Usuario } from '../types'
import {
  CLAVE_SESION,
  borrarDeStorage,
  escribirEnStorage,
  leerDeStorage,
} from '../utils/storage'
import { AuthCtx } from './contextos'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() =>
    leerDeStorage<Sesion | null>(CLAVE_SESION, null),
  )

  function iniciarSesion(usuario: Usuario) {
    const nueva: Sesion = {
      run: usuario.run,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      correo: usuario.correo,
      tipoUsuario: usuario.tipoUsuario,
    }
    escribirEnStorage(CLAVE_SESION, nueva)
    setSesion(nueva)
  }

  function cerrarSesion() {
    borrarDeStorage(CLAVE_SESION)
    setSesion(null)
  }

  return <AuthCtx.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>{children}</AuthCtx.Provider>
}