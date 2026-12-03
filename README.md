# gastro-turnos

App móvil para cubrir turnos de gastronomía a demanda (mozos, cocineros, ayudantes, barmans, personal de eventos) conectando trabajadores con restaurantes, bares, hoteles y catering. Lanzamiento local en CABA (Argentina).

- Investigación inicial (competidores, viabilidad legal, MVP, modelo de negocio): `docs/investigacion-2026-12-02.md`
- Ajustes para CABA (carnet AGC, IIBB, paritaria, mercado, plan de validación): `docs/caba-2026-12-02.md`
- Guion de entrevistas del piloto Palermo (10 negocios + 10 trabajadores, con el prototipo): `docs/entrevistas-palermo-2026-12-02.md`
- Estado: `ESTADO.md`

## Prototipo navegable

Maqueta clickeable del MVP (vistas Trabajador, Negocio y Admin) con **datos ficticios** de Palermo. No es la app final: no hay login, pagos ni backend; el estado se guarda en el navegador.

```
python -m http.server 8080 -d prototipo
```

Abrir http://localhost:8080. «Reiniciar demo» (abajo) vuelve a los datos iniciales; en Admin › «Ver como» se cambia de trabajador o negocio.

Tests de la lógica: `npm test` (Node 24, sin dependencias).
