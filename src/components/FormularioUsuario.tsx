import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { REGIONES, TIPOS_USUARIO } from '../data/datos'
import { useUsuarios } from '../hooks/useContextos'
import { ErrorApi, mensajeDe } from '../services/api'
import { registrar } from '../services/servicios'
import { useFormulario } from '../hooks/useFormulario'
import type { Usuario } from '../types'
import {
  validarConfirmacion,
  validarCorreo,
  validarFechaNacimiento,
  validarPassword,
  validarRun,
  validarSeleccion,
  validarSoloLetras,
  validarTexto,
} from '../utils/validaciones'
import { Campo } from './Campo'
import { ResultadoForm, type Resultado } from './ResultadoForm'

interface Props {

  publico: boolean

  usuarioInicial?: Usuario
}

export function FormularioUsuario({ publico, usuarioInicial }: Props) {
  const { guardarUsuario } = useUsuarios()
  const [runOriginal, setRunOriginal] = useState(usuarioInicial?.run ?? '')
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [guardando, setGuardando] = useState(false)
  const modoEdicion = usuarioInicial !== undefined

  const inicial = {
    run: usuarioInicial?.run ?? '',
    nombre: usuarioInicial?.nombre ?? '',
    apellidos: usuarioInicial?.apellidos ?? '',
    correo: usuarioInicial?.correo ?? '',
    fechaNacimiento: usuarioInicial?.fechaNacimiento ?? '',
    tipoUsuario: usuarioInicial?.tipoUsuario ?? (publico ? 'Cliente' : ''),
    region: usuarioInicial?.region ?? '',
    comuna: usuarioInicial?.comuna ?? '',
    direccion: usuarioInicial?.direccion ?? '',
    password: '',
    confirmarPassword: '',
  }

  const f = useFormulario(inicial, {
    run: validarRun,
    nombre: (v) => validarSoloLetras(v, 'nombre', true, 50),
    apellidos: (v) => validarSoloLetras(v, 'apellidos', true, 100),
    correo: (v) => validarCorreo(v, true),
    fechaNacimiento: validarFechaNacimiento,
    tipoUsuario: publico ? undefined : (v) => validarSeleccion(v, 'un tipo de usuario'),
    region: (v) => validarSeleccion(v, 'una region'),
    comuna: (v) => validarSeleccion(v, 'una comuna'),
    direccion: (v) => validarTexto(v, 'direccion', true, 0, 300),
    password: publico ? validarPassword : undefined,
    confirmarPassword: publico ? (v, todos) => validarConfirmacion(v, todos.password) : undefined,
  })

  const region = REGIONES.find((r) => r.nombre === f.valores.region)

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    const extras: Parameters<typeof f.validarTodo>[0] = {}
    if (!f.validarTodo(extras)) {
      setResultado({ tipo: 'error', mensaje: 'Revisa los campos marcados en rojo antes de continuar.' })
      return
    }

    const v = f.valores
    const usuario: Usuario = {
      run: v.run,
      nombre: v.nombre.trim(),
      apellidos: v.apellidos.trim(),
      correo: v.correo.trim().toLowerCase(),
      fechaNacimiento: v.fechaNacimiento,
      tipoUsuario: publico ? 'Cliente' : (v.tipoUsuario as Usuario['tipoUsuario']),
      region: v.region,
      comuna: v.comuna,
      direccion: v.direccion.trim(),

      password: publico ? v.password : modoEdicion ? undefined : 'clave1',
    }
    setGuardando(true)
    try {
      if (publico) {
        await registrar(usuario)
      } else {
        await guardarUsuario(usuario, modoEdicion, runOriginal)
      }
    } catch (error) {
      if (error instanceof ErrorApi) {
        for (const campo of Object.keys(error.campos)) {
          if (campo in f.valores) f.setError(campo as keyof typeof f.valores, error.campos[campo])
        }
      }
      setResultado({ tipo: 'error', mensaje: mensajeDe(error) })
      return
    } finally {
      setGuardando(false)
    }
    setResultado({
      tipo: 'exito',
      mensaje: 'El usuario ' + usuario.nombre + ' ' + usuario.apellidos + ' fue guardado correctamente.',
    })
    if (modoEdicion) {
      setRunOriginal(usuario.run)
    } else {
      f.reiniciar()
    }
  }

  return (
    <form id="form-usuario" noValidate onSubmit={enviar}>
      <div className="row">
        <Campo
          id="run"
          etiqueta="RUN"
          obligatorio
          placeholder="19011022K"
          maxLength={12}
          autoComplete="off"
          col="col-12 col-md-6 mb-3"
          ayuda="Sin puntos ni guion. Entre 7 y 9 caracteres."
          valor={f.valores.run}
          error={f.errores.run}
          validado={f.validados.run}
          onChange={(v) => f.cambiar('run', v.toUpperCase().replace(/[.-]/g, ''))}
          onBlur={() => f.tocar('run')}
        />
        <Campo
          id="correo"
          tipo="email"
          etiqueta="Correo"
          obligatorio
          placeholder="nombre@duoc.cl"
          maxLength={100}
          contador
          autoComplete="email"
          col="col-12 col-md-6 mb-3"
          valor={f.valores.correo}
          error={f.errores.correo}
          validado={f.validados.correo}
          onChange={(v) => f.cambiar('correo', v)}
          onBlur={() => f.tocar('correo')}
        />
        <Campo
          id="nombre"
          etiqueta="Nombre"
          obligatorio
          maxLength={50}
          contador
          autoComplete="given-name"
          col="col-12 col-md-6 mb-3"
          valor={f.valores.nombre}
          error={f.errores.nombre}
          validado={f.validados.nombre}
          onChange={(v) => f.cambiar('nombre', v)}
          onBlur={() => f.tocar('nombre')}
        />
        <Campo
          id="apellidos"
          etiqueta="Apellidos"
          obligatorio
          maxLength={100}
          contador
          autoComplete="family-name"
          col="col-12 col-md-6 mb-3"
          valor={f.valores.apellidos}
          error={f.errores.apellidos}
          validado={f.validados.apellidos}
          onChange={(v) => f.cambiar('apellidos', v)}
          onBlur={() => f.tocar('apellidos')}
        />

        {publico && (
          <>
            <Campo
              id="password"
              tipo="password"
              etiqueta="Contrasena"
              obligatorio
              maxLength={10}
              autoComplete="new-password"
              col="col-12 col-md-6 mb-3"
              ayuda="Entre 4 y 10 caracteres."
              valor={f.valores.password}
              error={f.errores.password}
              validado={f.validados.password}
              onChange={(v) => f.cambiar('password', v)}
              onBlur={() => f.tocar('password')}
            />
            <Campo
              id="confirmarPassword"
              tipo="password"
              etiqueta="Confirmar contrasena"
              obligatorio
              maxLength={10}
              autoComplete="new-password"
              col="col-12 col-md-6 mb-3"
              valor={f.valores.confirmarPassword}
              error={f.errores.confirmarPassword}
              validado={f.validados.confirmarPassword}
              onChange={(v) => f.cambiar('confirmarPassword', v)}
              onBlur={() => f.tocar('confirmarPassword')}
            />
          </>
        )}

        <Campo
          id="fechaNacimiento"
          tipo="date"
          etiqueta="Fecha de nacimiento"
          col="col-12 col-md-6 mb-3"
          ayuda="Campo opcional."
          valor={f.valores.fechaNacimiento}
          error={f.errores.fechaNacimiento}
          validado={f.validados.fechaNacimiento}
          onChange={(v) => f.cambiar('fechaNacimiento', v)}
          onBlur={() => f.tocar('fechaNacimiento')}
        />

        {!publico && (
          <Campo
            id="tipoUsuario"
            tipo="select"
            etiqueta="Tipo de usuario"
            obligatorio
            col="col-12 col-md-6 mb-3"
            textoOpcionVacia="-- Seleccione el perfil --"
            opciones={TIPOS_USUARIO.map((t) => ({ valor: t, etiqueta: t }))}
            ayuda="Administrador, Vendedor o Cliente."
            valor={f.valores.tipoUsuario}
            error={f.errores.tipoUsuario}
            validado={f.validados.tipoUsuario}
            onChange={(v) => f.cambiar('tipoUsuario', v)}
          />
        )}

        <Campo
          id="region"
          tipo="select"
          etiqueta="Region"
          obligatorio
          col="col-12 col-md-6 mb-3"
          textoOpcionVacia="-- Seleccione la region --"
          opciones={REGIONES.map((r) => ({ valor: r.nombre, etiqueta: r.nombre }))}
          valor={f.valores.region}
          error={f.errores.region}
          validado={f.validados.region}
          onChange={(v) => {
            f.cambiar('region', v, ['comuna'])
          }}
        />
        <Campo
          id="comuna"
          tipo="select"
          etiqueta="Comuna"
          obligatorio
          col="col-12 col-md-6 mb-3"
          deshabilitado={!region}
          textoOpcionVacia="-- Seleccione la comuna --"
          opciones={region?.comunas.map((c) => ({ valor: c, etiqueta: c }))}
          ayuda="Se habilita al elegir una region."
          valor={f.valores.comuna}
          error={f.errores.comuna}
          validado={f.validados.comuna}
          onChange={(v) => f.cambiar('comuna', v)}
        />

        <Campo
          id="direccion"
          tipo="textarea"
          etiqueta="Direccion"
          obligatorio
          rows={2}
          maxLength={300}
          contador
          autoComplete="street-address"
          col="col-12 mb-3"
          valor={f.valores.direccion}
          error={f.errores.direccion}
          validado={f.validados.direccion}
          onChange={(v) => f.cambiar('direccion', v)}
          onBlur={() => f.tocar('direccion')}
        />
      </div>

      {publico ? (
        <>
          <div className="d-grid">
            <button type="submit" className="btn btn-ed" disabled={guardando}>Registrar</button>
          </div>
          <ResultadoForm resultado={resultado} />
          <p className="small text-center mt-3 mb-0">
            Ya tienes cuenta? <Link to="/login">Inicia sesion aqui</Link>.
          </p>
        </>
      ) : (
        <>
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-ed" disabled={guardando}>Guardar usuario</button>
            <Link to="/admin/usuarios" className="btn btn-ed-outline">Cancelar</Link>
          </div>
          <ResultadoForm resultado={resultado} />
        </>
      )}
    </form>
  )
}
