import { useState, type ReactNode } from 'react'
import { CUPONES } from '../data/datos'
import { useAvisos, useProductos } from '../hooks/useContextos'
import type { Cupon, ItemCarrito, LineaCarrito } from '../types'
import { CLAVE_CARRITO, escribirEnStorage, leerDeStorage } from '../utils/storage'
import { CarritoCtx } from './contextos'

export function CarritoProvider({ children }: { children: ReactNode }) {
  const { productos, buscarProducto } = useProductos()
  const { mostrarAviso } = useAvisos()
  const [items, setItems] = useState<ItemCarrito[]>(() =>
    leerDeStorage<ItemCarrito[]>(CLAVE_CARRITO, []),
  )
  const [cupon, setCupon] = useState<Cupon | null>(null)

  function guardar(nuevos: ItemCarrito[]) {
    setItems(nuevos)
    escribirEnStorage(CLAVE_CARRITO, nuevos)
  }

  const lineas: LineaCarrito[] = items.flatMap((item) => {
    const producto = productos.find((p) => p.codigo === item.codigo)
    if (!producto) return []
    return [{ ...producto, cantidad: item.cantidad, subtotal: producto.precio * item.cantidad }]
  })

  const unidades = items.reduce((suma, item) => suma + item.cantidad, 0)
  const subtotal = lineas.reduce((suma, linea) => suma + linea.subtotal, 0)
  const descuento = cupon ? subtotal * cupon.descuento : 0
  const total = subtotal - descuento

  function agregar(codigo: string, cantidad: number): boolean {
    const cant = Number(cantidad) || 1
    const producto = buscarProducto(codigo)
    if (!producto) {
      mostrarAviso('No encontramos el producto solicitado.', 'danger')
      return false
    }
    if (producto.stock === 0) {
      mostrarAviso(
        'El producto ' + producto.nombre + ' esta sin stock. Puedes escribirnos por el formulario de contacto para cotizarlo.',
        'warning',
      )
      return false
    }
    const linea = items.find((item) => item.codigo === codigo)
    const cantidadActual = linea ? linea.cantidad : 0
    const cantidadFinal = cantidadActual + cant
    if (cantidadFinal > producto.stock) {
      mostrarAviso(
        'Solo quedan ' + producto.stock + ' unidades de ' + producto.nombre + '. Ya tienes ' + cantidadActual + ' en el carrito.',
        'warning',
      )
      return false
    }
    if (linea) {
      guardar(items.map((item) => (item.codigo === codigo ? { ...item, cantidad: cantidadFinal } : item)))
    } else {
      guardar([...items, { codigo, cantidad: cant }])
    }
    mostrarAviso(producto.nombre + ' se agrego al carrito.', 'success')
    return true
  }

  function quitar(codigo: string) {
    guardar(items.filter((item) => item.codigo !== codigo))
  }

  function cambiarCantidad(codigo: string, nuevaCantidad: number) {
    const cant = Number(nuevaCantidad)
    if (!items.some((item) => item.codigo === codigo)) return
    if (cant < 1 || isNaN(cant)) {
      quitar(codigo)
      return
    }
    const producto = buscarProducto(codigo)
    let final = cant
    if (producto && cant > producto.stock) {
      mostrarAviso('Stock maximo disponible: ' + producto.stock + ' unidades.', 'warning')
      final = producto.stock
    }
    guardar(items.map((item) => (item.codigo === codigo ? { ...item, cantidad: final } : item)))
  }

  function vaciar() {
    guardar([])
    setCupon(null)
  }

  function aplicarCupon(codigoCupon: string): boolean {
    const encontrado = CUPONES.find((c) => c.codigo === codigoCupon.trim().toUpperCase())
    if (!encontrado) {
      mostrarAviso('El cupon ingresado no es valido.', 'danger')
      return false
    }
    if (subtotal === 0) {
      mostrarAviso('Agrega productos antes de aplicar un cupon.', 'warning')
      return false
    }
    setCupon(encontrado)
    mostrarAviso('Cupon aplicado: ' + encontrado.descripcion, 'success')
    return true
  }

  return (
    <CarritoCtx.Provider
      value={{ lineas, unidades, subtotal, descuento, total, cupon, agregar, cambiarCantidad, quitar, vaciar, aplicarCupon }}
    >
      {children}
    </CarritoCtx.Provider>
  )
}
