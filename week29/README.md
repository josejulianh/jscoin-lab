# JScoin Lab - Práctica 29 (Semana/Día 29)

## API REST educativa básica (Express) para consultar la cadena, balances y mempool

### Teoría

Hasta ahora el laboratorio ha sido principalmente de línea de comandos o simulaciones en memoria. En esta práctica añadimos una **API REST mínima** con Express para:

- Consultar el estado de la cadena (`/chain`, `/stats`).
- Ver el mempool (`/mempool`).
- Consultar el balance de una dirección (`/balance/:address`).
- Añadir una transacción al mempool (`POST /transaction`).
- Minar un bloque (`POST /mine`).

Esto simula (de forma muy simplificada) cómo un nodo podría exponer información a exploradores, wallets o frontends.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.  
**NO** es apto para producción porque:

- No tiene autenticación, rate limiting, validación robusta de entradas ni protección contra inyecciones.
- No implementa red P2P real, consensus de Nakamoto, UTXO set optimizado ni script system.
- Express corre en un solo proceso; no hay clustering, HTTPS real ni manejo de errores de producción.
- La criptografía y el modelo de cuentas son básicos (no HD wallets, no Schnorr, etc.).
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para practicar la exposición de un nodo educativo vía HTTP y entender la diferencia con un nodo real.

### Dependencias

```bash
cd week29
npm init -y
npm install elliptic express
```

### Cómo ejecutar

```bash
node blockchain.js
```

El servidor arranca en `http://localhost:3000`. Prueba los endpoints con curl, Postman o el navegador.

### Resultados esperados (verificables)

- El servidor arranca y muestra la lista de endpoints.
- `GET /chain` devuelve la cadena en JSON.
- `GET /stats` devuelve estadísticas (bloques, txs, etc.).
- `GET /mempool` muestra transacciones pendientes.
- `GET /balance/:address` calcula el balance educativo.
- `POST /transaction` añade una tx al mempool (firma simplificada para la demo).
- `POST /mine` mina un bloque y limpia el mempool.
- La cadena permanece válida después de las operaciones.

### Ejercicios

1. Ejecuta el servidor y consulta `/chain` y `/stats` desde el navegador o curl.
2. Genera dos wallets en la consola (o reutiliza las del demo) y haz un `POST /transaction`.
3. Llama a `POST /mine` y verifica que la nueva transacción aparece en la cadena y el mempool se vacía.
4. Añade un endpoint `GET /block/:index` que devuelva un bloque concreto.
5. (Extra) Añade validación básica de que el amount > 0 y que la dirección existe antes de aceptar la tx.
6. (Extra) Haz que el endpoint `/balance` recorra correctamente todas las transacciones confirmadas.

### Próximo nivel

Tema avanzado opcional. Puedes estudiar cómo Bitcoin Core expone RPC, cómo funcionan los exploradores (Blockstream, mempool.space), o implementar un frontend simple que consuma esta API.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
