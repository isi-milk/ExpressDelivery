import { renderConApp, screen, SESION_ADMIN, SESION_CLIENTE, SESION_VENDEDOR } from '../test/utils'
import { RutaProtegida } from './RutaProtegida'

const contenido = <p>Contenido privado</p>

describe('RutaProtegida', () => {
  beforeEach(() => localStorage.clear())

  it('sin sesion redirige a /login', async () => {
    await renderConApp(<RutaProtegida roles={['Administrador']}>{contenido}</RutaProtegida>, { ruta: '/admin' })
    expect(screen.queryByText('Contenido privado')).toBeNull()
    expect(screen.getByTestId('ubicacion').textContent).toBe('/login')
  })

  it('con el perfil permitido muestra el contenido', async () => {
    await renderConApp(<RutaProtegida roles={['Administrador']}>{contenido}</RutaProtegida>, {
      ruta: '/admin',
      sesion: SESION_ADMIN,
    })
    expect(screen.getByText('Contenido privado')).toBeTruthy()
  })

  it('con un perfil sin permiso redirige a /login', async () => {
    await renderConApp(<RutaProtegida roles={['Administrador']}>{contenido}</RutaProtegida>, {
      ruta: '/admin',
      sesion: SESION_VENDEDOR,
    })
    expect(screen.queryByText('Contenido privado')).toBeNull()
    expect(screen.getByTestId('ubicacion').textContent).toBe('/login')
  })

  it('permite varios perfiles a la vez', async () => {
    await renderConApp(<RutaProtegida roles={['Administrador', 'Vendedor']}>{contenido}</RutaProtegida>, {
      sesion: SESION_VENDEDOR,
    })
    expect(screen.getByText('Contenido privado')).toBeTruthy()
  })

  it('un cliente no entra al panel', async () => {
    await renderConApp(<RutaProtegida roles={['Administrador', 'Vendedor']}>{contenido}</RutaProtegida>, {
      sesion: SESION_CLIENTE,
    })
    expect(screen.queryByText('Contenido privado')).toBeNull()
  })
})
