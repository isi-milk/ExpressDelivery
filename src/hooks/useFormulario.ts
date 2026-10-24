import { useState } from 'react'
import type { Validador } from '../utils/validaciones'

type Errores<V> = Partial<Record<keyof V, string>>
type Validadores<V> = { [K in keyof V]?: Validador<V> }

export function useFormulario<V extends Record<string, string>>(
  inicial: V,
  validadores: Validadores<V>,
) {
  const [valores, setValores] = useState<V>(inicial)
  const [errores, setErrores] = useState<Errores<V>>({})
  const [validados, setValidados] = useState<Partial<Record<keyof V, boolean>>>({})

  function revisar(campo: keyof V, actuales: V): string {
    const validador = validadores[campo]
    const mensaje = validador ? validador(actuales[campo], actuales) : ''
    setErrores((e) => ({ ...e, [campo]: mensaje }))
    setValidados((v) => ({ ...v, [campo]: true }))
    return mensaje
  }

  function cambiar(campo: keyof V, valor: string, limpiar: (keyof V)[] = []) {
    const nuevos = { ...valores, [campo]: valor }
    for (const otro of limpiar) (nuevos as Record<keyof V, string>)[otro] = ''
    setValores(nuevos)
    revisar(campo, nuevos)
    if (limpiar.length > 0) {
      setErrores((e) => ({ ...e, ...Object.fromEntries(limpiar.map((o) => [o, ''])) }))
      setValidados((v) => ({ ...v, ...Object.fromEntries(limpiar.map((o) => [o, false])) }))
    }
  }

  function tocar(campo: keyof V) {
    revisar(campo, valores)
  }

  function setError(campo: keyof V, mensaje: string) {
    setErrores((e) => ({ ...e, [campo]: mensaje }))
    setValidados((v) => ({ ...v, [campo]: true }))
  }

  function validarTodo(extras: Errores<V> = {}): boolean {
    let ok = true
    const nuevosErrores: Errores<V> = {}
    const nuevosValidados: Partial<Record<keyof V, boolean>> = {}
    for (const campo of Object.keys(valores) as (keyof V)[]) {
      const validador = validadores[campo]
      const mensaje = extras[campo] || (validador ? validador(valores[campo], valores) : '')
      nuevosErrores[campo] = mensaje
      nuevosValidados[campo] = true
      if (mensaje !== '') ok = false
    }
    setErrores(nuevosErrores)
    setValidados(nuevosValidados)
    return ok
  }

  function reiniciar(nuevos: V = inicial) {
    setValores(nuevos)
    setErrores({})
    setValidados({})
  }

  return { valores, errores, validados, cambiar, tocar, setError, validarTodo, reiniciar }
}
