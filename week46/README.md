# JScoin Lab - Práctica 46 (Semana/Día 46)

## WebSockets educativos para notificaciones en tiempo real

### Teoría

Después de la API REST de la Práctica 45, el siguiente paso es añadir **notificaciones en tiempo real** mediante WebSockets. Esto permite que clientes conectados reciban eventos inmediatamente cuando ocurre algo en el nodo (minería de bloque, exportación, importación, nueva transacción).

En un sistema real (como Bitcoin o Ethereum) los nodos propagan bloques y transacciones por red P2P. Aquí simulamos de forma educativa con un único servidor que hace broadcast a los clientes WebSocket conectados.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- No hay autenticación ni autorización en el WebSocket.
- No hay reconexión automática, heartbeat ni manejo de backpressure real.
- No hay red P2P descentralizada ni consenso de producción.
- No hay validación criptográfica fuerte del origen de los mensajes.
- Cualquier uso con fondos reales implica pérdida total.

Sirve para practicar comunicación bidireccional en tiempo real en un entorno local controlado.

### Dependencias

```bash
cd week46
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script ejecuta una **demo automática** y luego arranca el servidor Express + WebSocket en `http://localhost:3000` (WS en `ws://localhost:3000`).

### Endpoints y eventos

- `GET /api/status`
- `GET /api/chain/export` (emite evento `exportRequested`)
- `POST /api/chain/import` (emite `chainImported`)
- `POST /api/mine` (body: `{ "address": "..." }`) — mina y emite `blockMined`
- `GET /api/balance/:address`

Eventos WebSocket (JSON):
- `{ type: "welcome", blocks: N }`
- `{ type: "blockMined", hash, blocks }`
- `{ type: "txAdded", pending }`
- `{ type: "exportRequested" }`
- `{ type: "chainImported", blocks }`

### Resultados esperados (verificables)

- La demo imprime que la cadena es válida.
- Al conectar un cliente WebSocket (por ejemplo con `wscat` o un script) recibes el mensaje de bienvenida.
- Al llamar a `POST /api/mine` los clientes conectados reciben el evento `blockMined`.
- Tras importar una cadena válida se emite `chainImported`.

### Ejercicios

1. Ejecuta el script y observa la demo.
2. En otra terminal instala `wscat` (`npm i -g wscat`) y conéctate: `wscat -c ws://localhost:3000`. Observa el mensaje de bienvenida.
3. En otra terminal haz `curl -X POST http://localhost:3000/api/mine -H "Content-Type: application/json" -d '{"address":"test"}'` y comprueba que el cliente WS recibe el evento.
4. Exporta la cadena, modifícala e impórtala; observa los eventos.
5. (Extra) Añade un cliente HTML simple que se conecte al WebSocket y muestre los eventos en tiempo real.

### Próximo nivel

Cliente HTML educativo con visualización en tiempo real de la cadena y eventos.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
