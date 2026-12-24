# JScoin Lab - Práctica 41 (Semana/Día 41)

## Wallet educativa básica: generación de claves, firmas y verificación

### Teoría

Una **wallet** (cartera) en una criptomoneda es el conjunto de claves que permite controlar fondos:

- **Clave privada**: secreto que permite firmar transacciones (nunca se comparte).
- **Clave pública / dirección**: se deriva de la privada y sirve para recibir fondos.
- **Firma digital (ECDSA)**: demuestra que el dueño de la clave privada autorizó la transacción sin revelar la clave.

En esta práctica creamos una clase `Wallet` educativa que:
1. Genera un par de claves con la curva secp256k1 (la misma que Bitcoin).
2. Firma el hash de una transacción.
3. Permite verificar la firma de forma independiente.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- La clave privada se guarda en memoria y se muestra en logs (en producción nunca se expone).
- No hay almacenamiento seguro (hardware wallets, cifrado, BIP39, HD wallets).
- No hay gestión de UTXO real, change addresses, ni protección contra reuse de nonces.
- La red, el consenso y la seguridad son de laboratorio.
- Cualquier uso con dinero real implica riesgo total de pérdida.

Sirve para entender el flujo básico: generar claves → firmar → verificar → incluir en bloque.

### Dependencias

```bash
cd week41
npm init -y
npm install elliptic
```

### Cómo ejecutar

```bash
node blockchain.js
```

### Resultados esperados (verificables)

- Se generan dos wallets (Alice y Bob) con direcciones hexadecimales.
- Alice mina un bloque y recibe la recompensa (100).
- Alice firma y envía 40 a Bob.
- Los saldos finales son coherentes y la cadena es válida.
- La verificación de firma devuelve `true`.
- Alterar una transacción invalida la cadena.

### Ejercicios

1. Ejecuta el script y anota los saldos finales de Alice y Bob.
2. Modifica el monto de la transacción a 30 y comprueba que los saldos cambian correctamente.
3. Intenta firmar una transacción con la wallet de Bob en lugar de Alice (debe lanzar error).
4. Añade un método `exportPublicKey()` y `importPublicKey()` solo para la parte pública.
5. (Extra) Investiga qué es BIP32 / BIP39 y por qué no se implementan aquí.

### Próximo nivel

Persistencia de wallets (cifrado local educativo) o integración con un mempool más realista.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
