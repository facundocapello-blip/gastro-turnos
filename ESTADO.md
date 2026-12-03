# ESTADO — gastro-turnos

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-03 · por: Claude Code
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\gastro-turnos`
- Rama de trabajo: `main` · Commit base: ver `git log -1` (sin pushear) · Sin commitear: nada
- Publicado: instructivo del prototipo (presentación con crítica de diseño): https://claude.ai/artifact/UqQfvP6b975o8z2j76x3yi · prototipo navegable como página de Claude, compartida públicamente por enlace: https://claude.ai/artifact/LP4m3DByoaQjP5JdgjV5x9 — fuente `prototipo/`; para actualizarla, republicar esos 6 archivos. Al día con Comanda (republicado 2026-12-03, versión 1796297793-f78b; fuentes de Google cargan dentro de claude.ai, consola sin errores) · guion de entrevistas como doc privado de Claude (editable): https://claude.ai/artifact/7sgY6yc5Xeb7GSF84zs8fL — la fuente sigue siendo `docs/entrevistas-palermo-2026-12-02.md` · Repo GitHub: https://github.com/facundocapello-blip/gastro-turnos (privado, creado 2026-12-02)
- Estable / rollback: no aplica
- En curso: nadie
- Qué se hizo: dirección visual «Comanda» (ticket de cocina impreso) aplicada a `prototipo/styles.css`, con el sistema documentado en el encabezado del CSS; elegida entre 3 opciones (Comanda, Pizarrón, Toldo; quedan en el historial, commit «tres opciones de diseño»). Crítica de diseño previa: 23/40 (`.impeccable/critique/`). Antes: guion de entrevistas Palermo (`docs/entrevistas-palermo-2026-12-02.md`: hipótesis H1–H6, reglas, reclutamiento, guiones de negocio y trabajador con tareas sobre el prototipo, hoja de notas y síntesis). Antes: investigación (`docs/investigacion-2026-12-02.md`, `docs/caba-2026-12-02.md`) y prototipo navegable del MVP en `prototipo/` (plan `docs/superpowers/plans/2026-12-02-prototipo-navegable.md`).
- Pruebas reales: `npm test` → 25/25 PASS (2026-12-03, tras Comanda); auditoría en navegador de 13 pantallas a 390×844: todo el texto ≥4,5:1, todo lo tocable ≥44px, 6 tamaños de letra, consola sin errores. Antes: 25/25 (2026-12-02), incluye arreglos de la revisión final. Recorrido manual en navegador (localhost:8080): publicar con tarifa bajo piso → postularse → elegir → fichar entrada/salida → valorar → favorito; admin aprobar, métricas, «ver como» trabajador con carnet vencido; vista 375×812; consola sin errores.
- Pendiente / errores: datos 🟡/🔴 sin verificar (alícuota IIBB, escala homologada, cantidad de locales); habilitación AGC para plataforma sin local es inferencia.
- Próxima tarea recomendada: arreglos acordados de la crítica (en orden: cobro y costo total en Publicar; accesibilidad de marcado: labels asociados, aria-current, estrellas; cancelar con confirmación visible y «Retirar postulación»/«No puedo ir») y republicar el prototipo. Después: reclutar y hacer las 20 entrevistas con el guion; volcar la síntesis anonimizada (códigos N/T) y decidir si se pasa al concierge. En paralelo: abogado laboralista y contador.
- Ramas remotas abiertas: ninguna
- Decisiones cerradas (no revertir): Argentina, CABA, polo piloto Palermo.

## Historial
- 2026-12-03 — Prototipo republicado en claude.ai con el diseño Comanda; fuentes y consola verificadas (Claude Code).
- 2026-12-03 — Crítica de diseño (23/40), 3 opciones visuales y aplicada «Comanda» al prototipo (Claude Code).
- 2026-12-02 — Presentación instructivo + crítica de diseño; arreglados los 2 hallazgos de gravedad 3 (trabajador ve «Asignado»; el aviso ya no promete WhatsApp) (Claude Code).
- 2026-12-02 — Prototipo publicado como página de Claude; cancelar turno pasa a doble toque y localStorage tolera fallos (Claude Code).
- 2026-12-02 — Guion de entrevistas del piloto Palermo con el prototipo; flujos postular→elegir→fichar verificados contra la lógica (Claude Code).
- 2026-12-02 — Prototipo navegable (HTML/JS vanilla, datos ficticios) con 19 tests (Claude Code).
- 2026-12-02 — Polo piloto elegido: Palermo (Claude Code).
- 2026-12-02 — Ciudad definida: CABA; agregado `docs/caba-2026-12-02.md` (Claude Code).
- 2026-12-02 — Proyecto creado con la investigación inicial (Claude Code).
