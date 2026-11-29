import { useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../hooks/useContextos'
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuarioApi,
  listarUsuarios,
} from '../services/servicios'
import type { Usuario } from '../types'
import { UsuariosCtx } from './contextos'

export function UsuariosProvider({ children }: { children: ReactNode }) {
  const { sesion } = useAuth()
  const esAdmin = sesion?.tipoUsuario === 'Administrador'
  const [cargados, setCargados] = useState<Usuario[]>([])
  const [listo, setListo] = useState(false)
  const usuarios = esAdmin ? cargados : []
  const cargando = esAdmin && !listo

  useEffect(() => {
    if (!esAdmin) return
    let activo = true
    listarUsuarios()
      .then((lista) => {
        if (activo) setCargados(lista)
      })
      .catch((error) => console.error('No se pudo cargar los usuarios', error))
      .finally(() => {
        if (activo) setListo(true)
      })
    return () => {
      activo = false
    }
  }, [esAdmin])

  function setUsuarios(lista: Usuario[]) {
    setCargados(lista)
  }

  function buscarUsuario(run: string) {
    return usuarios.find((u) => u.run === run)
  }

  async function guardarUsuario(usuario: Usuario, esEdicion: boolean, runOriginal: string) {
    if (esEdicion) {
      const guardado = await actualizarUsuario(runOriginal, usuario)
      setUsuarios(usuarios.map((u) => (u.run === runOriginal ? guardado : u)))
    } else {
      const guardado = await crearUsuario(usuario)
      setUsuarios([...usuarios, guardado])
    }
  }

  async function eliminarUsuario(run: string) {
    await eliminarUsuarioApi(run)
    setUsuarios(usuarios.filter((u) => u.run !== run))
  }

  return (
    <UsuariosCtx.Provider
      value={{ usuarios, cargando, buscarUsuario, guardarUsuario, eliminarUsuario }}
    >
      {children}
    </UsuariosCtx.Provider>
  )
}
