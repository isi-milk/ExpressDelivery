import { useContext } from 'react'
import {
  AuthCtx,
  AvisosCtx,
  CarritoCtx,
  ProductosCtx,
  UsuariosCtx,
} from '../context/contextos'

function exigir<T>(valor: T | null, nombre: string): T {
  if (valor === null) throw new Error(nombre + ' debe usarse dentro de su Provider')
  return valor
}

export const useAvisos = () => exigir(useContext(AvisosCtx), 'useAvisos')
export const useProductos = () => exigir(useContext(ProductosCtx), 'useProductos')
export const useUsuarios = () => exigir(useContext(UsuariosCtx), 'useUsuarios')
export const useAuth = () => exigir(useContext(AuthCtx), 'useAuth')
export const useCarrito = () => exigir(useContext(CarritoCtx), 'useCarrito')
