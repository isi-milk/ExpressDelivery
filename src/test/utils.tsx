import { act, render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from '../context/AuthProvider'
import { AvisosProvider } from '../context/AvisosProvider'
import { CarritoProvider } from '../context/CarritoProvider'
import { ProductosProvider } from '../context/ProductosProvider'
import { UsuariosProvider } from '../context/UsuariosProvider'
import type { Sesion } from '../types'
import { CLAVE_SESION, CLAVE_TOKENS } from '../utils/storage'

export const SESION_ADMIN: Sesion = {
  run: '190110222',
  nombre: 'Axel',
  apellidos: 'Contreras Rojas',
  correo: 'axel.contreras@duoc.cl',
  tipoUsuario: 'Administrador',
  direccion: "Av. Libertador Bernardo O'Higgins 1234, oficina 501",
}
export const SESION_VENDEDOR: Sesion = {
  run: '175558888',
  nombre: 'Alexis',
  apellidos: 'Encalada Munoz',
  correo: 'alexis.encalada@duoc.cl',
  tipoUsuario: 'Vendedor',
  direccion: 'Calle Pajaritos 456',
}
export const SESION_CLIENTE: Sesion = {
  run: '201234565',
  nombre: 'Isidora',
  apellidos: 'Carreno Silva',
  correo: 'isidora.carreno@duoc.cl',
  tipoUsuario: 'Cliente',
  direccion: 'Av. San Martin 890, depto 21',
}

function UbicacionActual() {
  const { pathname } = useLocation()
  return <output data-testid="ubicacion">{pathname}</output>
}

interface Opciones {

  ruta?: string

  patron?: string
  sesion?: Sesion
}

export async function renderConApp(ui: ReactElement, { ruta = '/', patron = '*', sesion }: Opciones = {}) {
  if (sesion) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
    localStorage.setItem(
      CLAVE_TOKENS,
      JSON.stringify({ token: 'acceso-' + sesion.run, refreshToken: 'refresco-' + sesion.run }),
    )
  }
  let resultado!: ReturnType<typeof render>
  await act(async () => {
    resultado = render(
    <MemoryRouter initialEntries={[ruta]}>
      <AvisosProvider>
        <AuthProvider>
          <ProductosProvider>
            <UsuariosProvider>
              <CarritoProvider>
                <Routes>
                  <Route path={patron} element={ui} />
                </Routes>
                <UbicacionActual />
              </CarritoProvider>
            </UsuariosProvider>
          </ProductosProvider>
        </AuthProvider>
      </AvisosProvider>
    </MemoryRouter>,
    )
  })
  return resultado
}

export { fireEvent, screen, act, within, waitFor } from '@testing-library/react'
