# JScoin Lab - Práctica 31 (Semana/Día 31)

## Actualizaciones en tiempo real con WebSockets educativos

### Teoría

Tras el frontend de la práctica 30, el siguiente paso natural es hacer que el cliente reciba actualizaciones **sin recargar ni hacer polling**.

Usamos **WebSockets** (a través de la librería `ws` en Node.js) para:

1. Cuando se mina un bloque o se añade una transacción al mempool, el servidor emite un evento.
2. Todos los clientes conectados reciben el evento al instante y actualizan la UI.
3. Se demuestra el patrón pub/sub simple que usan exploradores y wallets reales.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:

- No hay autenticación, autorización ni cifrado (wss://).
- No hay reconexión robusta, heartbeat, rate limiting ni escalado horizontal.
- El servidor WebSocket corre en el mismo proceso que Express (no es production-ready).
- No hay red P2P, consenso real, UTXO set optimizado ni script system.
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para entender el concepto de actualizaciones en tiempo real en un laboratorio.

### Dependencias

```bash
cd week31
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador. El servidor sirve tanto la API REST como el frontend y el WebSocket.

### Resultados esperados (verificables)

- El servidor arranca y muestra la URL y el endpoint WebSocket.
- Al abrir el frontend se establece la conexión WebSocket (visible en la consola del navegador).
- Crear una transacción o minar un bloque actualiza **automáticamente** la UI de todos los clientes abiertos sin recargar.
- La cadena permanece válida.
- El mempool y las estadísticas se sincronizan en tiempo real.

### Ejercicios

1. Ejecuta el servidor y abre el frontend en dos pestañas. Observa la actualización simultánea.
2. Crea una transacción en una pestaña y verifica que aparece en el mempool de la otra al instante.
3. Mina un bloque y comprueba que ambas pestañas actualizan la cadena y vacían el mempool.
4. Añade un contador de clientes conectados en el frontend.
5. (Extra) Implementa un mensaje de "heartbeat" o reconexión simple si se cierra el WebSocket.
6. (Extra) Muestra un log de eventos en tiempo real en la UI.

### Próximo nivel

Temas avanzados opcionales: autenticación JWT en WebSocket, salas (rooms), o estudiar cómo lo hacen exploradores reales (mempool.space, blockchain.com).

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
