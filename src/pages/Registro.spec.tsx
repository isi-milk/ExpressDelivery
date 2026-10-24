import { Registro } from './Registro'
import { fireEvent, renderConApp, screen } from '../test/utils'

const escribir = (etiqueta: RegExp | string, valor: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
const enviar = () => fireEvent.submit(document.getElementById('form-usuario')!)

function llenarValido(run = '123456785', correo = 'luis@gmail.com') {
  escribir('RUN *', run)
  escribir(/^Correo/, correo)
  escribir(/^Nombre/, 'Luis')
  escribir(/^Apellidos/, 'Perez Soto')
  escribir(/^Contrasena/, 'abcd')
  escribir(/Confirmar contrasena/, 'abcd')
  escribir(/^Region/, 'Region de Coquimbo')
  escribir(/^Comuna/, 'Ovalle')
  escribir(/^Direccion/, 'Av. Siempre Viva 1')
}

describe('Registro / FormularioUsuario (publico)', () => {
  beforeEach(() => localStorage.clear())

  it('si se envia vacio marca todos los campos obligatorios', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    enviar()
    expect(screen.getByText('El RUN es obligatorio.')).toBeTruthy()
    expect(screen.getByText('Debes seleccionar una region.')).toBeTruthy()
    expect(screen.getByText(/Revisa los campos marcados en rojo/)).toBeTruthy()
  })

  it('normaliza el RUN: mayusculas y sin puntos ni guion', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    escribir('RUN *', '12.345.678-5')
    expect((screen.getByLabelText('RUN *') as HTMLInputElement).value).toBe('123456785')
  })

  it('la comuna esta deshabilitada hasta elegir region y se vacia al cambiarla', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    const comuna = screen.getByLabelText(/^Comuna/) as HTMLSelectElement
    expect(comuna.disabled).toBe(true)
    escribir(/^Region/, 'Region de Valparaiso')
    expect(comuna.disabled).toBe(false)
    expect(comuna.options.length).toBe(8)
    escribir(/^Comuna/, 'Quilpue')
    escribir(/^Region/, 'Region del Biobio')
    expect(comuna.value).toBe('')
  })

  it('valida que las contrasenas coincidan', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    escribir(/^Contrasena/, 'abcd')
    escribir(/Confirmar contrasena/, 'abce')
    expect(screen.getByText('Las contrasenas no coinciden.')).toBeTruthy()
  })

  it('rechaza un RUN o un correo ya registrados', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido('190110222', 'axel.contreras@duoc.cl')
    enviar()
    expect(screen.getByText('Ya existe un usuario registrado con este RUN.')).toBeTruthy()
    expect(screen.getByText('Ya existe un usuario registrado con este correo.')).toBeTruthy()
  })

  it('con datos validos guarda un usuario Cliente en localStorage y limpia el formulario', () => {
    renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido()
    enviar()
    expect(screen.getByText(/Luis Perez Soto fue guardado correctamente/)).toBeTruthy()
    const guardados = JSON.parse(localStorage.getItem('ed_usuarios')!)
    const nuevo = guardados.find((u: { run: string }) => u.run === '123456785')
    expect(nuevo.tipoUsuario).toBe('Cliente')
    expect(nuevo.correo).toBe('luis@gmail.com')
    expect((screen.getByLabelText('RUN *') as HTMLInputElement).value).toBe('')
  })
})