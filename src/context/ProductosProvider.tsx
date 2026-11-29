import { useEffect, useState, type ReactNode } from 'react'
import {
  actualizarProducto,
  crearProducto,
  eliminarProductoApi,
  listarProductos,
} from '../services/servicios'
import type { Producto } from '../types'
import { ProductosCtx } from './contextos'

export function ProductosProvider({ children }: { children: ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>([])
  const [cargando, setCargando] = useState(true)

  async function recargar() {
    try {
      setProductos(await listarProductos())
    } catch (error) {
      console.error('No se pudo cargar el catalogo', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true
    listarProductos()
      .then((lista) => {
        if (activo) setProductos(lista)
      })
      .catch((error) => console.error('No se pudo cargar el catalogo', error))
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  function buscarProducto(codigo: string) {
    return productos.find((p) => p.codigo === codigo)
  }

  async function guardarProducto(producto: Producto, esEdicion: boolean, codigoOriginal: string) {
    if (esEdicion) {
      const guardado = await actualizarProducto(codigoOriginal, producto)
      setProductos(productos.map((p) => (p.codigo === codigoOriginal ? guardado : p)))
    } else {
      const guardado = await crearProducto(producto)
      setProductos([...productos, guardado])
    }
  }

  async function eliminarProducto(codigo: string) {
    await eliminarProductoApi(codigo)
    setProductos(productos.filter((p) => p.codigo !== codigo))
  }

  return (
    <ProductosCtx.Provider
      value={{ productos, cargando, buscarProducto, guardarProducto, eliminarProducto, recargar }}
    >
      {children}
    </ProductosCtx.Provider>
  )
}
