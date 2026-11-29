import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIAS } from '../data/datos'
import { useProductos } from '../hooks/useContextos'
import { useFormulario } from '../hooks/useFormulario'
import type { Producto } from '../types'
import { ErrorApi, mensajeDe } from '../services/api'
import { validarEntero, validarPrecio, validarSeleccion, validarTexto } from '../utils/validaciones'
import { Campo } from './Campo'
import { ResultadoForm, type Resultado } from './ResultadoForm'

interface Props {

  productoInicial?: Producto

  soloLectura?: boolean
}

export function FormularioProducto({ productoInicial, soloLectura = false }: Props) {
  const { guardarProducto } = useProductos()
  const [codigoOriginal, setCodigoOriginal] = useState(productoInicial?.codigo ?? '')
  const [resultado, setResultado] = useState<Resultado | null>(
    soloLectura
      ? { tipo: 'error', mensaje: 'Tu perfil de Vendedor permite ver el detalle, pero no modificar el producto.' }
      : null,
  )
  const [guardando, setGuardando] = useState(false)
  const modoEdicion = productoInicial !== undefined

  const f = useFormulario(
    {
      codigo: productoInicial?.codigo ?? '',
      nombre: productoInicial?.nombre ?? '',
      descripcion: productoInicial?.descripcion ?? '',
      precio: productoInicial ? String(productoInicial.precio) : '',
      stock: productoInicial ? String(productoInicial.stock) : '',
      stockCritico: productoInicial ? String(productoInicial.stockCritico) : '',
      categoria: productoInicial?.categoria ?? '',
    },
    {
      codigo: (v) => validarTexto(v, 'codigo', true, 3, 0),
      nombre: (v) => validarTexto(v, 'nombre', true, 0, 100),
      descripcion: (v) => validarTexto(v, 'descripcion', false, 0, 500),
      precio: validarPrecio,
      stock: (v) => validarEntero(v, 'stock', true),
      stockCritico: (v) => validarEntero(v, 'stock critico', false),
      categoria: (v) => validarSeleccion(v, 'una categoria'),
    },
  )

  type Campos = keyof typeof f.valores
  const campo = (nombre: Campos) => ({
    valor: f.valores[nombre],
    error: f.errores[nombre],
    validado: f.validados[nombre],
    deshabilitado: soloLectura,
    onChange: (v: string) => f.cambiar(nombre, v),
    onBlur: () => f.tocar(nombre),
  })

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (soloLectura) return
    const v = f.valores
    const extras: Parameters<typeof f.validarTodo>[0] = {}
    if (v.stockCritico.trim() !== '' && v.stock.trim() !== '' && Number(v.stockCritico) > Number(v.stock)) {
      extras.stockCritico = 'El stock critico no puede ser mayor que el stock actual.'
    }
    if (!f.validarTodo(extras)) {
      setResultado({ tipo: 'error', mensaje: 'Revisa los campos marcados en rojo antes de guardar.' })
      return
    }

    const producto: Producto = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim(),
      precio: Number(v.precio),
      stock: Number(v.stock),
      stockCritico: v.stockCritico.trim() === '' ? 0 : Number(v.stockCritico),
      categoria: v.categoria as Producto['categoria'],

      imagen: productoInicial?.imagen ?? '/assets/img/generico.png',
    }
    setGuardando(true)
    try {
      await guardarProducto(producto, modoEdicion, codigoOriginal)
    } catch (error) {
      if (error instanceof ErrorApi && error.campos.codigo) f.setError('codigo', error.campos.codigo)
      setResultado({ tipo: 'error', mensaje: mensajeDe(error) })
      return
    } finally {
      setGuardando(false)
    }

    let aviso = 'El producto ' + producto.nombre + ' fue guardado correctamente.'
    if (producto.stockCritico > 0 && producto.stock <= producto.stockCritico) {
      aviso += ' ATENCION: el stock (' + producto.stock + ') esta en o bajo el nivel critico (' + producto.stockCritico + ').'
    }
    setResultado({ tipo: 'exito', mensaje: aviso })
    if (modoEdicion) {
      setCodigoOriginal(producto.codigo)
    } else {
      f.reiniciar()
    }
  }

  return (
    <form id="form-producto" noValidate onSubmit={enviar}>
      <div className="row">
        <Campo
          id="codigo"
          etiqueta="Codigo del producto"
          obligatorio
          placeholder="SE006"
          autoComplete="off"
          col="col-12 col-md-4 mb-3"
          ayuda="Minimo 3 caracteres. Debe ser unico."
          {...campo('codigo')}
        />
        <Campo
          id="nombre"
          etiqueta="Nombre"
          obligatorio
          maxLength={100}
          contador
          col="col-12 col-md-8 mb-3"
          {...campo('nombre')}
        />
        <Campo
          id="descripcion"
          tipo="textarea"
          etiqueta="Descripcion"
          rows={4}
          maxLength={500}
          contador
          col="col-12 mb-3"
          ayuda="Campo opcional, maximo 500 caracteres."
          {...campo('descripcion')}
        />
        <Campo
          id="precio"
          tipo="number"
          etiqueta="Precio"
          obligatorio
          min={0}
          step="0.01"
          col="col-12 col-md-4 mb-3"
          ayuda={
            f.valores.precio.trim() === '0'
              ? 'Precio 0: este producto se publicara como GRATIS.'
              : 'Puede tener decimales. Usa 0 para un producto gratis.'
          }
          {...campo('precio')}
        />
        <Campo
          id="stock"
          tipo="number"
          etiqueta="Stock"
          obligatorio
          min={0}
          step={1}
          col="col-12 col-md-4 mb-3"
          ayuda="Solo numeros enteros, minimo 0."
          {...campo('stock')}
        />
        <Campo
          id="stockCritico"
          tipo="number"
          etiqueta="Stock critico"
          min={0}
          step={1}
          col="col-12 col-md-4 mb-3"
          ayuda="Opcional. Alerta cuando el stock llegue a este valor."
          {...campo('stockCritico')}
        />
        <Campo
          id="categoria"
          tipo="select"
          etiqueta="Categoria"
          obligatorio
          col="col-12 col-md-6 mb-3"
          textoOpcionVacia="-- Seleccione la categoria --"
          opciones={CATEGORIAS.map((c) => ({ valor: c.codigo, etiqueta: c.nombre }))}
          {...campo('categoria')}
        />
        <div className="col-12 col-md-6 mb-3">
          <label className="form-label" htmlFor="imagen">Imagen</label>
          <input type="file" className="form-control" id="imagen" name="imagen" accept="image/*" disabled={soloLectura} />
          <span className="mensaje-ayuda">Campo opcional. En esta entrega se usa una imagen por defecto.</span>
        </div>
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-ed" disabled={soloLectura || guardando}>Guardar producto</button>
        <Link to="/admin/productos" className="btn btn-ed-outline">Cancelar</Link>
      </div>
      <ResultadoForm resultado={resultado} />
    </form>
  )
}
