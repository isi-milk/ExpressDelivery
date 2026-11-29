import { act } from '@testing-library/react'
import { useAuth, useAvisos, useProductos, useUsuarios } from '../hooks/useContextos'
import { api } from '../test/apiFalsa'
import { renderConApp, screen, SESION_ADMIN, SESION_CLIENTE } from '../test/utils'
import type { Producto, Usuario } from '../types'
import type { AuthContexto, ProductosContexto, UsuariosContexto } from './contextos'

let productos: ProductosContexto
let usuarios: UsuariosContexto
let auth: AuthContexto
let avisos: ReturnType<typeof useAvisos>
function Sonda() {
  productos = useProductos()
  usuarios = useUsuarios()
  auth = useAuth()
  avisos = useAvisos()
  return null
}

const nuevoProducto: Producto = {
  codigo: 'TST1', nombre: 'Prueba', descripcion: '', precio: 100, stock: 5, stockCritico: 1,
  categoria: 'SERVICIO', imagen: '/assets/img/generico.png',
}

describe('ProductosProvider', () => {
  beforeEach(async () => {
    localStorage.clear()
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
  })

  it('carga los 12 productos desde la API', () => {
    expect(productos.productos.length).toBe(12)
    expect(productos.cargando).toBe(false)
    expect(api.llamadas.some((l) => l.metodo === 'GET' && l.ruta === 'c91e/productos')).toBe(true)
  })
  it('crea, edita y elimina productos en el servidor', async () => {
    await act(() => productos.guardarProducto(nuevoProducto, false, ''))
    expect(productos.buscarProducto('TST1')?.nombre).toBe('Prueba')
    expect(api.productos.length).toBe(13)
    await act(() => productos.guardarProducto({ ...nuevoProducto, nombre: 'Editado' }, true, 'TST1'))
    expect(productos.buscarProducto('TST1')?.nombre).toBe('Editado')
    expect(productos.productos.length).toBe(13)
    await act(() => productos.eliminarProducto('TST1'))
    expect(productos.buscarProducto('TST1')).toBeUndefined()
    expect(api.productos.length).toBe(12)
  })
  it('buscarProducto devuelve undefined si no existe', () => {
    expect(productos.buscarProducto('NOPE')).toBeUndefined()
  })
  it('recargar vuelve a pedir el catalogo', async () => {
    api.productos[0].stock = 7
    await act(() => productos.recargar())
    expect(productos.productos[0].stock).toBe(7)
  })
})

describe('ProductosProvider sin conexion', () => {
  it('termina de cargar aunque el servidor no responda', async () => {
    api.caido = true
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await renderConApp(<Sonda />)
    expect(productos.productos).toEqual([])
    expect(productos.cargando).toBe(false)
  })
})

describe('UsuariosProvider', () => {
  const nuevo: Usuario = {
    run: '123456785', nombre: 'Luis', apellidos: 'Perez', correo: 'luis@gmail.com', fechaNacimiento: '',
    tipoUsuario: 'Cliente', region: 'Region de Coquimbo', comuna: 'Ovalle', direccion: 'Av 1', password: 'abcd',
  }

  it('el administrador carga los 5 usuarios', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    expect(usuarios.usuarios.length).toBe(5)
    expect(usuarios.usuarios[0].password).toBeUndefined()
  })
  it('un cliente no pide ni ve la lista de usuarios', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_CLIENTE })
    expect(usuarios.usuarios).toEqual([])
    expect(api.llamadas.some((l) => l.ruta === 'a7f3/usuarios')).toBe(false)
  })
  it('crea, edita y elimina usuarios en el servidor', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    await act(() => usuarios.guardarUsuario(nuevo, false, ''))
    expect(usuarios.buscarUsuario('123456785')?.nombre).toBe('Luis')
    await act(() => usuarios.guardarUsuario({ ...nuevo, nombre: 'Luisa' }, true, '123456785'))
    expect(usuarios.buscarUsuario('123456785')?.nombre).toBe('Luisa')
    expect(api.usuarios.find((u) => u.run === '123456785')?.nombre).toBe('Luisa')
    await act(() => usuarios.eliminarUsuario('123456785'))
    expect(usuarios.usuarios.length).toBe(5)
    expect(api.usuarios.length).toBe(5)
  })
})

describe('AuthProvider', () => {
  beforeEach(() => localStorage.clear())

  it('parte sin sesion', async () => {
    await renderConApp(<Sonda />)
    expect(auth.sesion).toBeNull()
  })

  it('iniciarSesion guarda los tokens y solo datos publicos, y cerrarSesion los borra', async () => {
    await renderConApp(<Sonda />)
    await act(async () => void (await auth.iniciarSesion('axel.contreras@duoc.cl', 'admin1')))
    expect(auth.sesion?.tipoUsuario).toBe('Administrador')
    expect(JSON.parse(localStorage.getItem('ed_sesion')!).password).toBeUndefined()
    expect(JSON.parse(localStorage.getItem('ed_tokens')!).token).toBe('acceso-190110222')
    act(() => auth.cerrarSesion())
    expect(auth.sesion).toBeNull()
    expect(localStorage.getItem('ed_sesion')).toBeNull()
    expect(localStorage.getItem('ed_tokens')).toBeNull()
  })

  it('iniciarSesion con credenciales malas lanza el error del servidor', async () => {
    await renderConApp(<Sonda />)
    await expect(auth.iniciarSesion('axel.contreras@duoc.cl', 'mala1')).rejects.toThrow(/no son correctos/)
    expect(auth.sesion).toBeNull()
  })

  it('la sesion se conserva al recargar la pagina', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    expect(auth.sesion?.nombre).toBe('Axel')
  })

  it('una sesion guardada sin tokens se descarta', async () => {
    localStorage.setItem('ed_sesion', JSON.stringify(SESION_ADMIN))
    await renderConApp(<Sonda />)
    expect(auth.sesion).toBeNull()
  })

  it('renueva el token de acceso vencido y repite la peticion', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    api.expirarAcceso = true
    await act(() => productos.recargar())
    expect(api.llamadas.some((l) => l.ruta === 'a7f3/auth/refresh')).toBe(true)
    expect(auth.sesion).not.toBeNull()
    expect(productos.productos.length).toBe(12)
  })

  it('cierra la sesion si el token de renovacion tambien falla', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    localStorage.setItem('ed_tokens', JSON.stringify({ token: 'malo', refreshToken: 'malo' }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await act(() => productos.recargar())
    expect(auth.sesion).toBeNull()
    expect(localStorage.getItem('ed_tokens')).toBeNull()
  })

  it('varias peticiones a la vez renuevan el token una sola vez', async () => {
    await renderConApp(<Sonda />, { sesion: SESION_ADMIN })
    api.expirarAcceso = true
    await act(async () => {
      await Promise.all([productos.recargar(), productos.recargar(), productos.recargar()])
    })
    expect(api.llamadas.filter((l) => l.ruta === 'a7f3/auth/refresh').length).toBe(1)
  })
})

describe('AvisosProvider', () => {
  beforeEach(async () => {
    localStorage.clear()
    vi.useFakeTimers()
    await renderConApp(<Sonda />)
  })
  afterEach(() => vi.useRealTimers())

  it('muestra un aviso y lo retira solo a los 4 segundos (reloj simulado)', () => {
    act(() => avisos.mostrarAviso('Hola mundo', 'success'))
    expect(screen.getByText('Hola mundo').className).toContain('alert-success')
    act(() => { vi.advanceTimersByTime(4001) })
    expect(screen.queryByText('Hola mundo')).toBeNull()
  })
})
