export function formatearPrecio(valor: number): string {
  if (valor === 0) return 'GRATIS'
  return '$' + valor.toLocaleString('es-CL')
}
