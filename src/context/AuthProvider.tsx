import { useEffect, useState, type ReactNode } from 'react'
import { borrarTokens, leerTokens, registrarAlExpirar } from '../services/api'
import { login, sesionDe } from '../services/servicios'
import type { Sesion } from '../types'
import {
  CLAVE_SESION,
  borrarDeStorage,
  escribirEnStorage,
  leerDeStorage,
} from '../utils/storage'
import { AuthCtx } from './contextos'

function cargarSesion(): Sesion | null {
  const guardada = leerDeStorage<Sesion | null>(CLAVE_SESION, null)
  return guardada && leerTokens() ? guardada : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(cargarSesion)

  useEffect(() => {
    registrarAlExpirar(() => {
      borrarDeStorage(CLAVE_SESION)
      setSesion(null)
    })
    return () => registrarAlExpirar(null)
  }, [])

  async function iniciarSesion(correo: string, password: string) {
    const usuario = await login(correo, password)
    const nueva = sesionDe(usuario)
    escribirEnStorage(CLAVE_SESION, nueva)
    setSesion(nueva)
    return nueva
  }

  function cerrarSesion() {
    borrarTokens()
    borrarDeStorage(CLAVE_SESION)
    setSesion(null)
  }

  return <AuthCtx.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>{children}</AuthCtx.Provider>
}
