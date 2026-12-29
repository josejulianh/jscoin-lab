# JScoin Lab - Práctica 44 (Semana/Día 44)

## Exportación e importación de la cadena completa

### Teoría

En prácticas anteriores construimos la cadena, wallets y un CLI. Ahora añadimos la capacidad de **exportar e importar la cadena completa** a un archivo JSON. Esto permite:

- Hacer copias de seguridad educativas de la cadena.
- Compartir el estado de la cadena entre ejecuciones o nodos simulados.
- Restaurar el estado y verificar su integridad.

El formato es un JSON simple con los bloques, transacciones y metadatos. Al importar se reconstruyen los objetos y se valida la cadena.

**Importante — Prototipo educativo vs. sistemas aptos para producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- La serialización no incluye todos los campos de producción (Merkle roots, difficulty bits reales, etc.).
- No hay verificación criptográfica avanzada del archivo exportado ni firmas de la cadena.
- El archivo es texto plano JSON sin cifrado ni integridad fuerte (solo la validación de la cadena al cargar).
- No hay sincronización P2P, consenso real ni protección contra archivos maliciosos.
- Cualquier uso con fondos reales implica pérdida total.

Sirve para practicar persistencia de estado y restauración en un entorno controlado.

### Dependencias

```bash
cd week44
npm init -y
npm install elliptic
```

### Cómo ejecutar

```bash
node blockchain.js
```

El script primero ejecuta una **demo automática** (exporta, importa y verifica) y luego arranca el CLI interactivo con los nuevos comandos.

### Resultados esperados (verificables)

- La demo exporta la cadena a `chain-backup.json`, la importa en una nueva instancia y confirma que `isChainValid() === true` y los saldos coinciden.
- En el CLI puedes usar `export` e `import` y luego `status` para verificar.
- Tras importar, los saldos y el historial se mantienen.
- Si modificas manualmente el JSON y reimportas, la validación falla (opcional en ejercicios).

### Ejercicios

1. Ejecuta el script, completa la demo y observa el archivo `chain-backup.json`.
2. En el CLI, mina algunos bloques, exporta la cadena y luego importa en una nueva ejecución.
3. Compara los saldos antes y después de la importación.
4. Modifica el JSON exportado (cambia un amount) y comprueba que `isChainValid()` devuelve false tras importar.
5. (Extra) Añade un campo de checksum (hash del JSON) para detectar alteraciones del archivo.

### Próximo nivel

Integración con una API REST educativa para consultar/exportar la cadena remotamente.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
