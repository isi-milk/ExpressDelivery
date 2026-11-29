import type {
  Categoria,
  EstadoEnvio,
  Region,
  TipoUsuario,
  Vehiculo,
} from '../types'

export const CATEGORIAS: Categoria[] = [
  {
    codigo: "SERVICIO",
    nombre: "Servicios de envio"
  },
  {
    codigo: "EMBALAJE",
    nombre: "Materiales de embalaje"
  },
  {
    codigo: "SEGURO",
    nombre: "Seguros y coberturas"
  },
  {
    codigo: "PLAN",
    nombre: "Planes para empresas"
  }
]

export const REGIONES: Region[] = [
  {
    nombre: "Region Metropolitana de Santiago",
    comunas: [
      "Santiago",
      "Providencia",
      "Las Condes",
      "Maipu",
      "Puente Alto",
      "La Florida",
      "Nunoa",
      "Quilicura",
      "Renca",
      "San Bernardo",
      "Penalolen",
      "Estacion Central"
    ]
  },
  {
    nombre: "Region de Valparaiso",
    comunas: [
      "Valparaiso",
      "Vina del Mar",
      "Quilpue",
      "Villa Alemana",
      "San Antonio",
      "Quillota",
      "Los Andes"
    ]
  },
  {
    nombre: "Region del Biobio",
    comunas: [
      "Concepcion",
      "Talcahuano",
      "Chiguayante",
      "San Pedro de la Paz",
      "Coronel",
      "Los Angeles"
    ]
  },
  {
    nombre: "Region de La Araucania",
    comunas: [
      "Temuco",
      "Padre Las Casas",
      "Villarrica",
      "Pucon",
      "Angol"
    ]
  },
  {
    nombre: "Region de Nuble",
    comunas: [
      "Chillan",
      "Chillan Viejo",
      "San Carlos",
      "Bulnes",
      "Quirihue"
    ]
  },
  {
    nombre: "Region del Maule",
    comunas: [
      "Talca",
      "Curico",
      "Linares",
      "Longavi",
      "Cauquenes"
    ]
  },
  {
    nombre: "Region de Coquimbo",
    comunas: [
      "La Serena",
      "Coquimbo",
      "Ovalle",
      "Illapel",
      "Vicuna"
    ]
  },
  {
    nombre: "Region de Antofagasta",
    comunas: [
      "Antofagasta",
      "Calama",
      "Tocopilla",
      "Mejillones"
    ]
  },
  {
    nombre: "Region de Los Lagos",
    comunas: [
      "Puerto Montt",
      "Osorno",
      "Castro",
      "Ancud",
      "Puerto Varas"
    ]
  }
]

export const TIPOS_USUARIO: TipoUsuario[] = [
  "Administrador",
  "Vendedor",
  "Cliente"
]

export const FLOTA: Vehiculo[] = [
  {
    patente: "AB1234",
    tipo: "Furgoneta",
    marca: "Ford Transit",
    capacidad: 800,
    estado: "Disponible"
  },
  {
    patente: "CD5678",
    tipo: "Moto",
    marca: "Yamaha",
    capacidad: 50,
    estado: "Disponible"
  },
  {
    patente: "EF9012",
    tipo: "Camioneta",
    marca: "Toyota",
    capacidad: 500,
    estado: "En taller"
  },
  {
    patente: "GH3456",
    tipo: "Furgoneta",
    marca: "Mercedes",
    capacidad: 1000,
    estado: "Disponible"
  },
  {
    patente: "IJ7890",
    tipo: "Moto",
    marca: "Honda",
    capacidad: 40,
    estado: "Disponible"
  }
]

export const ESTADOS_ENVIO: EstadoEnvio[] = [
  {
    estado: "Solicitado",
    clase: "solicitado",
    descripcion: "Hemos recibido tu solicitud de envio."
  },
  {
    estado: "En ruta",
    clase: "ruta",
    descripcion: "Tu envio esta en proceso de entrega."
  },
  {
    estado: "Entregado",
    clase: "entregado",
    descripcion: "Tu envio ha sido entregado exitosamente."
  },
  {
    estado: "Retrasado",
    clase: "retrasado",
    descripcion: "Tu envio presenta un retraso."
  },
  {
    estado: "Cancelado",
    clase: "cancelado",
    descripcion: "El envio fue cancelado."
  }
]

