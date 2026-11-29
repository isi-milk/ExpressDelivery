import { CLAVE_TOKENS, borrarDeStorage, escribirEnStorage, leerDeStorage } from '../utils/storage'

export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '')
export const RUTA_USUARIOS = '/api/a7f3'
export const RUTA_CATALOGO = '/api/c91e'

export interface Tokens {
  token: string
  refreshToken: string
}

export class ErrorApi extends Error {
  estado: number
  campos: Record<string, string>

  constructor(estado: number, mensaje: string, campos: Record<string, string> = {}) {
    super(mensaje)
    this.estado = estado
    this.campos = campos
  }
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  cuerpo?: unknown
  conToken?: boolean
}

let alExpirar: (() => void) | null = null
let renovacion: Promise<boolean> | null = null

export function registrarAlExpirar(accion: (() => void) | null) {
  alExpirar = accion
}

export function leerTokens(): Tokens | null {
  return leerDeStorage<Tokens | null>(CLAVE_TOKENS, null)
}

export function guardarTokens(tokens: Tokens) {
  escribirEnStorage(CLAVE_TOKENS, { token: tokens.token, refreshToken: tokens.refreshToken })
}

export function borrarTokens() {
  borrarDeStorage(CLAVE_TOKENS)
}

async function enviar(ruta: string, opciones: Opciones, token: string | null): Promise<Response> {
  const cabeceras: Record<string, string> = {}
  if (opciones.cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
  if (token) cabeceras['Authorization'] = 'Bearer ' + token
  try {
    return await fetch(API_URL + ruta, {
      method: opciones.metodo ?? 'GET',
      headers: cabeceras,
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
    })
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Intenta nuevamente.')
  }
}

async function renovar(): Promise<boolean> {
  const tokens = leerTokens()
  if (!tokens) return false
  try {
    const respuesta = await enviar(
      RUTA_USUARIOS + '/auth/refresh',
      { metodo: 'POST', cuerpo: { refreshToken: tokens.refreshToken } },
      null,
    )
    if (!respuesta.ok) return false
    guardarTokens((await respuesta.json()) as Tokens)
    return true
  } catch {
    return false
  }
}

function renovarUnaVez(): Promise<boolean> {
  if (!renovacion) {
    renovacion = renovar().finally(() => {
      renovacion = null
    })
  }
  return renovacion
}

async function leerError(respuesta: Response): Promise<ErrorApi> {
  let mensaje = 'Ocurrio un error inesperado (' + respuesta.status + ').'
  let campos: Record<string, string> = {}
  try {
    const cuerpo = (await respuesta.json()) as { error?: string; campos?: Record<string, string> }
    if (cuerpo.error) mensaje = cuerpo.error
    if (cuerpo.campos) campos = cuerpo.campos
  } catch {
    mensaje = 'Ocurrio un error inesperado (' + respuesta.status + ').'
  }
  return new ErrorApi(respuesta.status, mensaje, campos)
}

export async function llamar<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const conToken = opciones.conToken !== false
  let tokens = conToken ? leerTokens() : null
  let respuesta = await enviar(ruta, opciones, tokens ? tokens.token : null)

  if (respuesta.status === 401 && conToken && tokens) {
    if (await renovarUnaVez()) {
      tokens = leerTokens()
      respuesta = await enviar(ruta, opciones, tokens ? tokens.token : null)
    }
    if (respuesta.status === 401) {
      borrarTokens()
      if (alExpirar) alExpirar()
      throw new ErrorApi(401, 'Tu sesion expiro. Inicia sesion nuevamente.')
    }
  }

  if (!respuesta.ok) throw await leerError(respuesta)
  if (respuesta.status === 204) return undefined as T
  return (await respuesta.json()) as T
}

export function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrio un error inesperado.'
}
