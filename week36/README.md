# JScoin Lab - Práctica 36 (Semana/Día 36) — Opcional avanzado

## Oráculos educativos básicos

### Teoría

Un **oráculo** es un mecanismo que introduce datos externos (precios, resultados, timestamps, etc.) en una blockchain, que de por sí es un sistema cerrado.

En sistemas reales los oráculos son complejos y críticos (Chainlink, Band Protocol, etc.) porque:
- El contrato/smart contract no puede consultar internet directamente.
- Hay que confiar en que el dato externo es correcto y no manipulado.
- Se usan redes de oráculos, firmas múltiples, incentivos económicos y mecanismos de disputa.

**En esta práctica educativa** simulamos un oráculo muy simplificado:
- Un "oráculo" que proporciona un precio simulado (por ejemplo, precio de JScoin en USD).
- El dato se incluye como una transacción especial o se almacena en el bloque.
- Verificación básica de que el dato proviene de una "fuente" conocida (en la demo usamos una firma simple o un valor firmado).

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- No hay red P2P real ni consenso distribuido.
- El oráculo es completamente simulado y controlado por el mismo proceso (no hay fuentes externas reales ni agregación).
- No hay mecanismos de disputa, incentivos, firmas múltiples de oráculos independientes ni resistencia a manipulación.
- La seguridad criptográfica es básica.
- Cualquier valor real de dinero está en riesgo total. **No uses este código con dinero real.**

Sirve únicamente para entender el concepto de “datos externos en la cadena” y por qué los oráculos reales son difíciles de implementar de forma segura.

### Dependencias

```bash
cd week36
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador.

Endpoints relevantes:
- `GET /oracle` → último precio del oráculo educativo
- `POST /oracle/update` → actualiza el precio (simulación, requiere token)
- El precio también se puede ver en `/metrics` y en la cadena

### Resultados esperados (verificables)

- El servidor arranca y muestra un precio inicial del oráculo.
- Puedes actualizar el precio con un token válido.
- Al minar un bloque se puede incluir el último valor del oráculo.
- La cadena permanece válida.

### Ejercicios

1. Ejecuta el servidor y consulta `/oracle`. Anota el precio.
2. Haz login, actualiza el precio con `POST /oracle/update` y vuelve a consultar.
3. Mina un bloque y verifica que el valor del oráculo queda registrado de alguna forma (mira `/metrics` o la cadena).
4. (Extra) Añade un segundo campo al oráculo (por ejemplo, “volumen”) y muestra ambos en el frontend.
5. (Extra) Reflexiona: ¿qué pasaría si el oráculo mintiera el precio? ¿Cómo lo solucionan los oráculos reales?

### Próximo nivel

Temas opcionales adicionales: sharding educativo, privacidad básica (zero-knowledge simplificado), o estudiar implementaciones reales de oráculos (Chainlink, etc.).

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
