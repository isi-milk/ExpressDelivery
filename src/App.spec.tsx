import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthProvider'
import { AvisosProvider } from './context/AvisosProvider'
import { CarritoProvider } from './context/CarritoProvider'
import { ProductosProvider } from './context/ProductosProvider'
import { UsuariosProvider } from './context/UsuariosProvider'
import { screen, SESION_ADMIN, SESION_CLIENTE, SESION_VENDEDOR } from './test/utils'
import type { Sesion } from './types'

async function irA(ruta: string, sesion?: Sesion) {
  localStorage.clear()
  if (sesion) {
    localStorage.setItem('ed_sesion', JSON.stringify(sesion))
    localStorage.setItem(
      'ed_tokens',
      JSON.stringify({ token: 'acceso-' + sesion.run, refreshToken: 'refresco-' + sesion.run }),
    )
  }
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[ruta]}>
        <AvisosProvider>
          <AuthProvider>
            <ProductosProvider>
              <UsuariosProvider>
                <CarritoProvider>
                  <App />
                </CarritoProvider>
              </UsuariosProvider>
            </ProductosProvider>
          </AuthProvider>
        </AvisosProvider>
      </MemoryRouter>,
    )
  })
}

describe('App (rutas)', () => {
  it('"/" muestra la portada de la tienda', async () => {
    await irA('/')
    expect(screen.getByRole('heading', { level: 1, name: /sin perder el rastro/ })).toBeTruthy()
  })

  it('"/productos/:codigo" muestra el detalle', async () => {
    await irA('/productos/SE003')
    expect(screen.getByRole('heading', { level: 1, name: 'Envio urgente' })).toBeTruthy()
  })

  it('una ruta desconocida muestra la pagina 404', async () => {
    await irA('/no-existe')
    expect(screen.getByText('No encontramos esa pagina')).toBeTruthy()
  })

  it('"/admin" sin sesion lleva al login con un aviso', async () => {
    await irA('/admin')
    expect(screen.getByText('Inicio de sesion')).toBeTruthy()
    expect(screen.getByText(/Debes iniciar sesion/)).toBeTruthy()
  })

  it('"/admin" con administrador muestra el dashboard', async () => {
    await irA('/admin', SESION_ADMIN)
    expect(screen.getByText('Hola, administrador')).toBeTruthy()
  })

  it('un cliente no puede entrar a /admin', async () => {
    await irA('/admin', SESION_CLIENTE)
    expect(screen.getByText(/no tiene permisos/)).toBeTruthy()
  })

  it('un vendedor no puede entrar a /admin/usuarios', async () => {
    await irA('/admin/usuarios', SESION_VENDEDOR)
    expect(screen.getByText(/no tiene permisos/)).toBeTruthy()
  })

  it('el administrador entra a /admin/usuarios', async () => {
    await irA('/admin/usuarios', SESION_ADMIN)
    expect(screen.getByText('5 usuarios')).toBeTruthy()
  })
})
