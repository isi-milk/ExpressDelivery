import { act } from '@testing-library/react'
import { useAuth, useAvisos, useProductos, useUsuarios } from '../hooks/useContextos'
import { renderConApp, screen } from '../test/utils'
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
  beforeEach(() => {
    localStorage.clear()
    renderConApp(<Sonda />)
  })

  it('carga los 12 productos semilla y los guarda en localStorage', () => {
    expect(productos.productos.length).toBe(12)
    expect(JSON.parse(localStorage.getItem('ed_productos')!).length).toBe(12)
  })
  it('crea, edita y elimina productos', () => {
    act(() => productos.guardarProducto(nuevoProducto, false, ''))
    expect(productos.buscarProducto('TST1')?.nombre).toBe('Prueba')
    act(() => productos.guardarProducto({ ...nuevoProducto, nombre: 'Editado' }, true, 'TST1'))
    expect(productos.buscarProducto('TST1')?.nombre).toBe('Editado')
    expect(productos.productos.length).toBe(13)
    act(() => productos.eliminarProducto('TST1'))
    expect(productos.buscarProducto('TST1')).toBeUndefined()
  })
  it('buscarProducto devuelve undefined si no existe', () => {
    expect(productos.buscarProducto('NOPE')).toBeUndefined()
  })
})

describe('UsuariosProvider', () => {
  const nuevo: Usuario = {
    run: '123456785', nombre: 'Luis', apellidos: 'Perez', correo: 'luis@gmail.com', fechaNacimiento: '',
    tipoUsuario: 'Cliente', region: 'Region de Coquimbo', comuna: 'Ovalle', direccion: 'Av 1', password: 'abcd',
  }
  beforeEach(() => {
    localStorage.clear()
    renderConApp(<Sonda />)
  })

  it('carga los 5 usuarios semilla', () => {
    expect(usuarios.usuarios.length).toBe(5)
  })
  it('crea, edita y elimina usuarios', () => {
    act(() => usuarios.guardarUsuario(nuevo, false, ''))
    expect(usuarios.buscarUsuario('123456785')?.nombre).toBe('Luis')
    act(() => usuarios.guardarUsuario({ ...nuevo, nombre: 'Luisa' }, true, '123456785'))
    expect(usuarios.buscarUsuario('123456785')?.nombre).toBe('Luisa')
    act(() => usuarios.eliminarUsuario('123456785'))
    expect(usuarios.usuarios.length).toBe(5)
  })
})

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    renderConApp(<Sonda />)
  })

  it('parte sin sesion', () => expect(auth.sesion).toBeNull())

  it('iniciarSesion guarda solo datos publicos (sin contrasena) y cerrarSesion los borra', () => {
    act(() => auth.iniciarSesion(usuarios.usuarios[0]))
    expect(auth.sesion?.tipoUsuario).toBe('Administrador')
    expect(JSON.parse(localStorage.getItem('ed_sesion')!).password).toBeUndefined()
    act(() => auth.cerrarSesion())
    expect(auth.sesion).toBeNull()
    expect(localStorage.getItem('ed_sesion')).toBeNull()
  })
})

describe('AvisosProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    renderConApp(<Sonda />)
  })
  afterEach(() => vi.useRealTimers())

  it('muestra un aviso y lo retira solo a los 4 segundos (reloj simulado)', () => {
    act(() => avisos.mostrarAviso('Hola mundo', 'success'))
    expect(screen.getByText('Hola mundo').className).toContain('alert-success')
    act(() => { vi.advanceTimersByTime(4001) })
    expect(screen.queryByText('Hola mundo')).toBeNull()
  })
})
