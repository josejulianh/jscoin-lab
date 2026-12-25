# JScoin Lab - Práctica 42 (Semana/Día 42)

## Persistencia educativa de wallets y historial de transacciones

### Teoría

En la práctica anterior creamos una wallet en memoria. Ahora añadimos **persistencia educativa**:

- Guardar la clave privada cifrada en un archivo JSON.
- Cargarla de nuevo con una contraseña.
- Consultar el historial de transacciones de una dirección.

Usamos `crypto` de Node (AES-256-CBC + scrypt) solo como demo. En producción se usan estándares como BIP39, cifrado con KDF robustos, almacenamiento seguro y nunca se guarda la privada en texto claro ni con contraseñas débiles.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- El cifrado usa una sal fija y una contraseña de ejemplo en el código.
- No hay derivación de claves de calidad (BIP39, Argon2, etc.).
- El archivo se guarda en disco sin permisos especiales.
- No hay hardware wallet, multi-sig, ni protección contra malware.
- Cualquier uso con fondos reales implica pérdida total.

Sirve para entender el flujo: generar → guardar cifrado → cargar → firmar → consultar historial.

### Dependencias

```bash
cd week42
npm init -y
npm install elliptic
```

### Cómo ejecutar

```bash
node blockchain.js
```

### Resultados esperados (verificables)

- Se crea una wallet, se guarda en `alice-wallet.json` y se carga correctamente.
- Alice mina, envía 25 a Bob y los saldos son coherentes.
- El historial de Alice muestra las transacciones (recibido y enviado).
- Cargar con contraseña incorrecta lanza error.
- La cadena permanece válida.

### Ejercicios

1. Ejecuta el script y revisa el archivo `alice-wallet.json` generado (no contiene la clave en claro).
2. Cambia el monto de la transacción y comprueba el historial.
3. Intenta cargar la wallet con una contraseña distinta y observa el error.
4. Añade un método `getBalanceHistory()` que muestre el saldo acumulado tras cada transacción.
5. (Extra) Investiga por qué BIP39 + mnemonic seeds es el estándar real y por qué no se implementa aquí.

### Próximo nivel

Integración de la wallet con un CLI más completo o exportación/importación de transacciones.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
