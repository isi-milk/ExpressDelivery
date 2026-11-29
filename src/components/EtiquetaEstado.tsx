import { ESTADOS_ENVIO } from '../data/datos'

export function EtiquetaEstado({ estado }: { estado: string }) {
  const clase = ESTADOS_ENVIO.find((e) => e.estado === estado)?.clase ?? 'solicitado'
  return <span className={'badge-estado ' + clase}>{estado}</span>
}
