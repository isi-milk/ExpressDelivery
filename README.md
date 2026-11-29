# ExpressDelivery - Frontend

Tienda y panel de administracion de ExpressDelivery hecho con React, TypeScript y Vite.
Se conecta al backend (otro repositorio) por REST.

## Que tiene

- Tienda con catalogo, carrito, cupones y compra.
- Registro e inicio de sesion con JWT. La sesion se mantiene aunque se recargue la pagina.
- Mis pedidos para el cliente.
- Panel de administracion con productos, pedidos y usuarios.
- Tres perfiles: Cliente, Vendedor y Administrador. Cada uno ve solo lo que le corresponde.

## Como ejecutarlo

1. Tener el backend corriendo (el gateway en el puerto 8080).
2. Instalar las dependencias con `npm install`.
3. Iniciar con `npm run dev` y abrir http://localhost:5173.

Si el backend esta en otra direccion, copiar `.env.example` a `.env` y poner ahi la direccion en `VITE_API_URL`.

## Comandos

- `npm run dev`: inicia el proyecto
- `npm run build`: genera la carpeta dist
- `npm run lint`: revisa el codigo
- `npm run test:ci`: corre las pruebas con cobertura

## Carpetas

- `src/services`: llamadas al backend y manejo del token
- `src/context`: sesion, productos, usuarios y carrito
- `src/pages`: paginas de la tienda y del panel
- `src/components`: componentes y rutas protegidas
- `src/test`: datos falsos para las pruebas
- `deploy`: script para subirlo a AWS

Los usuarios de prueba estan en el manual de usuario.
