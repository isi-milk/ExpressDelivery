import { useState, type ReactNode } from 'react'
import type { TipoAviso } from '../types'
import { AvisosCtx } from './contextos'

interface Aviso {
  id: number
  mensaje: string
  tipo: TipoAviso
}

let contador = 0

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])

  function mostrarAviso(mensaje: string, tipo: TipoAviso) {
    const id = ++contador
    setAvisos((actuales) => [...actuales, { id, mensaje, tipo }])
    setTimeout(() => {
      setAvisos((actuales) => actuales.filter((a) => a.id !== id))
    }, 4000)
  }

  return (
    <AvisosCtx.Provider value={{ mostrarAviso }}>
      {children}
      <div
        style={{ position: 'fixed', top: 84, right: 16, zIndex: 1080, maxWidth: 330 }}
      >
        {avisos.map((aviso) => (
          <div key={aviso.id} className={'alert alert-' + aviso.tipo + ' shadow-sm'} role="alert">
            {aviso.mensaje}
          </div>
        ))}
      </div>
    </AvisosCtx.Provider>
  )
}
