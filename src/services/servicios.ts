import type { Cupon, Pedido, PeticionPedido, Producto, Sesion, Usuario } from '../types'
import { RUTA_CATALOGO, RUTA_USUARIOS, guardarTokens, llamar, type Tokens } from './api'

interface RespuestaLogin extends Tokens {
  expiraEn: number
  usuario: Usuario
}

export function sesionDe(usuario: Usuario): Sesion {
  return {
    run: usuario.run,
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    correo: usuario.correo,
    tipoUsuario: usuario.tipoUsuario,
    direccion: usuario.direccion,
  }
}

export async function login(correo: string, password: string): Promise<Usuario> {
  const datos = await llamar<RespuestaLogin>(RUTA_USUARIOS + '/auth/login', {
    metodo: 'POST',
    cuerpo: { correo, password },
    conToken: false,
  })
  guardarTokens(datos)
  return datos.usuario
}

export function registrar(usuario: Usuario): Promise<Usuario> {
  return llamar<Usuario>(RUTA_USUARIOS + '/auth/register', {
    metodo: 'POST',
    cuerpo: usuario,
    conToken: false,
  })
}

export const listarUsuarios = () => llamar<Usuario[]>(RUTA_USUARIOS + '/usuarios')

export const crearUsuario = (usuario: Usuario) =>
  llamar<Usuario>(RUTA_USUARIOS + '/usuarios', { metodo: 'POST', cuerpo: usuario })

export const actualizarUsuario = (run: string, usuario: Usuario) =>
  llamar<Usuario>(RUTA_USUARIOS + '/usuarios/' + run, { metodo: 'PUT', cuerpo: usuario })

export const eliminarUsuarioApi = (run: string) =>
  llamar<void>(RUTA_USUARIOS + '/usuarios/' + run, { metodo: 'DELETE' })

export const listarProductos = () => llamar<Producto[]>(RUTA_CATALOGO + '/productos')

export const crearProducto = (producto: Producto) =>
  llamar<Producto>(RUTA_CATALOGO + '/productos', { metodo: 'POST', cuerpo: producto })

export const actualizarProducto = (codigo: string, producto: Producto) =>
  llamar<Producto>(RUTA_CATALOGO + '/productos/' + codigo, { metodo: 'PUT', cuerpo: producto })

export const eliminarProductoApi = (codigo: string) =>
  llamar<void>(RUTA_CATALOGO + '/productos/' + codigo, { metodo: 'DELETE' })

export const buscarCupon = (codigo: string) =>
  llamar<Cupon>(RUTA_CATALOGO + '/cupones/' + encodeURIComponent(codigo))

export const crearPedido = (peticion: PeticionPedido) =>
  llamar<Pedido>(RUTA_CATALOGO + '/pedidos', { metodo: 'POST', cuerpo: peticion })

export const listarMisPedidos = () => llamar<Pedido[]>(RUTA_CATALOGO + '/pedidos/mios')

export const listarTodosLosPedidos = () => llamar<Pedido[]>(RUTA_CATALOGO + '/pedidos')

export const cambiarEstadoPedido = (id: number, estado: string) =>
  llamar<Pedido>(RUTA_CATALOGO + '/pedidos/' + id + '/estado', { metodo: 'PATCH', cuerpo: { estado } })

export const cancelarMiPedido = (id: number) =>
  llamar<Pedido>(RUTA_CATALOGO + '/pedidos/' + id + '/cancelar', { metodo: 'PATCH' })
