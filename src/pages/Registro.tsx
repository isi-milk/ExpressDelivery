import { FormularioUsuario } from '../components/FormularioUsuario'

export function Registro() {
  return (
    <section aria-labelledby="titulo-registro">
      <title>Registro | ExpressDelivery</title>
      <h1 id="titulo-registro" className="titulo-seccion h3 text-center">Registro de usuario</h1>

      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="caja-formulario">
            <div className="encabezado-form">Completa tus datos</div>
            <FormularioUsuario publico />
          </div>
        </div>
      </div>
    </section>
  )
}
