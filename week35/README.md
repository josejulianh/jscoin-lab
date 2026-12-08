# JScoin Lab - Práctica 35 (Semana/Día 35)

## Cierre del laboratorio: Exportación de datos, métricas finales y checklist educativo de producción

### Teoría

Después de haber construido paso a paso un prototipo educativo de blockchain (bloques, PoW, transacciones firmadas, consenso básico, red simulada, API REST, WebSockets, autenticación, rate limiting y validación), llegamos al **cierre del laboratorio**.

En esta práctica final:

1. Añadimos **exportación de la cadena** a JSON y a un formato simple de CSV (bloques y transacciones).
2. Ampliamos las **métricas** (estadísticas de actividad, tiempo de actividad, resumen de wallets de demo).
3. Incluimos un **checklist educativo de producción** que resume qué falta para pasar de un laboratorio a un sistema real (y por qué este código nunca debe usarse con dinero real).

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado** y el **cierre del laboratorio**.

**NO** es apto para producción porque:

- No hay red P2P real, descubrimiento de peers, ni consenso distribuido (solo simulación local).
- No hay UTXO set optimizado, ni script system completo, ni verificación de doble gasto robusta a escala.
- La seguridad criptográfica es básica (elliptic solo para firmas educativas).
- No hay persistencia real en base de datos, ni backups, ni recuperación ante fallos.
- No hay HTTPS, gestión de secretos, auditoría, monitoreo ni protección contra ataques de red reales.
- Cualquier valor real de dinero está en riesgo total. **No uses este código con dinero real.**

Sirve únicamente para consolidar los conceptos aprendidos y reflexionar sobre la distancia entre un laboratorio y un sistema de producción.

### Dependencias

```bash
cd week35
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador.

Endpoints nuevos:
- `GET /export/json` → cadena completa en JSON
- `GET /export/csv` → transacciones en CSV
- `GET /metrics` → métricas ampliadas
- `GET /checklist` → checklist educativo de producción

### Resultados esperados (verificables)

- El servidor arranca y muestra el resumen final del laboratorio.
- `/export/json` devuelve la cadena válida.
- `/export/csv` genera un CSV descargable con las transacciones.
- `/metrics` muestra bloques, transacciones, balance de wallets de demo y uptime.
- La cadena permanece válida.

### Ejercicios

1. Ejecuta el servidor, mina un par de bloques y llama a `/export/json`. Verifica que la cadena sea válida.
2. Descarga el CSV de `/export/csv` y ábrelo en una hoja de cálculo.
3. Consulta `/metrics` y `/checklist`. Reflexiona sobre los puntos del checklist.
4. (Extra) Añade un campo más al CSV (por ejemplo, el hash del bloque).
5. (Extra) Crea un endpoint `/export/stats` que devuelva solo las métricas en formato JSON.

### Próximo nivel

¡Fin del laboratorio progresivo! Puedes explorar temas opcionales (oráculos, sharding educativo, privacidad básica) o estudiar implementaciones reales (Bitcoin Core, Ethereum clients, etc.).

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
