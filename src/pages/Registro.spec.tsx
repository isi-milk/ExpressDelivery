import { Registro } from './Registro'
import { api } from '../test/apiFalsa'
import { act, fireEvent, renderConApp, screen } from '../test/utils'

const escribir = (etiqueta: RegExp | string, valor: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
const enviar = () => act(async () => { fireEvent.submit(document.getElementById('form-usuario')!) })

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

  it('si se envia vacio marca todos los campos obligatorios', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    await enviar()
    expect(screen.getByText('El RUN es obligatorio.')).toBeTruthy()
    expect(screen.getByText('Debes seleccionar una region.')).toBeTruthy()
    expect(screen.getByText(/Revisa los campos marcados en rojo/)).toBeTruthy()
  })

  it('normaliza el RUN: mayusculas y sin puntos ni guion', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    escribir('RUN *', '12.345.678-5')
    expect((screen.getByLabelText('RUN *') as HTMLInputElement).value).toBe('123456785')
  })

  it('la comuna esta deshabilitada hasta elegir region y se vacia al cambiarla', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    const comuna = screen.getByLabelText(/^Comuna/) as HTMLSelectElement
    expect(comuna.disabled).toBe(true)
    escribir(/^Region/, 'Region de Valparaiso')
    expect(comuna.disabled).toBe(false)
    expect(comuna.options.length).toBe(8)
    escribir(/^Comuna/, 'Quilpue')
    escribir(/^Region/, 'Region del Biobio')
    expect(comuna.value).toBe('')
  })

  it('valida que las contrasenas coincidan', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    escribir(/^Contrasena/, 'abcd')
    escribir(/Confirmar contrasena/, 'abce')
    expect(screen.getByText('Las contrasenas no coinciden.')).toBeTruthy()
  })

  it('muestra el error del servidor si el RUN ya esta registrado', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido('190110222', 'otro.correo@gmail.com')
    await enviar()
    expect(screen.getAllByText('Ya existe un usuario registrado con este RUN.').length).toBeGreaterThan(0)
    expect(api.usuarios.length).toBe(5)
  })

  it('muestra el error del servidor si el correo ya esta registrado', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido('123456785', 'axel.contreras@duoc.cl')
    await enviar()
    expect(screen.getAllByText('Ya existe un usuario registrado con este correo.').length).toBeGreaterThan(0)
  })

  it('muestra un error si no hay conexion con el servidor', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido()
    api.caido = true
    await enviar()
    expect(screen.getByText(/No se pudo conectar con el servidor/)).toBeTruthy()
  })

  it('con datos validos registra un usuario Cliente en el servidor y limpia el formulario', async () => {
    await renderConApp(<Registro />, { ruta: '/registro' })
    llenarValido()
    await enviar()
    expect(screen.getByText(/Luis Perez Soto fue guardado correctamente/)).toBeTruthy()
    const nuevo = api.usuarios.find((u) => u.run === '123456785')!
    expect(nuevo.tipoUsuario).toBe('Cliente')
    expect(nuevo.correo).toBe('luis@gmail.com')
    expect((screen.getByLabelText('RUN *') as HTMLInputElement).value).toBe('')
  })
})
