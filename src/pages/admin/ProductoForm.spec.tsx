import { ProductoEditar, ProductoNuevo } from './ProductoForm'
import { fireEvent, renderConApp, screen, SESION_ADMIN, SESION_VENDEDOR } from '../../test/utils'

const escribir = (etiqueta: RegExp | string, valor: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
const enviar = () => fireEvent.submit(document.getElementById('form-producto')!)

function llenarValido(codigo = 'TST100') {
  escribir(/Codigo del producto/, codigo)
  escribir(/^Nombre/, 'Servicio de prueba')
  escribir(/^Precio/, '2500')
  escribir(/^Stock \*/, '10')
  escribir(/Stock critico/, '2')
  escribir(/^Categoria/, 'SERVICIO')
}

describe('Formulario de producto', () => {
  beforeEach(() => localStorage.clear())

  describe('nuevo', () => {
    it('valida los campos obligatorios', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      enviar()
      expect(screen.getByText('El campo codigo es obligatorio.')).toBeTruthy()
      expect(screen.getByText('El precio es obligatorio.')).toBeTruthy()
      expect(screen.getByText('Debes seleccionar una categoria.')).toBeTruthy()
    })

    it('rechaza un codigo repetido (sin importar mayusculas)', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      llenarValido('se001')
      enviar()
      expect(screen.getByText('Ya existe un producto con este codigo.')).toBeTruthy()
    })

    it('el stock critico no puede superar al stock', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      llenarValido()
      escribir(/Stock critico/, '50')
      enviar()
      expect(screen.getByText(/no puede ser mayor que el stock actual/)).toBeTruthy()
    })

    it('el stock debe ser entero', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      escribir(/^Stock \*/, '2.5')
      expect(screen.getByText(/numero entero/)).toBeTruthy()
    })

    it('avisa cuando el precio es 0 (producto gratis)', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      escribir(/^Precio/, '0')
      expect(screen.getByText(/se publicara como GRATIS/)).toBeTruthy()
    })

    it('guarda el producto en mayusculas con imagen generica y limpia el formulario', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      llenarValido('tst100')
      enviar()
      expect(screen.getByText(/Servicio de prueba fue guardado correctamente/)).toBeTruthy()
      const guardado = JSON.parse(localStorage.getItem('ed_productos')!).find((p: { codigo: string }) => p.codigo === 'TST100')
      expect(guardado.precio).toBe(2500)
      expect(guardado.imagen).toBe('/assets/img/generico.png')
      expect((screen.getByLabelText(/Codigo del producto/) as HTMLInputElement).value).toBe('')
    })

    it('advierte si el producto queda en stock critico', () => {
      renderConApp(<ProductoNuevo />, { sesion: SESION_ADMIN })
      llenarValido()
      escribir(/^Stock \*/, '2')
      enviar()
      expect(screen.getByText(/ATENCION: el stock \(2\)/)).toBeTruthy()
    })
  })

  describe('editar', () => {
    const editar = (codigo: string, sesion = SESION_ADMIN) =>
      renderConApp(<ProductoEditar />, { ruta: '/admin/productos/' + codigo, patron: '/admin/productos/:codigo', sesion })

    it('carga los datos del producto de la URL', () => {
      editar('SE002')
      expect(screen.getByText('Editar producto SE002')).toBeTruthy()
      expect((screen.getByLabelText(/^Nombre/) as HTMLInputElement).value).toBe('Envio expres')
      expect((screen.getByLabelText(/^Precio/) as HTMLInputElement).value).toBe('10000')
    })

    it('guarda los cambios conservando la imagen original', () => {
      editar('SE002')
      escribir(/^Nombre/, 'Envio expres PLUS')
      enviar()
      const p = JSON.parse(localStorage.getItem('ed_productos')!).find((x: { codigo: string }) => x.codigo === 'SE002')
      expect(p.nombre).toBe('Envio expres PLUS')
      expect(p.imagen).toBe('/assets/img/envio-expres.png')
    })

    it('permite cambiar el codigo y sigue mostrando el formulario', () => {
      editar('SE002')
      escribir(/Codigo del producto/, 'SE999')
      enviar()
      expect(screen.getByText(/fue guardado correctamente/)).toBeTruthy()
      const codigos = JSON.parse(localStorage.getItem('ed_productos')!).map((x: { codigo: string }) => x.codigo)
      expect(codigos).toContain('SE999')
      expect(codigos).not.toContain('SE002')
    })

    it('si el producto no existe muestra un aviso', () => {
      editar('NOPE')
      expect(screen.getByText(/No encontramos el producto solicitado/)).toBeTruthy()
    })

    it('el vendedor ve el detalle con todo deshabilitado y no puede guardar', () => {
      editar('SE002', SESION_VENDEDOR)
      expect((screen.getByLabelText(/^Nombre/) as HTMLInputElement).disabled).toBe(true)
      expect((screen.getByRole('button', { name: 'Guardar producto' }) as HTMLButtonElement).disabled).toBe(true)
      expect(screen.getByText(/permite ver el detalle, pero no modificar/)).toBeTruthy()
      enviar()
      expect(JSON.parse(localStorage.getItem('ed_productos') ?? '[]').length).toBeLessThanOrEqual(12)
    })
  })
})
