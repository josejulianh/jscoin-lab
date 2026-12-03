# JScoin Lab - Práctica 32 (Semana/Día 32)

## Autenticación educativa básica con tokens y endpoints protegidos

### Teoría

Después de las actualizaciones en tiempo real (práctica 31), un paso natural hacia sistemas más realistas es añadir **autenticación**.

En esta práctica educativa:

1. Un endpoint `/login` genera un **token simple** (simulado con HMAC-SHA256) asociado a una dirección/wallet.
2. Los endpoints sensibles (`/transaction` y `/mine`) requieren el token en el header `Authorization: Bearer <token>`.
3. El WebSocket también puede validar el token en la conexión inicial (opcional en este prototipo).
4. Se muestra cómo proteger operaciones que modifican el estado.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:

- El "token" es un HMAC simple sin expiración real, refresh, revocation ni rotación.
- No hay HTTPS/WSS, rate limiting, CSRF, ni gestión segura de secretos.
- Las contraseñas/credenciales son hardcodeadas o inexistentes (login por dirección).
- No hay base de datos de usuarios, roles, ni auditoría.
- No hay red P2P, consenso real, UTXO set optimizado ni script system.
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para entender el concepto de autenticación por token en un laboratorio.

### Dependencias

```bash
cd week32
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador.

### Resultados esperados (verificables)

- El servidor arranca.
- Sin token, `POST /transaction` y `POST /mine` devuelven 401.
- Tras obtener token en `/login`, las operaciones protegidas funcionan.
- La cadena permanece válida.
- El frontend muestra el flujo de login (si se implementa).

### Ejercicios

1. Ejecuta el servidor y prueba los endpoints protegidos con y sin token (usa curl o el frontend).
2. Añade expiración simple al token (timestamp + secret).
3. Protege también el WebSocket: rechaza conexiones sin token válido.
4. (Extra) Añade un endpoint `/logout` que invalide el token (lista de tokens revocados en memoria).
5. (Extra) Muestra en el frontend un formulario de login y guarda el token en localStorage.

### Próximo nivel

Temas avanzados opcionales: JWT real (jsonwebtoken), OAuth, roles, o estudiar autenticación en exploradores y wallets reales. O cierre definitivo del laboratorio.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
