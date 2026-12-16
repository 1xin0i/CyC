# Calderones y Cataclismos
Juego de mesa multijugador web. Las reglas están en docs/Calderones y Cataclismos — reglas v2.md y son la fuente de verdad.

- TypeScript estricto en todo el proyecto.
- engine/ es lógica pura: sin red, sin UI, sin Math.random (usar el RNG con semilla del estado).
- Cada regla nueva lleva un test en vitest.
- Si una regla del manual es ambigua, preguntar antes de inventar.
- No hagas commits, dejame que yo los haga
- Explicar brevemente cada decisión técnica: estoy aprendiendo.