# Comunicación interna para puerta de colegio

WebApp completa para enviar audios pregrabados o voz en vivo desde un celular hacia una PC fija conectada a un parlante.

## Stack

- React 19, Vite, TypeScript y Tailwind CSS
- Node.js, Express y Socket.IO
- WebRTC para voz en vivo
- PWA instalable para operador y receptor
- Docker para despliegue

## Estructura

```txt
client/
  portal-operador/   WebApp mobile-first para el celular
  portal-receptor/   WebApp para la PC conectada al parlante
server/
  src/               API, Socket.IO, estado e historial
  audio/             Audios pregrabados reemplazables
shared/
  src/               Tipos y catálogo de mensajes compartidos
```

## Desarrollo local

```bash
npm install
npm run dev
```

URLs de desarrollo:

- Operador: `http://localhost:5173`
- Receptor: `http://localhost:5174`
- API/Socket.IO: `http://localhost:4000`

## Producción local / LAN

```bash
npm run build
npm start
```

Luego abrir:

- Operador: `http://IP-DE-LA-PC:4000/operador`
- Receptor: `http://IP-DE-LA-PC:4000/receptor`

La PC receptora debe abrir el portal `/receptor`, presionar **Activar sonido** una vez y dejar la pestaña abierta. El botón de pantalla completa ayuda para modo kiosco.

## Micrófono desde celular

Los audios pregrabados funcionan por HTTP en red local. Para **voz en vivo**, los navegadores móviles exigen un origen seguro: `HTTPS` o `localhost`.

En producción real se recomienda publicar detrás de un reverse proxy con TLS, por ejemplo Caddy, Nginx Proxy Manager, Cloudflare Tunnel o un dominio interno con certificado.

## Docker

```bash
docker compose up --build -d
```

La carpeta `server/audio` queda montada como volumen de solo lectura para poder reemplazar audios sin reconstruir la imagen.

## Audios

Los MP3 incluidos son mensajes generados con voz neural. Para regenerarlos:

```bash
npm run audio:generate
```

Para usar grabaciones propias, reemplazar los archivos en `server/audio` manteniendo los nombres:

- `espere-un-momento.mp3`
- `ya-avisamos-al-personal.mp3`
- `dirijase-a-recepcion.mp3`
- `ingresaremos-en-breve.mp3`

Si se cambian nombres o se agregan mensajes, editar `shared/src/index.ts`.

## Scripts

```bash
npm run lint
npm run typecheck
npm run build
npm run format
```

## Variables

Servidor:

```env
PORT=4000
CLIENT_ORIGINS=http://localhost:5173,http://localhost:5174
```

Clientes Vite:

```env
VITE_SOCKET_URL=http://localhost:4000
```

En producción bajo el mismo origen no hace falta `VITE_SOCKET_URL`.
