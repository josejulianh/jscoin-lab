# JScoin Lab

Laboratorio progresivo e **interactivo online** para aprender a desarrollar **JScoin**, una criptomoneda educativa inspirada en Bitcoin, usando JavaScript.

## Laboratorio interactivo (recomendado)

Abre el archivo `index.html` en el navegador o actívalo con GitHub Pages:

**URL del laboratorio:**  
https://josejulianh.github.io/jscoin-lab/

### Cómo activar GitHub Pages (1 minuto)
1. Ve a **Settings** del repositorio.
2. En el menú izquierdo, entra en **Pages**.
3. En **Source** elige **Deploy from a branch**.
4. Branch: `main`, Folder: `/ (root)`.
5. Guarda. En unos segundos estará disponible en la URL de arriba.

## Prácticas disponibles

| Práctica | Tema | Carpeta |
|-----------|------|---------|
| 1 (Semana 1) | Fundamentos: Bloques y Cadena | `week1/` |
| 2 (Semana/Día 2) | Prueba de Trabajo (PoW) simple | `week2/` |
| 3 (Semana/Día 3) | Transacciones y firmas digitales | `week3/` |
| 4 (Semana/Día 4) | Consenso básico (cadena más larga) | `week4/` |
| 5 (Semana/Día 5) | Redes y propagación básica de bloques | `week5/` |
| 6 (Semana/Día 6) | Seguridad básica (double-spending y validaciones) | `week6/` |
| 7 (Semana/Día 7) | Mejoras de red y sincronización de mempool | `week7/` |
| 8 (Semana/Día 8) | Dificultad adaptativa y consideraciones adicionales | `week8/` |
| 9 (Semana/Día 9) | Persistencia de la cadena y wallets simples | `week9/` |
| 10 (Semana/Día 10) | CLI interactivo, UTXO básico y cierre del laboratorio | `week10/` |
| 11 (Semana/Día 11) | Árboles de Merkle y verificación SPV educativa | `week11/` |
| 12 (Semana/Día 12) | Contratos inteligentes básicos educativos | `week12/` |
| 13 (Semana/Día 13) | Modelo UTXO básico educativo | `week13/` |
| 14 (Semana/Día 14) | Simulación multi-nodo educativa | `week14/` |
| 15 (Semana/Día 15) | Scripts básicos educativos (locking/unlocking) | `week15/` |
| 16 (Semana/Día 16) | Fees básicos educativos y Replace-By-Fee (RBF) simple | `week16/` |
| 17 (Semana/Día 17) | Estimación básica de fees y límites de mempool (eviction) | `week17/` |
| 18 (Semana/Día 18) | Estimación de fees basada en bloques confirmados y simulación de congestión | `week18/` |
| 19 (Semana/Día 19) | Explorador simple de la cadena y cierre del laboratorio | `week19/` |
| 20 (Semana/Día 20) | Multi-firma educativa básica (temas avanzados) | `week20/` |
| 21 (Semana/Día 21) | Contratos Hash Time-Locked (HTLC) educativos básicos | `week21/` |
| 22 (Semana/Día 22) | Canales de pago educativos básicos (inspirados en Lightning) | `week22/` |
| 23 (Semana/Día 23) | Watchtowers educativos básicos | `week23/` |
| 24 (Semana/Día 24) | Reorganizaciones de cadena (reorgs) y bloques huérfanos educativos | `week24/` |
| 25 (Semana/Día 25) | Simulación educativa de ataque del 51% y detección básica | `week25/` |
| 26 (Semana/Día 26) | Selfish Mining educativo y detección básica | `week26/` |
| 27 (Semana/Día 27) | Ataques Eclipse y Sybil educativos básicos | `week27/` |
| 28 (Semana/Día 28) | Cierre avanzado: estadísticas, exportación y lecciones de producción | `week28/` |
| 29 (Semana/Día 29) | API REST educativa básica con Express | `week29/` |
| 30 (Semana/Día 30) | Frontend educativo simple (HTML + vanilla JS) | `week30/` |
| 31 (Semana/Día 31) | Actualizaciones en tiempo real con WebSockets educativos | `week31/` |
| 32 (Semana/Día 32) | Autenticación educativa básica con tokens | `week32/` |
| 33 (Semana/Día 33) | Rate Limiting educativo y protección básica de la API | `week33/` |
| 34 (Semana/Día 34) | Validación de entradas, middleware de errores y logging educativo | `week34/` |
| 35 (Semana/Día 35) | Cierre del laboratorio: Exportación de datos, métricas finales y checklist educativo | `week35/` |
| 36 (Semana/Día 36) | Oráculos educativos básicos (opcional avanzado) | `week36/` |
| 37 (Semana/Día 37) | Sharding educativo básico (opcional avanzado) | `week37/` |
| 38 (Semana/Día 38) | Privacidad educativa básica: ZK preimagen (opcional avanzado) | `week38/` |
| 39 (Semana/Día 39) | Testing educativo: pruebas unitarias con assert nativo | `week39/` |
| 40 (Semana/Día 40) | Automatización educativa de pruebas con node:test | `week40/` |
| 41 (Semana/Día 41) | Wallet educativa básica: claves, firmas y verificación | `week41/` |
| 42 (Semana/Día 42) | Persistencia educativa de wallets y historial | `week42/` |
| 43 (Semana/Día 43) | CLI educativo interactivo para gestión de wallets | `week43/` |
| 44 (Semana/Día 44) | Exportación e importación de la cadena completa | `week44/` |
| 45 (Semana/Día 45) | API REST educativa para exportar/importar cadena remotamente | `week45/` |
| 46 (Semana/Día 46) | WebSockets educativos para notificaciones en tiempo real (export/import/mine) | `week46/` |

### Ejecución Node

```bash
node week1/blockchain.js
node week2/blockchain.js
cd week3 && npm init -y && npm install elliptic && node blockchain.js
cd week4 && npm init -y && npm install elliptic && node blockchain.js
cd week5 && npm init -y && npm install elliptic && node blockchain.js
cd week6 && npm init -y && npm install elliptic && node blockchain.js
cd week7 && npm init -y && npm install elliptic && node blockchain.js
cd week8 && npm init -y && npm install elliptic && node blockchain.js
cd week9 && npm init -y && npm install elliptic && node blockchain.js
cd week10 && npm init -y && npm install elliptic && node blockchain.js
cd week11 && npm init -y && npm install elliptic && node blockchain.js
cd week12 && npm init -y && npm install elliptic && node blockchain.js
cd week13 && npm init -y && npm install elliptic && node blockchain.js
cd week14 && npm init -y && npm install elliptic && node blockchain.js
cd week15 && npm init -y && npm install elliptic && node blockchain.js
cd week16 && npm init -y && npm install elliptic && node blockchain.js
cd week17 && npm init -y && npm install elliptic && node blockchain.js
cd week18 && npm init -y && npm install elliptic && node blockchain.js
cd week19 && npm init -y && npm install elliptic && node blockchain.js
cd week20 && npm init -y && npm install elliptic && node blockchain.js
cd week21 && npm init -y && npm install elliptic && node blockchain.js
cd week22 && npm init -y && npm install elliptic && node blockchain.js
cd week23 && npm init -y && npm install elliptic && node blockchain.js
cd week24 && npm init -y && npm install elliptic && node blockchain.js
cd week25 && npm init -y && npm install elliptic && node blockchain.js
cd week26 && npm init -y && npm install elliptic && node blockchain.js
cd week27 && npm init -y && npm install elliptic && node blockchain.js
cd week28 && npm init -y && npm install elliptic && node blockchain.js
cd week29 && npm init -y && npm install elliptic express && node blockchain.js
cd week30 && npm init -y && npm install elliptic express && node blockchain.js
cd week31 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week32 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week33 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week34 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week35 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week36 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week37 && npm init -y && npm install elliptic express ws && node blockchain.js
cd week38 && npm init -y && node blockchain.js
cd week39 && npm init -y && node blockchain.js
cd week40 && npm init -y && node blockchain.js
cd week40 && node --test blockchain.js
cd week41 && npm init -y && npm install elliptic && node blockchain.js
cd week42 && npm init -y && npm install elliptic && node blockchain.js
cd week43 && npm init -y && npm install elliptic && node blockchain.js
cd week44 && npm init -y && npm install elliptic && node blockchain.js
cd week45 && npm init -y && npm install elliptic express && node blockchain.js
cd week46 && npm init -y && npm install elliptic express ws && node blockchain.js
```

**Importante**: Todo es un prototipo educativo. No tiene red P2P real, consenso de producción ni seguridad de nivel producción. Laboratorio progresivo finalizado en la práctica 35. Las prácticas 36+ son temas opcionales avanzados.

## Progreso

- [x] Semana/Día 1: Fundamentos
- [x] Semana/Día 2: PoW
- [x] Semana/Día 3: Transacciones y firmas
- [x] Semana/Día 4: Consenso básico
- [x] Semana/Día 5: Redes y propagación básica
- [x] Semana/Día 6: Seguridad básica (double-spending)
- [x] Semana/Día 7: Mejoras de red y sincronización de mempool
- [x] Semana/Día 8: Dificultad adaptativa y consideraciones adicionales
- [x] Semana/Día 9: Persistencia de la cadena y wallets simples
- [x] Semana/Día 10: CLI interactivo, UTXO básico y cierre del laboratorio
- [x] Semana/Día 11: Árboles de Merkle y verificación SPV educativa
- [x] Semana/Día 12: Contratos inteligentes básicos educativos
- [x] Semana/Día 13: Modelo UTXO básico educativo
- [x] Semana/Día 14: Simulación multi-nodo educativa
- [x] Semana/Día 15: Scripts básicos educativos (locking/unlocking)
- [x] Semana/Día 16: Fees básicos educativos y Replace-By-Fee (RBF) simple
- [x] Semana/Día 17: Estimación básica de fees y límites de mempool (eviction)
- [x] Semana/Día 18: Estimación de fees basada en bloques confirmados y simulación de congestión
- [x] Semana/Día 19: Explorador simple de la cadena y cierre del laboratorio
- [x] Semana/Día 20: Multi-firma educativa básica (temas avanzados opcionales)
- [x] Semana/Día 21: Contratos Hash Time-Locked (HTLC) educativos básicos
- [x] Semana/Día 22: Canales de pago educativos básicos (inspirados en Lightning)
- [x] Semana/Día 23: Watchtowers educativos básicos
- [x] Semana/Día 24: Reorganizaciones de cadena (reorgs) y bloques huérfanos educativos
- [x] Semana/Día 25: Simulación educativa de ataque del 51% y detección básica
- [x] Semana/Día 26: Selfish Mining educativo y detección básica
- [x] Semana/Día 27: Ataques Eclipse y Sybil educativos básicos
- [x] Semana/Día 28: Cierre avanzado (estadísticas, exportación y lecciones de producción)
- [x] Semana/Día 29: API REST educativa básica con Express
- [x] Semana/Día 30: Frontend educativo simple (HTML + vanilla JS)
- [x] Semana/Día 31: Actualizaciones en tiempo real con WebSockets educativos
- [x] Semana/Día 32: Autenticación educativa básica con tokens
- [x] Semana/Día 33: Rate Limiting educativo y protección básica de la API
- [x] Semana/Día 34: Validación de entradas, middleware de errores y logging educativo
- [x] Semana/Día 35: Cierre del laboratorio - Exportación, métricas y checklist educativo
- [x] Semana/Día 36: Oráculos educativos básicos (opcional avanzado)
- [x] Semana/Día 37: Sharding educativo básico (opcional avanzado)
- [x] Semana/Día 38: Privacidad educativa básica: ZK preimagen (opcional avanzado)
- [x] Semana/Día 39: Testing educativo con assert nativo (opcional avanzado)
- [x] Semana/Día 40: Automatización educativa de pruebas con node:test (opcional avanzado)
- [x] Semana/Día 41: Wallet educativa básica: claves, firmas y verificación
- [x] Semana/Día 42: Persistencia educativa de wallets y historial
- [x] Semana/Día 43: CLI educativo interactivo para gestión de wallets
- [x] Semana/Día 44: Exportación e importación de la cadena completa
- [x] Semana/Día 45: API REST educativa para exportar/importar cadena remotamente
- [x] Semana/Día 46: WebSockets educativos para notificaciones en tiempo real (export/import/mine)
