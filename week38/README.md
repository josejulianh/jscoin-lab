# JScoin Lab - Práctica 38 (Semana/Día 38) — Opcional avanzado

## Privacidad educativa básica: prueba de conocimiento de preimagen (Zero-Knowledge simplificado)

### Teoría

Una **prueba de conocimiento cero (Zero-Knowledge Proof, ZKP)** permite demostrar que conoces un secreto sin revelarlo.

En esta práctica educativa simulamos el caso clásico más simple:

- Existe un **secreto** `secret` (por ejemplo una contraseña o un valor).
- Se publica el hash `H = SHA256(secret)`.
- El prover demuestra que conoce `secret` tal que `SHA256(secret) === H`, **sin revelar** el valor de `secret`.

**Cómo lo hacemos de forma educativa (no criptográficamente segura como ZKP real):**

1. El prover elige un valor aleatorio `r` (nonce/commit).
2. Calcula un commitment `C = SHA256(secret + r)`.
3. Envía `C` al verificador.
4. Se deriva un desafío del commitment (estilo Fiat-Shamir educativo).
5. Se verifica la consistencia sin revelar el secreto completo.

**Versión simplificada de esta práctica:**

Usamos un esquema de **commitment de hash** y una verificación educativa.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es una prueba de conocimiento cero criptográficamente segura ni apta para producción porque:
- No usa protocolos ZK reales (zk-SNARKs, zk-STARKs, Bulletproofs, etc.).
- El "desafío" y la verificación son educativos y no resisten ataques sofisticados.
- No hay setup confiable, circuitos, ni seguridad de conocimiento cero formal.
- Cualquier valor real de dinero o privacidad real está en riesgo total. **No uses este código con dinero real ni para privacidad real.**

Sirve únicamente para entender el concepto de “demostrar conocimiento sin revelar el secreto” y por qué los ZKP reales son complejos.

### Dependencias

```bash
cd week38
npm init -y
# No se requieren dependencias extra (usa crypto nativo de Node.js)
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script muestra una demo en consola de la prueba de preimagen y registra el hash público en una cadena educativa.

### Resultados esperados (verificables)

- Se genera un secreto y su hash público.
- Se construye un commitment.
- Se verifica correctamente cuando el prover conoce el secreto.
- Falla la verificación si se intenta con un secreto incorrecto.
- El hash público queda registrado en un bloque educativo.

### Ejercicios

1. Ejecuta el código y observa la demo con secreto correcto.
2. Modifica el código para probar con un secreto incorrecto y verifica que falla.
3. Añade un campo “timestamp” al commitment y comprueba que la verificación sigue funcionando.
4. (Extra) Integra el hash público como dato especial en una transacción de la cadena y mina un bloque.
5. (Extra) Investiga qué son zk-SNARKs y por qué se usan en blockchains de privacidad (Zcash, etc.).

### Próximo nivel

Temas opcionales adicionales: estudiar implementaciones reales de ZK (snarkjs + circom, o1js, etc.) o privacidad con commitments más avanzados.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
