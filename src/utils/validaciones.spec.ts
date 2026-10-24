import {
  validarConfirmacion,
  validarCorreo,
  validarEntero,
  validarFechaNacimiento,
  validarPassword,
  validarPrecio,
  validarRun,
  validarSeleccion,
  validarSoloLetras,
  validarTexto,
} from './validaciones'

describe('validaciones', () => {
  describe('validarCorreo', () => {
    it('acepta los dominios permitidos', () => {
      expect(validarCorreo('ana@duoc.cl', true)).toBe('')
      expect(validarCorreo('ana@profesor.duoc.cl', true)).toBe('')
      expect(validarCorreo('ANA@GMAIL.COM', true)).toBe('')
    })
    it('rechaza un dominio no permitido', () => {
      expect(validarCorreo('ana@hotmail.com', true)).toContain('Solo se aceptan')
    })
    it('rechaza un formato invalido', () => {
      expect(validarCorreo('ana@', true)).toContain('correo valido')
    })
    it('segun "obligatorio", el vacio es error u omitido', () => {
      expect(validarCorreo('  ', true)).toBe('El correo es obligatorio.')
      expect(validarCorreo('', false)).toBe('')
    })
    it('rechaza mas de 100 caracteres', () => {
      expect(validarCorreo('a'.repeat(95) + '@gmail.com', true)).toContain('100 caracteres')
    })
  })

  describe('validarPassword', () => {
    it('exige entre 4 y 10 caracteres', () => {
      expect(validarPassword('')).toContain('obligatoria')
      expect(validarPassword('abc')).toContain('entre 4 y 10')
      expect(validarPassword('abcdefghijk')).toContain('entre 4 y 10')
      expect(validarPassword('abcd')).toBe('')
      expect(validarPassword('abcdefghij')).toBe('')
    })
  })

  describe('validarRun', () => {
    it('acepta RUN con digito verificador correcto (numerico y K)', () => {
      expect(validarRun('190110222')).toBe('')
      expect(validarRun('123456785')).toBe('')
      expect(validarRun('10000013K')).toBe('')
    })
    it('rechaza digito verificador incorrecto', () => {
      expect(validarRun('123456789')).toContain('digito verificador')
    })
    it('rechaza puntos y guion', () => {
      expect(validarRun('12.345.678-5')).toContain('sin puntos ni guion')
    })
    it('valida largo y caracteres', () => {
      expect(validarRun('')).toContain('obligatorio')
      expect(validarRun('12345')).toContain('entre 7 y 9')
      expect(validarRun('12AB5678K')).toContain('solo puede contener')
    })
  })

  describe('validarTexto', () => {
    it('aplica obligatorio, minimo y maximo', () => {
      expect(validarTexto('', 'nombre', true, 0, 10)).toBe('El campo nombre es obligatorio.')
      expect(validarTexto('', 'nombre', false, 0, 10)).toBe('')
      expect(validarTexto('ab', 'codigo', true, 3, 0)).toContain('al menos 3')
      expect(validarTexto('abcdefghijk', 'nombre', true, 0, 10)).toContain('no puede superar los 10')
      expect(validarTexto('  hola ', 'nombre', true, 0, 10)).toBe('')
    })
  })

  describe('validarSoloLetras', () => {
    it('acepta letras con tildes y espacios', () => {
      expect(validarSoloLetras('José Núñez', 'nombre', true, 50)).toBe('')
    })
    it('rechaza numeros y simbolos', () => {
      expect(validarSoloLetras('Ana2', 'nombre', true, 50)).toContain('solo puede contener letras')
    })
    it('controla vacio y maximo', () => {
      expect(validarSoloLetras('', 'nombre', true, 50)).toContain('obligatorio')
      expect(validarSoloLetras('abcdef', 'nombre', true, 3)).toContain('no puede superar')
    })
  })

  describe('validarPrecio', () => {
    it('acepta 0 y decimales; rechaza vacio, negativos y texto', () => {
      expect(validarPrecio('0')).toBe('')
      expect(validarPrecio('1990.5')).toBe('')
      expect(validarPrecio('')).toContain('obligatorio')
      expect(validarPrecio('-1')).toContain('negativo')
      expect(validarPrecio('abc')).toContain('numero')
    })
  })

  describe('validarEntero', () => {
    it('solo acepta enteros no negativos', () => {
      expect(validarEntero('5', 'stock', true)).toBe('')
      expect(validarEntero('', 'stock', true)).toContain('obligatorio')
      expect(validarEntero('', 'stock critico', false)).toBe('')
      expect(validarEntero('1.5', 'stock', true)).toContain('entero')
      expect(validarEntero('-2', 'stock', true)).toContain('negativo')
      expect(validarEntero('x', 'stock', true)).toContain('numero')
    })
  })

  describe('validarSeleccion', () => {
    it('rechaza vacio y "0"', () => {
      expect(validarSeleccion('', 'una region')).toBe('Debes seleccionar una region.')
      expect(validarSeleccion('0', 'una region')).toContain('Debes seleccionar')
      expect(validarSeleccion('RM', 'una region')).toBe('')
    })
  })

  describe('validarFechaNacimiento', () => {
    const haceAnios = (n: number) => {
      const f = new Date()
      f.setFullYear(f.getFullYear() - n)
      return f.toISOString().slice(0, 10)
    }
    it('es opcional', () => expect(validarFechaNacimiento('')).toBe(''))
    it('rechaza fecha futura', () => {
      const f = new Date()
      f.setFullYear(f.getFullYear() + 1)
      expect(validarFechaNacimiento(f.toISOString().slice(0, 10))).toContain('futura')
    })
    it('exige al menos 13 anos', () => expect(validarFechaNacimiento(haceAnios(10))).toContain('13 anos'))
    it('rechaza edades irreales', () => expect(validarFechaNacimiento(haceAnios(130))).toContain('no es realista'))
    it('acepta una edad normal', () => expect(validarFechaNacimiento(haceAnios(25))).toBe(''))
  })

  describe('validarConfirmacion', () => {
    it('compara con la contrasena original', () => {
      expect(validarConfirmacion('', 'abcd')).toContain('repetir')
      expect(validarConfirmacion('abce', 'abcd')).toContain('no coinciden')
      expect(validarConfirmacion('abcd', 'abcd')).toBe('')
    })
  })
})
