import { useState, type ReactNode } from 'react'
import { PRODUCTOS } from '../data/datos'
import type { Producto } from '../types'
import { CLAVE_PRODUCTOS, escribirEnStorage, leerDeStorage } from '../utils/storage'
import { ProductosCtx } from './contextos'

function cargarProductos(): Producto[] {
  const guardados = leerDeStorage<Producto[] | null>(CLAVE_PRODUCTOS, null)
  if (guardados === null) {
    escribirEnStorage(CLAVE_PRODUCTOS, PRODUCTOS)
    return PRODUCTOS.slice()
  }
  return guardados
}

export function ProductosProvider({ children }: { children: ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>(cargarProductos)

  function actualizar(lista: Producto[]) {
    setProductos(lista)
    escribirEnStorage(CLAVE_PRODUCTOS, lista)
  }

  function buscarProducto(codigo: string) {
    return productos.find((p) => p.codigo === codigo)
  }

  function guardarProducto(producto: Producto, esEdicion: boolean, codigoOriginal: string) {
    if (esEdicion) {
      actualizar(productos.map((p) => (p.codigo === codigoOriginal ? producto : p)))
    } else {
      actualizar([...productos, producto])
    }
  }

  function eliminarProducto(codigo: string) {
    actualizar(productos.filter((p) => p.codigo !== codigo))
  }

  return (
    <ProductosCtx.Provider
      value={{ productos, buscarProducto, guardarProducto, eliminarProducto }}
    >
      {children}
    </ProductosCtx.Provider>
  )
}
