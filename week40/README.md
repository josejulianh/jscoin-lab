# JScoin Lab - Práctica 40 (Semana/Día 40) — Opcional avanzado

## Automatización educativa de pruebas con el runner nativo `node:test`

### Teoría

Después de las pruebas manuales con `assert` de la práctica anterior, el siguiente paso natural es **automatizar** la ejecución de pruebas usando el runner integrado de Node.js (`node:test`), disponible desde Node 18+.

**Ventajas educativas:**
- No requiere dependencias externas (Jest, Mocha, etc.).
- Sintaxis clara con `describe` / `it`.
- Ejecución con `node --test`.
- Ideal para CI educativo simple.

**Conceptos clave:**
- `node:test` para definir suites de pruebas.
- `node:assert` para aserciones.
- El archivo se puede ejecutar como demo (`node blockchain.js`) o como pruebas (`node --test blockchain.js`).

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- No tiene red P2P real, consenso Nakamoto, firmas ECDSA, UTXO completo, dificultad adaptativa de producción, ni protección real contra double-spending.
- Las pruebas son básicas y educativas; en producción se usan frameworks completos, cobertura de código (Istanbul/c8), CI/CD robusto, pruebas de carga, fuzzing y auditorías de seguridad.
- Cualquier uso con dinero real implica riesgo total de pérdida.

Sirve para entender cómo automatizar la verificación de un blockchain educativo.

### Dependencias

Ninguna. Solo Node.js 18+.

```bash
cd week40
npm init -y   # opcional
```

### Cómo ejecutar

```bash
# Demo
node blockchain.js

# Pruebas automatizadas
node --test blockchain.js
```

### Resultados esperados (verificables)

- La demo muestra una cadena válida.
- `node --test` ejecuta todas las pruebas y reporta éxito (todas pasan).
- Alterar el código de `isChainValid` hace que las pruebas fallen de forma visible.

### Ejercicios

1. Ejecuta `node --test blockchain.js` y comprueba que todas las pruebas pasan.
2. Introduce un error deliberado en `isChainValid()` y observa el reporte de fallo.
3. Añade una nueva prueba que verifique que el nonce aumenta tras minar.
4. (Extra) Crea un archivo `sample-workflow.yml` con un ejemplo de GitHub Actions que ejecute `node --test`.
5. (Extra) Investiga cómo añadir cobertura básica con `c8` o el reporter de Node.

### Próximo nivel

Temas opcionales: cobertura de código, pruebas de red simulada, o integración con frameworks de testing más avanzados.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
