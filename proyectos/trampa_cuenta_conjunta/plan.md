# Plan del proyecto `trampa_cuenta_conjunta`

> **Archivo maestro ejecutable (con candados y estado vivo de `estado_plan.mjs`):**
> Ver [`PLAN_MAESTRO_trampa_cuenta_conjunta.md`](PLAN_MAESTRO_trampa_cuenta_conjunta.md).
>
> **Por qué el plan completo vive en `PLAN_MAESTRO_trampa_cuenta_conjunta.md`:** durante la segunda opinión de `opencode/deepseek-v4.1-flash-free` (`run_rrc1yf7f22a3ff`) se verificó en `scripts/estado_plan.mjs` (`resolverRutaPlan` y `verificarCompuertasPublicacion`) que el motor solo activa el bloque `AUTO:ESTADO_PLAN` y las compuertas obligatorias de `mezcla:pro --publicar` / `render:rapido` cuando el archivo sigue el patrón `PLAN_MAESTRO_<id>.md`. Este `plan.md` se mantiene como entrada directa en la carpeta para evitar duplicar contenido que pueda desincronizarse.
