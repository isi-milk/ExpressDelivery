export const CLAVE_PRODUCTOS = 'ed_productos'
export const CLAVE_USUARIOS = 'ed_usuarios'
export const CLAVE_CARRITO = 'ed_carrito'
export const CLAVE_SESION = 'ed_sesion'

export function leerDeStorage<T>(clave: string, valorPorDefecto: T): T {
  try {
    const texto = localStorage.getItem(clave)
    if (texto === null) return valorPorDefecto
    return JSON.parse(texto) as T
  } catch (error) {
    console.error('No se pudo leer la clave ' + clave, error)
    return valorPorDefecto
  }
}

export function escribirEnStorage<T>(clave: string, valor: T): boolean {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
    return true
  } catch (error) {
    console.error('No se pudo guardar la clave ' + clave, error)
    return false
  }
}

export function borrarDeStorage(clave: string): void {
  try {
    localStorage.removeItem(clave)
  } catch (error) {
    console.error('No se pudo borrar la clave ' + clave, error)
  }
}
