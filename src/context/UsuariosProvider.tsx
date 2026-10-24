import { useState, type ReactNode } from 'react'
import { USUARIOS } from '../data/datos'
import type { Usuario } from '../types'
import { CLAVE_USUARIOS, escribirEnStorage, leerDeStorage } from '../utils/storage'
import { UsuariosCtx } from './contextos'

function cargarUsuarios(): Usuario[] {
  const guardados = leerDeStorage<Usuario[] | null>(CLAVE_USUARIOS, null)
  if (guardados === null) {
    escribirEnStorage(CLAVE_USUARIOS, USUARIOS)
    return USUARIOS.slice()
  }
  return guardados
}

export function UsuariosProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>(cargarUsuarios)

  function actualizar(lista: Usuario[]) {
    setUsuarios(lista)
    escribirEnStorage(CLAVE_USUARIOS, lista)
  }

  function buscarUsuario(run: string) {
    return usuarios.find((u) => u.run === run)
  }

  function guardarUsuario(usuario: Usuario, esEdicion: boolean, runOriginal: string) {
    if (esEdicion) {
      actualizar(usuarios.map((u) => (u.run === runOriginal ? usuario : u)))
    } else {
      actualizar([...usuarios, usuario])
    }
  }

  function eliminarUsuario(run: string) {
    actualizar(usuarios.filter((u) => u.run !== run))
  }

  return (
    <UsuariosCtx.Provider value={{ usuarios, buscarUsuario, guardarUsuario, eliminarUsuario }}>
      {children}
    </UsuariosCtx.Provider>
  )
}
