# JScoin Lab - Práctica 34 (Semana/Día 34)

## Validación de entradas, middleware de errores y logging educativo

### Teoría

Después de rate limiting (práctica 33), el siguiente paso natural es **validar y sanitizar las entradas** y manejar errores de forma consistente para hacer la API más robusta y segura (educativamente).

En esta práctica educativa:

1. Añadimos un **middleware de validación** simple para los cuerpos de las peticiones (campos requeridos, tipos, rangos).
2. Implementamos un **middleware de errores centralizado** que captura excepciones y devuelve respuestas JSON consistentes.
3. Añadimos **logging básico** (console con timestamps y niveles) de las peticiones y errores.
4. Mostramos cómo rechazar datos malformados antes de llegar a la lógica de negocio.

**Importante — Prototipo educativo vs. sistemas de producción:**

Este código es un **prototipo educativo extremadamente simplificado**.

**NO** es apto para producción porque:

- La validación es manual y básica (no usa esquemas como Joi/Zod ni sanitización profunda).
- El logging es solo a consola (no hay niveles persistentes, rotación, ni sistemas como Winston/Pino + ELK).
- No hay protección contra inyecciones avanzadas, XSS, ni validación de firmas real más allá de lo educativo.
- No hay HTTPS, ni gestión de secretos, ni auditoría completa.
- No hay red P2P, consenso real, UTXO set optimizado ni script system.
- Cualquier valor real de dinero está en riesgo total. No uses este código con dinero real.

Sirve únicamente para entender el concepto de validación de entradas y manejo de errores en un laboratorio.

### Dependencias

```bash
cd week34
npm init -y
npm install elliptic express ws
```

### Cómo ejecutar

```bash
node blockchain.js
```

Abre `http://localhost:3000` en el navegador o usa curl/Postman.

### Resultados esperados (verificables)

- El servidor arranca con logs de inicio.
- Peticiones con datos inválidos (amount negativo, campos faltantes) reciben 400 con mensaje claro.
- Errores no controlados se capturan y devuelven 500 sin filtrar detalles internos.
- Los logs muestran timestamp, método, ruta y resultado de cada petición relevante.
- La cadena permanece válida tras operaciones correctas.

### Ejercicios

1. Ejecuta el servidor y envía una transacción con `amount: -10`. Verifica el 400.
2. Envía un cuerpo vacío a `/transaction` y observa el error de validación.
3. Fuerza un error (por ejemplo, privateKey inválida) y verifica que el middleware de errores lo captura.
4. Modifica el middleware de validación para añadir más reglas (fee máximo, longitud de dirección).
5. (Extra) Añade un endpoint `/health` que devuelva el estado de la cadena y el número de errores recientes.
6. (Extra) Implementa un contador simple de errores en memoria y exponlo en `/stats`.

### Próximo nivel

Temas avanzados opcionales: validación con esquemas (Zod), logging estructurado, o cierre del laboratorio con checklist de producción.

**Advertencia**: Todo el laboratorio es un prototipo educativo. No uses este código con dinero real ni en entornos de producción.
