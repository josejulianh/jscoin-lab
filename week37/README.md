# JScoin Lab - Práctica 37 (Semana/Día 37) — Opcional avanzado

## Sharding educativo básico

### Teoría

El **sharding** es una técnica de escalabilidad que divide la blockchain en múltiples "shards" (cadenas o particiones) para que diferentes nodos procesen transacciones en paralelo, aumentando el throughput.

En sistemas reales (Ethereum 2.0 / Danksharding, Near, etc.) el sharding es extremadamente complejo:
- Coordinación entre shards
- Cross-shard transactions
- Seguridad de cada shard (para evitar ataques al shard más débil)
- Beacon chain o capa de coordinación
- Data availability, etc.

**En esta práctica educativa** simulamos un sharding muy simplificado:
- Varios "shards" locales (arrays de bloques independientes).
- Asignación de transacciones a un shard basada en el hash de la dirección de destino (módulo número de shards).
- Minado independiente por shard.
- Una función simple para "consultar" todos los shards.
- No hay comunicación real entre shards ni finalidad cruzada.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:
- Todo ocurre en un solo proceso Node.js (no hay nodos reales ni distribución).
- No hay P2P, consenso entre shards, ni protección contra ataques de shard.
- Las transacciones cross-shard son solo simuladas (no hay atomicidad real).
- La seguridad criptográfica es básica.
- Cualquier valor real de dinero está en riesgo total. **No uses este código con dinero real.**

Sirve únicamente para visualizar el concepto de "dividir la carga" y entender por qué el sharding real es tan difícil.

### Dependencias

```bash
cd week37
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador.

Endpoints relevantes:
- `GET /shards` → estado de todos los shards
- `GET /shards/:id` → cadena de un shard concreto
- `POST /transaction` → la transacción se asigna automáticamente a un shard
- `POST /mine` → mina el shard indicado (o el que corresponda)

### Resultados esperados (verificables)

- El servidor arranca con varios shards (por defecto 3).
- Al añadir transacciones se asignan a shards diferentes según la dirección.
- Puedes minar cada shard por separado.
- `/shards` muestra el resumen de cada cadena.
- Todas las cadenas permanecen válidas internamente.

### Ejercicios

1. Ejecuta el servidor y consulta `/shards`. Anota cuántos bloques tiene cada uno.
2. Crea varias transacciones con diferentes direcciones destino y observa a qué shard van.
3. Mina el shard 0 y luego el shard 1. Verifica que las cadenas crecen de forma independiente.
4. (Extra) Añade un endpoint que calcule el balance total sumando todos los shards.
5. (Extra) Reflexiona: ¿qué problemas aparecen cuando una transacción afecta a dos shards a la vez? ¿Cómo lo resuelven las redes reales?

### Próximo nivel

Temas opcionales adicionales: privacidad básica (zero-knowledge simplificado), o estudiar implementaciones reales de sharding (Ethereum Danksharding, Near Protocol, etc.).

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
