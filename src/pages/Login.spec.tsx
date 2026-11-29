import { Login } from './Login'
import { act, fireEvent, renderConApp, screen } from '../test/utils'

function llenar(correo: string, password: string) {
  fireEvent.change(screen.getByLabelText('Correo'), { target: { value: correo } })
  fireEvent.change(screen.getByLabelText('Contrasena'), { target: { value: password } })
}
const enviar = () => act(async () => { fireEvent.submit(document.getElementById('form-login')!) })

describe('Login', () => {
  beforeEach(() => localStorage.clear())

  it('valida los campos antes de buscar al usuario', async () => {
    await renderConApp(<Login />, { ruta: '/login' })
    await enviar()
    expect(screen.getByText('El correo es obligatorio.')).toBeTruthy()
    expect(screen.getByText('La contrasena es obligatoria.')).toBeTruthy()
    expect(screen.getByText(/Corrige los campos marcados en rojo/)).toBeTruthy()
  })

  it('muestra un error si las credenciales no coinciden', async () => {
    await renderConApp(<Login />, { ruta: '/login' })
    llenar('axel.contreras@duoc.cl', 'mala1')
    await enviar()
    expect(screen.getByText(/no son correctos/)).toBeTruthy()
    expect(localStorage.getItem('ed_sesion')).toBeNull()
  })

  it('con credenciales validas inicia sesion y redirige al panel tras 1,5 s (reloj simulado)', async () => {
    vi.useFakeTimers()
    try {
      await renderConApp(<Login />, { ruta: '/login' })
      llenar('axel.contreras@duoc.cl', 'admin1')
      await enviar()
      expect(screen.getByText(/Bienvenido\/a Axel/)).toBeTruthy()
      expect(JSON.parse(localStorage.getItem('ed_sesion')!).tipoUsuario).toBe('Administrador')
      expect(screen.getByTestId('ubicacion').textContent).toBe('/login')
      act(() => { vi.advanceTimersByTime(1600) })
      expect(screen.getByTestId('ubicacion').textContent).toBe('/admin')
    } finally {
      vi.useRealTimers()
    }
  })

  it('un cliente es redirigido a la tienda', async () => {
    vi.useFakeTimers()
    try {
      await renderConApp(<Login />, { ruta: '/login' })
      llenar('isidora.carreno@duoc.cl', 'clien1')
      await enviar()
      act(() => { vi.advanceTimersByTime(1600) })
      expect(screen.getByTestId('ubicacion').textContent).toBe('/')
    } finally {
      vi.useRealTimers()
    }
  })

  it('el correo no distingue mayusculas', async () => {
    await renderConApp(<Login />, { ruta: '/login' })
    llenar('AXEL.CONTRERAS@DUOC.CL', 'admin1')
    await enviar()
    expect(screen.getByText(/Bienvenido\/a Axel/)).toBeTruthy()
  })
})
