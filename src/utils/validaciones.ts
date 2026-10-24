export type Validador<V> = (valor: string, valores: V) => string

const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com']

export function validarCorreo(valor: string, obligatorio: boolean): string {
  const correo = valor.trim().toLowerCase()
  if (correo === '') return obligatorio ? 'El correo es obligatorio.' : ''
  if (correo.length > 100) return 'El correo no puede superar los 100 caracteres.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return 'Escribe un correo valido, por ejemplo nombre@duoc.cl'
  }
  if (!DOMINIOS_PERMITIDOS.some((dominio) => correo.endsWith(dominio))) {
    return 'Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com'
  }
  return ''
}

export function validarPassword(valor: string): string {
  if (valor === '') return 'La contrasena es obligatoria.'
  if (valor.length < 4 || valor.length > 10) {
    return 'La contrasena debe tener entre 4 y 10 caracteres.'
  }
  return ''
}

export function validarRun(valor: string): string {
  const run = valor.trim().toUpperCase()
  if (run === '') return 'El RUN es obligatorio.'
  if (run.includes('.') || run.includes('-')) {
    return 'Escribe el RUN sin puntos ni guion. Ejemplo: 19011022K'
  }
  if (run.length < 7 || run.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres.'
  if (!/^\d{6,8}[0-9K]$/.test(run)) {
    return 'El RUN solo puede contener numeros y la letra K al final.'
  }
  const cuerpo = run.slice(0, -1)
  const digitoIngresado = run.slice(-1)
  let suma = 0
  let multiplicador = 2
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo.charAt(i), 10) * multiplicador
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1
  }
  const resto = 11 - (suma % 11)
  let digitoCalculado: string
  if (resto === 11) digitoCalculado = '0'
  else if (resto === 10) digitoCalculado = 'K'
  else digitoCalculado = String(resto)
  if (digitoCalculado !== digitoIngresado) {
    return 'El RUN ingresado no es valido (digito verificador incorrecto).'
  }
  return ''
}

export function validarTexto(
  valor: string,
  etiqueta: string,
  obligatorio: boolean,
  minimo: number,
  maximo: number,
): string {
  const texto = valor.trim()
  if (texto === '') return obligatorio ? 'El campo ' + etiqueta + ' es obligatorio.' : ''
  if (minimo && texto.length < minimo) {
    return etiqueta + ' debe tener al menos ' + minimo + ' caracteres.'
  }
  if (maximo && texto.length > maximo) {
    return etiqueta + ' no puede superar los ' + maximo + ' caracteres.'
  }
  return ''
}

export function validarSoloLetras(
  valor: string,
  etiqueta: string,
  obligatorio: boolean,
  maximo: number,
): string {
  const texto = valor.trim()
  if (texto === '') return obligatorio ? 'El campo ' + etiqueta + ' es obligatorio.' : ''
  if (texto.length > maximo) {
    return etiqueta + ' no puede superar los ' + maximo + ' caracteres.'
  }
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(texto)) {
    return etiqueta + ' solo puede contener letras y espacios.'
  }
  return ''
}

export function validarPrecio(valor: string): string {
  if (valor.trim() === '') return 'El precio es obligatorio.'
  const numero = Number(valor)
  if (isNaN(numero)) return 'El precio debe ser un numero.'
  if (numero < 0) return 'El precio no puede ser negativo. Usa 0 para un producto gratis.'
  return ''
}

export function validarEntero(valor: string, etiqueta: string, obligatorio: boolean): string {
  if (valor.trim() === '') return obligatorio ? 'El campo ' + etiqueta + ' es obligatorio.' : ''
  const numero = Number(valor)
  if (isNaN(numero)) return etiqueta + ' debe ser un numero.'
  if (!Number.isInteger(numero)) return etiqueta + ' debe ser un numero entero, sin decimales.'
  if (numero < 0) return etiqueta + ' no puede ser negativo.'
  return ''
}

export function validarSeleccion(valor: string, etiqueta: string): string {
  if (valor === '' || valor === '0') return 'Debes seleccionar ' + etiqueta + '.'
  return ''
}

export function validarFechaNacimiento(valor: string): string {
  if (valor === '') return ''
  const fecha = new Date(valor)
  const hoy = new Date()
  if (fecha > hoy) return 'La fecha de nacimiento no puede ser futura.'
  let edad = hoy.getFullYear() - fecha.getFullYear()
  const mes = hoy.getMonth() - fecha.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) edad--
  if (edad < 13) return 'El usuario debe tener al menos 13 anos.'
  if (edad > 110) return 'Revisa la fecha, la edad calculada no es realista.'
  return ''
}

export function validarConfirmacion(valor: string, valorOriginal: string): string {
  if (valor === '') return 'Debes repetir la contrasena.'
  if (valor !== valorOriginal) return 'Las contrasenas no coinciden.'
  return ''
}
