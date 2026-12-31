# JScoin Lab - Práctica 45 (Semana/Día 45)

## API REST educativa para consultar, exportar e importar la cadena remotamente

### Teoría

Tras la exportación/importación local de la Práctica 44, el siguiente paso natural es exponer la misma funcionalidad mediante una **API REST educativa** sencilla con Express. Esto permite:

- Consultar el estado de la cadena desde otro proceso o navegador.
- Exportar la cadena completa como JSON vía HTTP.
- Importar una cadena (restaurar estado) enviando el JSON.
- Simular un nodo “remoto” de forma controlada.

Los endpoints son mínimos y sin autenticación real (solo educativa).

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- No hay autenticación, autorización ni rate limiting real.
- La importación acepta cualquier JSON sin verificación criptográfica fuerte del origen.
- No hay HTTPS, validación de esquema estricta ni protección contra payloads maliciosos.
- No hay consenso P2P, sincronización real de nodos ni manejo de reorgs.
- Cualquier uso con fondos reales implica pérdida total.

Sirve para practicar exposición de estado vía HTTP y restauración remota en un entorno local controlado.

### Dependencias

```bash
cd week45
npm init -y
npm install elliptic express
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script ejecuta una **demo automática** (crea cadena, exporta/importa vía endpoints simulados) y luego arranca el servidor Express en `http://localhost:3000`.

### Endpoints educativos

- `GET /api/status` — estado básico de la cadena
- `GET /api/chain/export` — exporta la cadena completa en JSON
- `POST /api/chain/import` — importa una cadena (body = JSON de exportación) y valida
- `GET /api/balance/:address` — saldo de una dirección

### Resultados esperados (verificables)

- La demo imprime que la cadena exportada e importada es válida y los saldos coinciden.
- Al arrancar el servidor puedes hacer:
  - `curl http://localhost:3000/api/status`
  - `curl http://localhost:3000/api/chain/export`
  - Importar con `curl -X POST -H "Content-Type: application/json" -d @chain-backup.json http://localhost:3000/api/chain/import`
- Tras importar, `isChainValid()` sigue siendo true y los saldos se mantienen.
- Si envías un JSON alterado, la validación falla.

### Ejercicios

1. Ejecuta el script y observa la demo automática.
2. Con el servidor en marcha, usa `curl` o el navegador para consultar `/api/status` y `/api/chain/export`.
3. Guarda la exportación, modifica un amount en el JSON y reimpórtalo; comprueba que la validación falla.
4. Crea una nueva wallet, mina un bloque y vuelve a exportar/importar para ver el cambio de saldo.
5. (Extra) Añade un endpoint `POST /api/mine` que mine un bloque pendiente (solo educativo).

### Próximo nivel

WebSockets educativos para notificar en tiempo real cuando se exporta/importa o se mina un bloque.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
