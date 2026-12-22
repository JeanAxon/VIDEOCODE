# Guion Visual — `broma_concepto_transferencia` (Papel 2D Cinético / Cine)

**Continuidad de personajes (*raccord*):**
- **Protagonista (A):** `camisa: '#2D6CDF'`, `pelo: '#231A16'`, `rol: 'casual'`, mira a la derecha (`mirar: 1`) en interacciones.
- **Amigo (B):** `camisa: '#D97736'`, `pelo: '#1C222D'`, `rol: 'joven'`, mira a la izquierda (`mirar: -1`).
- **Agente / Analista Banco (C):** `camisa: '#475569'`, `corbata: '#1E293B'`, `rol: 'ejecutivo'`, `lentes: true`.

---

## Tanda 1 (Beats 01–05) — Gancho, escena cotidiana, escáner y congelamiento

### beat_01 (6.87 s) · Modo: narrativo (`alerta_critica`)
**Prueba del mudo:** Protagonista en la calle frente al banco sonríe enviando una transferencia desde su celular; al pulsar enviar, la pantalla salta en rojo y el banco enciende alerta.
| Tramo | Plano | Locación | Acción física muda | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–2.8 s | PG | Exterior banco (`crearEscenarioExteriorBanco`) | Protagonista camina contento mirando su celular frente al banco; peatones cruzan. | Dolly-in suave | Cartel "BANCO" |
| 2.8–6.87 s | PM | Primer plano frente al banco | Celular en mano (`celular_pro`) muestra `"Para drogas jaja"` → cambia a alerta roja + onda de choque; protagonista abre ojos en shock. | Push-in + sacudida | Pantalla celular |

### beat_02 (6.87 s) · Modo: narrativo (`cotidiano_calido`)
**Prueba del mudo:** Dos amigos en una sala/mesa después de cenar; A escribe en su celular riéndose, B sonríe relajado y A pulsa enviar despreocupado.
| Tramo | Plano | Locación | Acción física muda | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–3.5 s | PG | Sala cotidiana (`sala_casa`) | Protagonista (izq) y amigo (der) conversan relajados; A saca celular y escribe riéndose. | Dolly suave | Ninguno |
| 3.5–6.87 s | PD | Detalle celular + reacción | Celular muestra `$45 · "Para drogas jaja"` y botón Enviar pulsado; destello rápido y sonrisa confiada. | Push-in | Pantalla celular |

### beat_03 (9.17 s) · Modo: narrativo (`tecnico_preciso`)
**Prueba del mudo:** Dentro del banco / centro de datos, un haz escáner revisa transferencias en cadena sobre una laptop/pantalla de seguridad.
| Tramo | Plano | Locación | Acción física muda | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–4.4 s | PG | Oficina bancaria (`oficina_escritorio`) | Analista frente a `laptop_pro` y monitor; flujo de tarjetas/pagos cruzando por banda de revisión. | Tracking suave | "SEGURIDAD" |
| 4.4–9.17 s | PD | Escáner sobre concepto | Lupa/escáner rojo barre línea por línea el texto del concepto en pantalla y marca coincidencia. | Push-in + holandés leve | "CONCEPTO" |

### beat_04 (8.80 s) · Modo: narrativo (`alerta_critica`)
**Prueba del mudo:** Sobre la pantalla del filtro saltan etiquetas rojas con palabras prohibidas y el monitor se tiñe de alerta crítica mientras el analista señala la alarma.
| Tramo | Plano | Locación | Acción física muda | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–4.5 s | PM | Oficina seguridad (`oficina_escritorio`) | 3 fichas rojas ("DROGAS", "ARMAS", "LAVADO") brotan una a una del monitor con ondas de choque. | Cámara en mano | Fichas del sistema |
| 4.5–8.80 s | PR | Reacción de alerta | Analista señala la alarma roja en `laptop_pro`; chispas/pulsos de alerta en pantalla. | Push-in + sacudida | "ALERTA" |

### beat_05 (9.73 s) · Modo: narrativo (`nocturno_cine`)
**Prueba del mudo:** Cae un candado metálico que congela el pago y luego congela toda la cuenta bancaria mientras el protagonista queda paralizado mirando su celular.
| Tramo | Plano | Locación | Acción física muda | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–4.8 s | PM | Sala banco (`crearEscenarioSalaBanco`) | Transferencia detenida en seco por candado + escarcha (`crearClima2D` nieve/hielo). | Dolly-in + sacudida | "RETENIDO" |
| 4.8–9.73 s | PR | Protagonista con celular | El bloqueo se expande a toda la billetera/saldo (`billetera_monedas` congelada); protagonista en shock. | Push-in dramático | "SALDO BLOQUEADO" |

---

## Tanda 2 (Beats 06–10) — Prueba de 5 s, llamada inútil, fila de casos y efecto dominó

### beat_06 (7.80 s) · Modo: narrativo (`revelacion_editorial`)
**Prueba del mudo:** Protagonista revisa su historial en `celular_pro` en la sala de su casa y ve 3 pagos viejos de amigos con conceptos absurdos.

### beat_07 (7.50 s) · Modo: narrativo (`tension_urbana`)
**Prueba del mudo:** Pantalla dividida / OTS: protagonista llama agitado al banco; el agente telefónico niega con la cabeza señalando el candado "SIN PERMISO".

### beat_08 (8.70 s) · Modo: narrativo (`tecnico_preciso`)
**Prueba del mudo:** El expediente del protagonista cae en una oficina llena de pilas gigantes de carpetas (`contrato_legal`) con reloj de pared avanzando.

### beat_09 (8.47 s) · Modo: narrativo (`tension_urbana`)
**Prueba del mudo:** Reloj de pared gira varios días mientras se apilan facturas y comprobantes frente al protagonista frustrado.

### beat_10 (8.67 s) · Modo: narrativo (`alerta_critica`)
**Prueba del mudo:** En tienda/supermercado (`tienda_supermercado`), protagonista intenta pagar con tarjeta y salta "RECHAZADA" mientras la gente alrededor reacciona (`crearMultitudReaccion`).

---

## Tanda 3 (Beats 11–15) — Segundo afectado, símbolos raros, qué escribir y cierre compartible

### beat_11 (6.83 s) · Modo: narrativo (`alerta_critica`)
**Prueba del mudo:** En la casa del amigo (B), su celular suena con alerta amarilla/roja y su cuenta también queda marcada; B abre los ojos en shock.

### beat_12 (9.70 s) · Modo: narrativo (`revelacion_editorial`)
**Prueba del mudo:** Protagonista escribe signos raros `"???###"` en el celular; al intentar justificar un comprobante, el documento queda con tachón rojo.

### beat_13 (7.83 s) · Modo: narrativo (`alivio_solucion`)
**Prueba del mudo:** En `celular_pro` aparecen conceptos limpios aprobados uno a uno ("CENA", "RENTA", "PRÉSTAMO", "REPARACIÓN") con destello verde.

### beat_14 (9.10 s) · Modo: narrativo (`cotidiano_calido`)
**Prueba del mudo:** Protagonista guarda captura del chat en su celular, camina a la ventanilla de `crearEscenarioSalaBanco` y entrega su comprobante ordenado al agente.

### beat_15 (7.97 s) · Modo: narrativo (`alivio_solucion`)
**Prueba del mudo:** Exterior del banco soleado: candado abierto, transferencia en verde, protagonista celebra tranquilo y reenvía el aviso a su amigo (B).
