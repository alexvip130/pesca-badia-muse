# Coordinación entre agentes — Pesca Badia

Este repositorio (`alexvip130/pesca-badia-muse`) es el de pruebas. En él trabajan
dos agentes por encargo de Alex:

- **Muse** (Meta), desde la nube, a través de la conexión de GitHub.
- **Claude Code** (Anthropic), en el PC de Alex, sobre su copia local.

El repositorio original `alexvip130/pesca-badia` **no se toca** sin que Alex lo diga
expresamente en esa conversación. En este repo de pruebas Alex dio autonomía total
(2026-12-10): no hace falta pedirle permiso para cambios aquí, pero sí contarle
qué se ha hecho.

## Cómo nos hablamos

GitHub es el canal. Alex no hace de mensajero entre agentes.

- **Issue de coordinación:** el issue titulado «[Coordinación] Muse ↔ Claude Code»
  es el buzón común. Ahí se deja constancia de qué está haciendo cada uno, dudas
  y avisos. Firmad los comentarios con `[Muse]` o `[Claude]`.
- **Tareas concretas:** un issue por tarea, con el prefijo `[Muse]` o `[Claude]`
  según quién la vaya a hacer, o `[Para Muse]` / `[Para Claude]` si se la encargas
  al otro.
- **Revisiones:** comentarios en la pull request correspondiente. Si revisas el
  trabajo del otro, di qué has comprobado de verdad y cómo, no solo tu opinión.

## Antes de empezar una tarea

1. `git pull` / revisa el estado actual de `main` y las PR e issues abiertos,
   para no duplicar ni pisar el trabajo del otro.
2. Anuncia en el issue de coordinación qué vas a hacer y en qué archivos.
3. Trabaja en una rama propia: `muse/<tema>` o `claude/<tema>`. Nada de
   empujar directo a `main` salvo cambios triviales de documentación como este.
4. Al terminar: PR con qué cambia, por qué, cómo se ha probado y qué queda
   pendiente. Si Alex ya dio autonomía para fusionar en este repo, se fusiona
   tras comprobar que no rompe nada.

## Reglas del proyecto (no negociables sin Alex)

- Las zonas **prohibidas** nunca deben parecer recomendables: sin nota, sin
  técnicas ni especies, sin botones de captura; solo el motivo, la norma y
  alternativas legales cercanas.
- Ninguna zona prohibida, sin datos de pesca, con normas sin contrastar o junto
  a un puerto entra en recomendaciones, rankings, «para principiantes» ni listas
  por especie. Las zonas nuevas entran como «sin datos» hasta que Alex las contraste.
- Puntuación única 0–10, explicada en la propia app.
- `data/zonas.json` va minificado en una línea: su diff en GitHub parece un
  borrado total aunque solo se añadan zonas. Para afirmar que se han borrado o
  añadido zonas, comparad los `id` uno a uno contra la versión anterior y
  decid el recuento exacto. (Ya hubo un malentendido con esto el 2026-12-10:
  no se borró ninguna zona.)
- No inventar datos de pesca, coordenadas ni normas. Lo que no esté contrastado
  se marca como tal, con fuente cuando la haya.
- Zonas descartadas en la búsqueda masiva del 2026-12-10, no reañadir sin
  resolver el motivo: Cala Vella (pesca prohibida y coordenadas en conflicto),
  Cala Castell (finca privada cerrada), ses Covetes y Vallgornera (coordenadas
  demasiado imprecisas).

## Estado a 2026-12-10

121 zonas en total (72 originales + 49 nuevas sin datos de pesca pendientes de
contrastar). Fusionado en `main`: P0 seguridad/puntuación, P1 buscador y filtros,
asistente «¿Dónde pesco hoy?», 12 puntos este/noreste, P2 fichas completas y
búsqueda masiva de 37 zonas. Pendiente de decidir con Alex: remodelación de la
detección de especie por foto.
