# ESTADO — gastro-turnos

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-03 · por: Claude Code (nube)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\gastro-turnos`
- Rama de trabajo: `main` · Commit base: ver `git log -1` · Sin commitear: nada · **Pendiente de integrar:** rama `claude/review-prototipo-20261203`
- Publicado: instructivo del prototipo (presentación con crítica de diseño): https://claude.ai/artifact/UqQfvP6b975o8z2j76x3yi · prototipo navegable como página de Claude, compartida públicamente por enlace: https://claude.ai/artifact/LP4m3DByoaQjP5JdgjV5x9 — fuente `prototipo/`; para actualizarla, republicar esos 6 archivos. Al día con `d376b79` (NO incluye la rama `claude/review-prototipo-20261203`) (republicado 2026-12-03, versión 1796298149-4553; fuentes de Google cargan dentro de claude.ai, consola sin errores) · guion de entrevistas como doc privado de Claude (editable): https://claude.ai/artifact/7sgY6yc5Xeb7GSF84zs8fL — la fuente sigue siendo `docs/entrevistas-palermo-2026-12-02.md` · Repo GitHub: https://github.com/facundocapello-blip/gastro-turnos (privado, creado 2026-12-02)
- Estable / rollback: no aplica
- En curso: Claude (nube) · rediseño «Tablero + Filete» · rama `claude/rediseno-tablero-filete-20261203`
- Qué se hizo (rama `claude/review-prototipo-20261203`, sin integrar): arreglos de la revisión unslop-anything (`.unslop-anything/visits/`): «Reiniciar demo» pide confirmación y mide 44px; no se publica un turno pasado ni con Desde = Hasta; textos que prometían avisos, QR o fotos aclarados; «Invitar a un turno» → «Publicar un turno» (sin nota automática); «Postularme» y «Publicar turno» fijos al pie.
- Pruebas reales: `npm test` → 32/32 PASS (2026-12-03); recorrido en Chromium a 320×640, 375×740 y 1280×800: validaciones, confirmación de reinicio, campos de Publicar no tapados, sin errores de consola. Sin probar en teléfono real, zoom 200 % ni lector de pantalla.
- Pendiente / errores: datos 🟡/🔴 sin verificar (alícuota IIBB, escala homologada, cantidad de locales); habilitación AGC para plataforma sin local es inferencia.
- Próxima tarea recomendada: Facundo revisa e integra la rama; después republicar la página del prototipo y actualizar el doc publicado del guion (cambió «Escanear QR» por «Simular QR»). Luego, las 20 entrevistas. Quedan de la revisión: borrador de Publicar, foco tras cada acción, cierre a los 5 s, pestaña activa en detalle, aviso emergente que tapa las pestañas y detalles de formato.
- Ramas remotas abiertas: `claude/review-prototipo-20261203`
- Decisiones cerradas (no revertir): Argentina, CABA, polo piloto Palermo.

## Historial
- 2026-12-03 — Revisión unslop-anything (15/24) y arreglos en rama `claude/review-prototipo-20261203` (Claude Code, nube).
- 2026-12-03 — Arreglos de la crítica: cobro y costo total, accesibilidad de marcado, confirmaciones visibles, retirar postulación y «No puedo ir»; republicado (Claude Code).
- 2026-12-03 — Prototipo republicado en claude.ai con el diseño Comanda; fuentes y consola verificadas (Claude Code).
- 2026-12-03 — Crítica de diseño (23/40), 3 opciones visuales y aplicada «Comanda» al prototipo (Claude Code).
- 2026-12-02 — Presentación instructivo + crítica de diseño; arreglados los 2 hallazgos de gravedad 3 (trabajador ve «Asignado»; el aviso ya no promete WhatsApp) (Claude Code).
- 2026-12-02 — Prototipo publicado como página de Claude; cancelar turno pasa a doble toque y localStorage tolera fallos (Claude Code).
- 2026-12-02 — Guion de entrevistas del piloto Palermo con el prototipo; flujos postular→elegir→fichar verificados contra la lógica (Claude Code).
- 2026-12-02 — Prototipo navegable (HTML/JS vanilla, datos ficticios) con 19 tests (Claude Code).
- 2026-12-02 — Polo piloto elegido: Palermo (Claude Code).
- 2026-12-02 — Ciudad definida: CABA; agregado `docs/caba-2026-12-02.md` (Claude Code).
- 2026-12-02 — Proyecto creado con la investigación inicial (Claude Code).
