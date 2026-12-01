# JScoin Lab - Práctica 30 (Semana/Día 30)

## Frontend educativo simple (HTML + vanilla JS) que consume la API REST

### Teoría

En la práctica anterior expusimos una API REST. Ahora construimos un **frontend mínimo** servido por el mismo Express que:

- Muestra estadísticas y la cadena.
- Lista el mempool.
- Permite consultar balance de una dirección.
- Permite crear una transacción (demo) y minar un bloque.
- Se actualiza automáticamente cada pocos segundos.

Esto ilustra cómo un explorador o wallet web podría interactuar con un nodo.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.  
**NO** es apto para producción porque:

- No hay autenticación, CSRF, HTTPS, rate limiting ni validación de entradas robusta.
- El frontend es vanilla JS sin framework, sin estado robusto y sin manejo de errores de red avanzado.
- No hay red P2P, consenso real, UTXO set optimizado ni script system.
- Las firmas y wallets son educativas (no HD, no producción).
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para practicar la integración frontend-backend en un entorno de laboratorio.

### Dependencias

```bash
cd week30
npm init -y
npm install elliptic express
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador. El servidor sirve tanto la API como el frontend estático.

### Resultados esperados (verificables)

- El servidor arranca y muestra la URL.
- Al abrir `http://localhost:3000` ves el panel con stats, cadena, mempool y formularios.
- Crear una transacción la añade al mempool (visible en la UI).
- Minar un bloque incluye las transacciones pendientes y actualiza la cadena.
- El balance se actualiza correctamente.
- La cadena permanece válida.

### Ejercicios

1. Ejecuta el servidor y abre el frontend. Observa la actualización automática.
2. Crea una transacción entre las wallets de demo y verifica que aparece en el mempool.
3. Mina un bloque y comprueba que la transacción pasa a la cadena y el mempool se vacía.
4. Añade un campo de búsqueda por hash de bloque o tx.
5. (Extra) Añade un gráfico simple de dificultad o número de transacciones por bloque (puedes usar Chart.js desde CDN).
6. (Extra) Haz que el frontend muestre un aviso claro de "PROTOTIPO EDUCATIVO".

### Próximo nivel

El laboratorio base está completo. Temas avanzados opcionales: WebSockets para actualizaciones en tiempo real, GraphQL, o estudiar exploradores reales (mempool.space).

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
