# T10 — Personajes stickman por tabla (propuesta de integración)

> **Origen:** kit-estudio-stickman (ideas y reglas, no código ajeno).
> **Stack destino:** VIDEOCODE (Three.js plano + Vite + JS).
> **Regla del plan:** solo se portan ideas, reglas y activos. No código ajeno de otro stack.
> **Confirmación:** usuario solicitó ejecutar pasos opcionales.

---

## 1. Concepto del kit (ideas a portar)

El kit define un personaje con **una línea de `ASPECTO`**:
```
ropa, prenda, pelo, gorro, gafas, barba, corbata, cuello, delantal, piel
```

Y una **ficha de 5 vistas** (`npm run ficha`): frente, espalda, perfil izq, perfil dcha, 3/4.

Esto permite generar un personaje con una sola línea de configuración, útil si VIDEOCODE pasa a historias con personajes.

Hoy VIDEOCODE solo tiene `libreria/personajeBailando.js` (personaje 3D caricaturesco articulado).

---

## 2. Propuesta de integración en VIDEOCODE

No se instala Remotion, React, react-three-fiber ni TypeScript. Se crea un módulo nuevo opcional en `libreria/` detrás de una bandera.

### 2.1 Tabla `ASPECTO` (adaptada a VIDEOCODE)

```js
// libreria/personajeStickman.js — esqueleto (solo ideas, sin implementar completamente)
export const ASPECTO_DEFECTO = {
  ropa: 'camisa',
  prenda: 'pantalon',
  pelo: 'corto',
  gorro: null,
  gafas: false,
  barba: false,
  corbata: false,
  cuello: 'redondo',
  delantal: false,
  piel: 'clara',
};
```

### 2.2 Ficha de 5 vistas

Las 5 vistas se generan rotando el personaje en Three.js (no se dibujan a mano como en el kit):
- frente (rotación Y = 0)
- espalda (rotación Y = π)
- perfil izq (rotación Y = π/2)
- perfil dcha (rotación Y = -π/2)
- 3/4 (rotación Y = π/4)

### 2.3 Módulo opcional

Crear `libreria/personajeStickman.js` como módulo nuevo que:
- Acepte `{ aspecto }` y devuelva un `THREE.Group` articulado
- Use primitivas de Three.js (cilindros para brazos/piernas, esfera para cabeza)
- Sea determinista (sin Math.random)
- Entre detrás de una bandera `--personajes=stickman`

---

## 3. Qué NO se porta (según el plan)

- Remotion, React, react-three-fiber, TypeScript
- El concepto de "salas en fila a lo largo de −z"
- `npx @remotion/install-whisper-cpp` (VIDEOCODE ya usa faster_whisper)

---

## 4. Estado

**No implementado.** Es una propuesta documentada. Para activarla:
1. Crear `libreria/personajeStickman.js` con la tabla `ASPECTO` y ficha de 5 vistas
2. Validar en un proyecto piloto (ej. `valvula_check`)
3. Detrás de bandera `--personajes=stickman`

---

## 5. Recomendación

VIDEOCODE ya tiene `libreria/personajeBailando.js` (personaje 3D articulado y bailando) que cubre la necesidad de personajes animados en 3D. T10 solo tiene sentido si se necesitan personajes **stickman 2D planos** con tabla de aspecto y 5 vistas específicas.
