import { createContext } from 'react'
import type {
  Cupon,
  LineaCarrito,
  Producto,
  Sesion,
  TipoAviso,
  Usuario,
} from '../types'

export interface AvisosContexto {
  mostrarAviso: (mensaje: string, tipo: TipoAviso) => void
}

export interface ProductosContexto {
  productos: Producto[]
  cargando: boolean
  buscarProducto: (codigo: string) => Producto | undefined
  guardarProducto: (producto: Producto, esEdicion: boolean, codigoOriginal: string) => Promise<void>
  eliminarProducto: (codigo: string) => Promise<void>
  recargar: () => Promise<void>
}

export interface UsuariosContexto {
  usuarios: Usuario[]
  cargando: boolean
  buscarUsuario: (run: string) => Usuario | undefined
  guardarUsuario: (usuario: Usuario, esEdicion: boolean, runOriginal: string) => Promise<void>
  eliminarUsuario: (run: string) => Promise<void>
}

export interface AuthContexto {
  sesion: Sesion | null
  iniciarSesion: (correo: string, password: string) => Promise<Sesion>
  cerrarSesion: () => void
}

export interface CarritoContexto {
  lineas: LineaCarrito[]
  unidades: number
  subtotal: number
  descuento: number
  total: number
  cupon: Cupon | null
  agregar: (codigo: string, cantidad: number) => boolean
  cambiarCantidad: (codigo: string, nuevaCantidad: number) => void
  quitar: (codigo: string) => void
  vaciar: () => void
  aplicarCupon: (codigo: string) => Promise<boolean>
}

export const AvisosCtx = createContext<AvisosContexto | null>(null)
export const ProductosCtx = createContext<ProductosContexto | null>(null)
export const UsuariosCtx = createContext<UsuariosContexto | null>(null)
export const AuthCtx = createContext<AuthContexto | null>(null)
export const CarritoCtx = createContext<CarritoContexto | null>(null)
