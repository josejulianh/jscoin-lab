# JScoin Lab - Práctica 39 (Semana/Día 39) — Opcional avanzado

## Testing educativo: pruebas unitarias y de integración con el módulo `assert` nativo de Node.js

### Teoría

Después de haber construido bloques, cadenas, PoW, transacciones, consenso, redes y seguridad en prototipos educativos, el siguiente paso natural es **verificar automáticamente** que el código se comporta como esperamos.

En esta práctica usamos únicamente el módulo nativo **`assert`** de Node.js (sin Jest, Mocha ni otras dependencias). Esto es ideal para un laboratorio educativo porque:

- No añade dependencias.
- Es ligero y fácil de entender.
- Permite pruebas unitarias (funciones aisladas) y de integración (cadena completa).

**Conceptos clave:**
- `assert.strictEqual(actual, expected)` — igualdad estricta.
- `assert.ok(value)` — comprueba que el valor es truthy.
- `assert.throws(fn)` — verifica que una función lance un error.
- Pruebas de la validez de la cadena, del PoW y de la inmutabilidad básica.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- No tiene red P2P real, consenso Nakamoto, firmas ECDSA, UTXO completo, dificultad adaptativa de producción, ni protección real contra double-spending.
- Las pruebas son básicas y educativas; en producción se usan frameworks completos (Jest, Mocha, etc.), cobertura de código, CI/CD, fuzzing y auditorías de seguridad.
- Cualquier uso con dinero real implica riesgo total de pérdida.

Sirve para entender cómo se verifica un blockchain educativo y por qué las pruebas son esenciales.

### Dependencias

Ninguna. Solo Node.js nativo.

```bash
cd week39
npm init -y   # opcional
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script ejecuta una pequeña demo y luego la suite de pruebas. Si todo es correcto verás mensajes de éxito.

### Resultados esperados (verificables)

- La cadena se crea y mina correctamente.
- `isChainValid()` devuelve `true` inicialmente.
- Tras alterar un bloque, `isChainValid()` devuelve `false`.
- Las aserciones pasan (no se lanzan errores de `assert`).
- Se muestra el resumen de pruebas pasadas.

### Ejercicios

1. Ejecuta el código y comprueba que todas las pruebas pasan.
2. Introduce a propósito un error en `isChainValid()` y observa cómo fallan las pruebas.
3. Añade una nueva prueba que verifique que el nonce aumenta después de minar.
4. (Extra) Añade una prueba de que el hash del bloque anterior coincide correctamente.
5. (Extra) Investiga cómo se haría lo mismo con el runner nativo `node:test` (Node 18+) o con Jest.

### Próximo nivel

Temas opcionales: cobertura de código, pruebas de red simulada, o integración con un framework de testing.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
