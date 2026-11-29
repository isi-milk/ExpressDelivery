# ExpressDelivery - Frontend

Tienda y panel de administracion de ExpressDelivery hecho con React, TypeScript y Vite.
Se conecta por REST al backend (ver el repositorio del backend) a traves del gateway.

## Que hace

- Tienda: catalogo, detalle de producto, carrito con cupones y compra.
- Registro e inicio de sesion con JWT. La sesion se mantiene al recargar la pagina y el token se renueva solo.
- Mis pedidos: el cliente ve sus compras y puede cancelar las que siguen en estado Solicitado.
- Panel de administracion: dashboard, productos, pedidos y usuarios.
- Acceso por perfil: Cliente, Vendedor y Administrador (rutas protegidas en el frontend y validadas otra vez en el backend).

## Perfiles de prueba

| Perfil | Correo | Contrasena |
|---|---|---|
| Administrador | axel.contreras@duoc.cl | admin1 |
| Vendedor | alexis.encalada@duoc.cl | vende1 |
| Cliente | isidora.carreno@duoc.cl | clien1 |

## Como ejecutarlo

1. Tener el backend corriendo (gateway en el puerto 8080).
2. `npm install`
3. `npm run dev` y abrir http://localhost:5173

En desarrollo, Vite envia las peticiones `/api` a `http://localhost:8080` (ver `vite.config.ts`).
Si la API esta en otra direccion, copiar `.env.example` a `.env` y escribir `VITE_API_URL=http://direccion:puerto`.

## Comandos

| Comando | Para que sirve |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera la carpeta dist |
| `npm run lint` | Revisa el codigo con oxlint |
| `npm run test:ci` | Corre las pruebas con cobertura |

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/services` | Cliente REST: `api.ts` (token y renovacion) y `servicios.ts` (llamadas) |
| `src/context` | Estado global: sesion, productos, usuarios, carrito y avisos |
| `src/pages` | Paginas de la tienda y del panel |
| `src/components` | Componentes reutilizables y rutas protegidas |
| `src/test` | Servidor de prueba en memoria usado por las pruebas |

## Despliegue en AWS

`deploy/deploy-frontend.bat` compila, sube la carpeta dist a la EC2 y la copia a nginx.
El nginx reenvia `/api` al gateway, por eso en produccion no hace falta `VITE_API_URL`.
