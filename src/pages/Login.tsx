import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Campo } from '../components/Campo'
import { ResultadoForm, type Resultado } from '../components/ResultadoForm'
import { useAuth, useUsuarios } from '../hooks/useContextos'
import { useFormulario } from '../hooks/useFormulario'
import { validarCorreo, validarPassword } from '../utils/validaciones'

const INICIAL = { correo: '', password: '' }

export function Login() {
  const { usuarios } = useUsuarios()
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const aviso = (location.state as { aviso?: string } | null)?.aviso
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const temporizador = useRef<number | undefined>(undefined)

  const f = useFormulario(INICIAL, {
    correo: (v) => validarCorreo(v, true),
    password: validarPassword,
  })

  useEffect(() => () => window.clearTimeout(temporizador.current), [])

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (!f.validarTodo()) {
      setResultado({ tipo: 'error', mensaje: 'Corrige los campos marcados en rojo.' })
      return
    }
    const usuario = usuarios.find(
      (u) =>
        u.correo.toLowerCase() === f.valores.correo.trim().toLowerCase() &&
        u.password === f.valores.password,
    )
    if (!usuario) {
      setResultado({ tipo: 'error', mensaje: 'El correo o la contrasena no son correctos.' })
      return
    }
    iniciarSesion(usuario)
    setResultado({
      tipo: 'exito',
      mensaje: 'Bienvenido/a ' + usuario.nombre + '. Tu perfil es ' + usuario.tipoUsuario + '. Redirigiendo...',
    })
    temporizador.current = window.setTimeout(() => {
      navigate(usuario.tipoUsuario === 'Cliente' ? '/' : '/admin')
    }, 1500)
  }

  return (
    <section aria-labelledby="titulo-login">
      <title>Iniciar sesion | ExpressDelivery</title>
      <div className="text-center mb-4">
        <img src="/assets/img/logo.png" alt="Logotipo de ExpressDelivery" width={80} height={80} />
        <h1 id="titulo-login" className="h3 mt-3">ExpressDelivery</h1>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="caja-formulario">
            <div className="encabezado-form">Inicio de sesion</div>

            {aviso && <div className="alert alert-warning">{aviso}</div>}

            <form id="form-login" noValidate onSubmit={enviar}>
              <Campo
                id="correo"
                tipo="email"
                etiqueta="Correo"
                placeholder="nombre@duoc.cl"
                maxLength={100}
                contador
                autoComplete="email"
                valor={f.valores.correo}
                error={f.errores.correo}
                validado={f.validados.correo}
                onChange={(v) => f.cambiar('correo', v)}
                onBlur={() => f.tocar('correo')}
              />
              <Campo
                id="password"
                tipo="password"
                etiqueta="Contrasena"
                maxLength={10}
                autoComplete="current-password"
                ayuda="Entre 4 y 10 caracteres."
                valor={f.valores.password}
                error={f.errores.password}
                validado={f.validados.password}
                onChange={(v) => f.cambiar('password', v)}
                onBlur={() => f.tocar('password')}
              />

              <div className="d-grid">
                <button type="submit" className="btn btn-ed">Iniciar sesion</button>
              </div>
              <ResultadoForm resultado={resultado} />
            </form>

            <hr className="my-4" />
            <p className="small mb-1"><strong>Cuentas de prueba</strong></p>
            <ul className="small mb-2">
              <li>Administrador: axel.contreras@duoc.cl / admin1</li>
              <li>Vendedor: alexis.encalada@duoc.cl / vende1</li>
              <li>Cliente: isidora.carreno@duoc.cl / clien1</li>
            </ul>
            <p className="small mb-0">
              No tienes cuenta? <Link to="/registro">Registrate aqui</Link>.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
