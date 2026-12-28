# JScoin Lab - Práctica 43 (Semana/Día 43)

## CLI educativo interactivo para gestión de wallets

### Teoría

En las prácticas anteriores creamos wallets con persistencia cifrada. Ahora añadimos un **CLI educativo** basado en `readline` de Node para interactuar con ellas de forma práctica:

- Crear y guardar una wallet.
- Cargarla con contraseña.
- Consultar saldo e historial.
- Minar bloques (recompensa educativa).
- Crear, firmar y añadir transacciones al mempool.

El CLI demuestra el flujo real de un usuario: gestionar claves, firmar y consultar estado, todo de forma local y simplificada.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- El CLI corre en el mismo proceso y no tiene autenticación real ni aislamiento.
- El cifrado de la wallet sigue siendo demo (sal fija, AES básico).
- No hay red P2P, consenso real, UTXO completo, fees, ni protección de la clave privada en memoria.
- El input del usuario no está sanitizado de forma robusta.
- Cualquier uso con fondos reales implica pérdida total.

Sirve para practicar la interacción usuario-wallet-cadena en un entorno controlado.

### Dependencias

```bash
cd week43
npm init -y
npm install elliptic
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script primero ejecuta una **demo automática** con resultados verificables y luego arranca el CLI interactivo.

### Resultados esperados (verificables)

- La demo automática muestra saldos coherentes y cadena válida.
- En el CLI puedes `create`, `load`, `mine`, `send`, `balance` y `history`.
- Las transacciones firmadas se aceptan y los saldos se actualizan al minar.
- Cargar con contraseña incorrecta muestra error.
- El comando `status` reporta la validez de la cadena.

### Ejercicios

1. Ejecuta el script, completa la demo y luego usa el CLI: crea una wallet, mina dos veces y consulta el saldo.
2. Carga la wallet en una nueva ejecución y envía una cantidad a una dirección inventada (o a otra wallet que crees).
3. Usa `history` y verifica que las transacciones aparecen correctamente.
4. Añade un comando `export` que guarde el historial en un archivo JSON.
5. (Extra) Investiga cómo un CLI de producción (como `bitcoin-cli`) se comunica con un nodo daemon y por qué no se hace así aquí.

### Próximo nivel

Exportación/importación de la cadena completa o integración con una API REST educativa.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
