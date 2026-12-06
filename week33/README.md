# JScoin Lab - Práctica 33 (Semana/Día 33)

## Rate Limiting educativo y protección básica contra abuso de la API

### Teoría

Tras añadir autenticación básica (práctica 32), el siguiente paso natural en la construcción de una API más realista es protegerla contra **abuso** (spam de transacciones, minado excesivo, fuerza bruta en login).

En esta práctica educativa:

1. Implementamos un **rate limiter simple en memoria** (Map + timestamps) por dirección IP o por usuario autenticado.
2. Limitamos los endpoints sensibles (`/transaction`, `/mine`, `/login`) a un número máximo de peticiones por ventana de tiempo.
3. Devolvemos código 429 (Too Many Requests) cuando se supera el límite.
4. Mostramos cómo se puede extender con límites diferentes por endpoint.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:

- El rate limiter es solo en memoria (se pierde al reiniciar, no funciona en múltiples instancias).
- No hay almacenamiento distribuido (Redis), sliding windows precisos, ni bloqueo progresivo.
- No hay protección DDoS real, WAF, ni análisis de comportamiento.
- No hay HTTPS, ni gestión avanzada de tokens, ni auditoría completa.
- No hay red P2P, consenso real, UTXO set optimizado ni script system.
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para entender el concepto de rate limiting en un laboratorio.

### Dependencias

```bash
cd week33
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador (si existe frontend) o usa curl/Postman.

### Resultados esperados (verificables)

- El servidor arranca.
- Tras varias peticiones rápidas a `/login` o `/transaction` se recibe 429.
- Con token válido y dentro del límite, las operaciones funcionan.
- La cadena permanece válida.
- Los logs muestran cuando se bloquea una petición.

### Ejercicios

1. Ejecuta el servidor y haz más de 5 peticiones rápidas a `/login` (usa curl en un bucle). Verifica el 429.
2. Obtén un token y prueba el límite en `/transaction`.
3. Modifica los límites (windowMs y max) y observa el comportamiento.
4. Añade un límite más estricto solo para `/mine`.
5. (Extra) Implementa un contador por usuario autenticado además de por IP.
6. (Extra) Añade headers `X-RateLimit-Limit`, `X-RateLimit-Remaining` y `Retry-After`.

### Próximo nivel

Temas avanzados opcionales: rate limiting con Redis, JWT real con expiración y refresh, o cierre del laboratorio con checklist de producción.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
