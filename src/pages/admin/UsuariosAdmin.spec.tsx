import { UsuarioEditar, UsuarioNuevo } from './UsuarioForm'
import { UsuariosAdmin } from './UsuariosAdmin'
import { fireEvent, renderConApp, screen, SESION_ADMIN, within } from '../../test/utils'

describe('UsuariosAdmin (mantenedor)', () => {
  beforeEach(() => localStorage.clear())

  it('lista los 5 usuarios con su perfil', () => {
    renderConApp(<UsuariosAdmin />, { sesion: SESION_ADMIN })
    expect(screen.getByText('5 usuarios')).toBeTruthy()
    expect(within(screen.getByText('190110222').closest('tr')!).getByText('Administrador')).toBeTruthy()
  })

  it('no deja eliminar al usuario con el que se inicio sesion (alert simulado)', () => {
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderConApp(<UsuariosAdmin />, { sesion: SESION_ADMIN })
    fireEvent.click(within(screen.getByText('190110222').closest('tr')!).getByRole('button', { name: 'Eliminar' }))
    expect(alerta).toHaveBeenCalledWith('No puedes eliminar el usuario con el que iniciaste sesion.')
    expect(confirmar).not.toHaveBeenCalled()
    expect(screen.getByText('5 usuarios')).toBeTruthy()
  })

  it('elimina a otro usuario tras confirmar', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderConApp(<UsuariosAdmin />, { sesion: SESION_ADMIN })
    fireEvent.click(within(screen.getByText('134567899').closest('tr')!).getByRole('button', { name: 'Eliminar' }))
    expect(screen.getByText('4 usuarios')).toBeTruthy()
  })
})

describe('Formulario de usuario (administrador)', () => {
  beforeEach(() => localStorage.clear())
  const escribir = (etiqueta: RegExp | string, valor: string) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
  const enviar = () => fireEvent.submit(document.getElementById('form-usuario')!)

  it('pide el tipo de usuario y no pide contrasena', () => {
    renderConApp(<UsuarioNuevo />, { sesion: SESION_ADMIN })
    expect(screen.getByLabelText(/Tipo de usuario/)).toBeTruthy()
    expect(screen.queryByLabelText(/^Contrasena/)).toBeNull()
  })

  it('crea un usuario con contrasena por defecto', () => {
    renderConApp(<UsuarioNuevo />, { sesion: SESION_ADMIN })
    escribir('RUN *', '123456785')
    escribir(/^Correo/, 'ana@duoc.cl')
    escribir(/^Nombre/, 'Ana')
    escribir(/^Apellidos/, 'Lopez')
    escribir(/Tipo de usuario/, 'Vendedor')
    escribir(/^Region/, 'Region de Nuble')
    escribir(/^Comuna/, 'Chillan')
    escribir(/^Direccion/, 'Calle 5')
    enviar()
    const u = JSON.parse(localStorage.getItem('ed_usuarios')!).find((x: { run: string }) => x.run === '123456785')
    expect(u.tipoUsuario).toBe('Vendedor')
    expect(u.password).toBe('clave1')
  })

  it('al editar carga los datos, y conserva la contrasena existente', () => {
    renderConApp(<UsuarioEditar />, { ruta: '/admin/usuarios/201234565', patron: '/admin/usuarios/:run', sesion: SESION_ADMIN })
    expect((screen.getByLabelText(/^Nombre/) as HTMLInputElement).value).toBe('Isidora')
    expect((screen.getByLabelText(/^Comuna/) as HTMLSelectElement).value).toBe('Vina del Mar')
    escribir(/^Direccion/, 'Otra direccion 99')
    enviar()
    const u = JSON.parse(localStorage.getItem('ed_usuarios')!).find((x: { run: string }) => x.run === '201234565')
    expect(u.direccion).toBe('Otra direccion 99')
    expect(u.password).toBe('clien1')
  })

  it('al editar no marca como duplicado su propio RUN ni correo', () => {
    renderConApp(<UsuarioEditar />, { ruta: '/admin/usuarios/201234565', patron: '/admin/usuarios/:run', sesion: SESION_ADMIN })
    enviar()
    expect(screen.getByText(/fue guardado correctamente/)).toBeTruthy()
  })

  it('usuario inexistente: muestra aviso', () => {
    renderConApp(<UsuarioEditar />, { ruta: '/admin/usuarios/0', patron: '/admin/usuarios/:run', sesion: SESION_ADMIN })
    expect(screen.getByText(/No encontramos el usuario solicitado/)).toBeTruthy()
  })
})
