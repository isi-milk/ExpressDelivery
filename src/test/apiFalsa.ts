import { vi } from 'vitest'
import type { Cupon, Pedido, Producto, Usuario } from '../types'
import { CUPONES, PRODUCTOS, USUARIOS } from './semillas'

interface Estado {
  productos: Producto[]
  usuarios: Usuario[]
  cupones: Cupon[]
  pedidos: Pedido[]
  siguientePedido: number
  llamadas: { metodo: string; ruta: string }[]
  caido: boolean
  expirarAcceso: boolean
}

function nuevoEstado(): Estado {
  return {
    productos: PRODUCTOS.map((p) => ({ ...p })),
    usuarios: USUARIOS.map((u) => ({ ...u })),
    cupones: CUPONES.map((c) => ({ ...c })),
    pedidos: [],
    siguientePedido: 1,
    llamadas: [],
    caido: false,
    expirarAcceso: false,
  }
}

export let api: Estado = nuevoEstado()

export function reiniciarApi() {
  api = nuevoEstado()
}

function json(estado: number, cuerpo?: unknown): Response {
  if (cuerpo === undefined) return new Response(null, { status: estado })
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } })
}

function publico(u: Usuario): Usuario {
  return { ...u, password: undefined }
}

function tokensDe(u: Usuario) {
  return {
    token: 'acceso-' + u.run,
    refreshToken: 'refresco-' + u.run,
    expiraEn: 900,
    usuario: publico(u),
  }
}

function usuarioDeToken(cabecera: string | null): Usuario | null {
  if (!cabecera || !cabecera.startsWith('Bearer acceso-')) return null
  if (api.expirarAcceso) return null
  const run = cabecera.slice('Bearer acceso-'.length)
  return api.usuarios.find((u) => u.run === run) ?? null
}

function sinPermiso() {
  return json(403, { estado: 403, error: 'Tu perfil no tiene permisos para esta accion.' })
}

function sinSesion() {
  return json(401, { estado: 401, error: 'Debes iniciar sesion para usar este recurso.' })
}

export async function manejar(url: string, init: RequestInit = {}): Promise<Response> {
  const metodo = (init.method ?? 'GET').toUpperCase()
  const ruta = url.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api\/(a7f3|c91e)/, '')
  const esUsuarios = url.includes('/api/a7f3')
  api.llamadas.push({ metodo, ruta: (esUsuarios ? 'a7f3' : 'c91e') + ruta })
  if (api.caido) throw new TypeError('fetch fallo')
  const cuerpo = init.body ? JSON.parse(init.body as string) : undefined
  const cabecera = (init.headers as Record<string, string> | undefined)?.Authorization ?? null
  const yo = usuarioDeToken(cabecera)
  const conToken = cabecera !== null

  if (esUsuarios) {
    if (metodo === 'POST' && ruta === '/auth/login') {
      const u = api.usuarios.find(
        (x) => x.correo.toLowerCase() === String(cuerpo.correo).toLowerCase() && x.password === cuerpo.password,
      )
      return u ? json(200, tokensDe(u)) : json(401, { estado: 401, error: 'El correo o la contrasena no son correctos.' })
    }
    if (metodo === 'POST' && ruta === '/auth/register') {
      if (api.usuarios.some((u) => u.run === cuerpo.run)) {
        return json(409, { estado: 409, error: 'Ya existe un usuario registrado con este RUN.', campos: { run: 'Ya existe un usuario registrado con este RUN.' } })
      }
      if (api.usuarios.some((u) => u.correo === cuerpo.correo)) {
        return json(409, { estado: 409, error: 'Ya existe un usuario registrado con este correo.', campos: { correo: 'Ya existe un usuario registrado con este correo.' } })
      }
      const nuevo: Usuario = { ...cuerpo, tipoUsuario: 'Cliente' }
      api.usuarios.push(nuevo)
      return json(201, publico(nuevo))
    }
    if (metodo === 'POST' && ruta === '/auth/refresh') {
      if (!String(cuerpo.refreshToken).startsWith('refresco-')) {
        return json(401, { estado: 401, error: 'La sesion expiro. Inicia sesion nuevamente.' })
      }
      const run = String(cuerpo.refreshToken).slice('refresco-'.length)
      const u = api.usuarios.find((x) => x.run === run)
      if (!u) return json(401, { estado: 401, error: 'El usuario de la sesion ya no existe.' })
      api.expirarAcceso = false
      return json(200, tokensDe(u))
    }
    if (!yo) return sinSesion()
    if (yo.tipoUsuario !== 'Administrador') return sinPermiso()
    if (ruta === '/usuarios' && metodo === 'GET') return json(200, api.usuarios.map(publico))
    if (ruta === '/usuarios' && metodo === 'POST') {
      if (api.usuarios.some((u) => u.run === cuerpo.run)) {
        return json(409, { estado: 409, error: 'Ya existe un usuario registrado con este RUN.', campos: { run: 'Ya existe un usuario registrado con este RUN.' } })
      }
      const nuevo: Usuario = { ...cuerpo, password: cuerpo.password ?? 'clave1' }
      api.usuarios.push(nuevo)
      return json(201, publico(nuevo))
    }
    const run = ruta.replace('/usuarios/', '')
    const indice = api.usuarios.findIndex((u) => u.run === run)
    if (indice < 0) return json(404, { estado: 404, error: 'No existe un usuario con RUN ' + run })
    if (metodo === 'PUT') {
      api.usuarios[indice] = { ...api.usuarios[indice], ...cuerpo, password: cuerpo.password ?? api.usuarios[indice].password }
      return json(200, publico(api.usuarios[indice]))
    }
    if (metodo === 'DELETE') {
      api.usuarios.splice(indice, 1)
      return json(204)
    }
    return json(404, { estado: 404, error: 'Ruta no encontrada' })
  }

  if (conToken && !yo) return sinSesion()
  const esPersonal = yo?.tipoUsuario === 'Administrador' || yo?.tipoUsuario === 'Vendedor'

  if (ruta === '/productos' && metodo === 'GET') return json(200, api.productos)
  if (ruta.startsWith('/productos/')) {
    const codigo = ruta.replace('/productos/', '')
    const indice = api.productos.findIndex((p) => p.codigo === codigo)
    if (metodo === 'GET') {
      return indice < 0 ? json(404, { estado: 404, error: 'No existe un producto con codigo ' + codigo }) : json(200, api.productos[indice])
    }
    if (!yo) return sinSesion()
    if (!esPersonal) return sinPermiso()
    if (indice < 0) return json(404, { estado: 404, error: 'No existe un producto con codigo ' + codigo })
    if (metodo === 'PUT') {
      api.productos[indice] = { ...cuerpo }
      return json(200, api.productos[indice])
    }
    if (metodo === 'DELETE') {
      api.productos.splice(indice, 1)
      return json(204)
    }
  }
  if (ruta === '/productos' && metodo === 'POST') {
    if (!yo) return sinSesion()
    if (!esPersonal) return sinPermiso()
    if (api.productos.some((p) => p.codigo === cuerpo.codigo)) {
      return json(409, { estado: 409, error: 'Ya existe un producto con este codigo.', campos: { codigo: 'Ya existe un producto con este codigo.' } })
    }
    api.productos.push({ ...cuerpo })
    return json(201, cuerpo)
  }

  if (!yo) return sinSesion()

  if (ruta.startsWith('/cupones/') && metodo === 'GET') {
    const codigo = decodeURIComponent(ruta.replace('/cupones/', '')).toUpperCase()
    const cupon = api.cupones.find((c) => c.codigo === codigo)
    return cupon ? json(200, cupon) : json(404, { estado: 404, error: 'El cupon ' + codigo + ' no existe.' })
  }

  if (ruta === '/pedidos' && metodo === 'POST') {
    let subtotal = 0
    const lineas = []
    for (const item of cuerpo.items) {
      const producto = api.productos.find((p) => p.codigo === item.codigoProducto)
      if (!producto) return json(404, { estado: 404, error: 'No existe el producto ' + item.codigoProducto })
      if (producto.stock < item.cantidad) {
        return json(409, { estado: 409, error: 'No hay stock suficiente de ' + producto.nombre + '.' })
      }
      producto.stock -= item.cantidad
      lineas.push({ codigoProducto: producto.codigo, nombreProducto: producto.nombre, precioUnitario: producto.precio, cantidad: item.cantidad })
      subtotal += producto.precio * item.cantidad
    }
    const cupon = cuerpo.cupon ? api.cupones.find((c) => c.codigo === cuerpo.cupon) : undefined
    const descuento = cupon ? Math.round(subtotal * cupon.descuento) : 0
    const pedido: Pedido = {
      id: api.siguientePedido++,
      runCliente: yo.run,
      nombreCliente: yo.nombre,
      direccion: cuerpo.direccion,
      fecha: '2026-11-20T10:00:00',
      estado: 'Solicitado',
      cupon: cupon ? cupon.codigo : null,
      subtotal,
      descuento,
      total: subtotal - descuento,
      lineas,
    }
    api.pedidos.push(pedido)
    return json(201, pedido)
  }
  if (ruta === '/pedidos/mios' && metodo === 'GET') return json(200, api.pedidos.filter((p) => p.runCliente === yo.run))
  if (ruta === '/pedidos' && metodo === 'GET') return esPersonal ? json(200, api.pedidos) : sinPermiso()
  const coincidencia = ruta.match(/^\/pedidos\/(\d+)\/(estado|cancelar)$/)
  if (coincidencia && metodo === 'PATCH') {
    const pedido = api.pedidos.find((p) => p.id === Number(coincidencia[1]))
    if (!pedido) return json(404, { estado: 404, error: 'No existe el pedido ' + coincidencia[1] })
    if (coincidencia[2] === 'estado') {
      if (!esPersonal) return sinPermiso()
      pedido.estado = cuerpo.estado
    } else {
      if (pedido.runCliente !== yo.run) return json(404, { estado: 404, error: 'No existe el pedido ' + coincidencia[1] })
      if (pedido.estado !== 'Solicitado') return json(409, { estado: 409, error: 'Solo se pueden cancelar pedidos en estado Solicitado.' })
      pedido.estado = 'Cancelado'
    }
    return json(200, pedido)
  }
  return json(404, { estado: 404, error: 'Ruta no encontrada' })
}

export function instalarApiFalsa() {
  reiniciarApi()
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => manejar(String(url), init))
}
