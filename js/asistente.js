// Asistente «¿Dónde pesco hoy?»: tres preguntas y solo tres zonas, legales y con el porqué.
import { estado } from './estado.js';
import { esc, num, horaCorta, TECNICAS, TIPOS_ZONA, esRecomendable, legalidadAhora, restriccionAhora } from './ui.js';
import { encajaTecnica, indiceAhora, evaluar, rumbo, TEXTO_EXPOSICION } from './tiempo.js';
import { puntuar } from './puntuacion.js';
import { notaHtml, AYUDA_NOTA } from './resumen.js';
import { distanciaKm, opcionesFiltros } from './buscador.js';

export const TIEMPOS = {
  corto: { etiqueta: 'Un rato', detalle: 'hasta unos 15 km', maxKm: 15, horas: 3, pesoDistancia: 0.45 },
  medio: { etiqueta: 'Media jornada', detalle: 'hasta unos 35 km', maxKm: 35, horas: 5, pesoDistancia: 0.22 },
  largo: { etiqueta: 'Todo el día', detalle: 'toda la isla', maxKm: Infinity, horas: 10, pesoDistancia: 0.06 },
};
export const TECNICAS_ASISTENTE = ['spinning', 'lrf', 'corcho', 'eging', 'surfcasting', 'fondo'];

function serieZona(id) {
  if (!estado.series || !estado.tiempo) return null;
  const i = estado.tiempo.puntos.findIndex((p) => p.id === id);
  return i >= 0 ? estado.series[i] : null;
}

/** Punto de partida: tu posición, el centro de las zonas de un municipio o ninguno (toda Mallorca). */
export function origenDe(a) {
  if (a.origenTipo === 'posicion' && a.posicion) return a.posicion;
  if (a.origenTipo === 'municipio' && a.municipio) {
    const zs = estado.zonas.filter((z) => z.municipio === a.municipio);
    if (zs.length)
      return { lat: zs.reduce((s, z) => s + z.lat, 0) / zs.length, lon: zs.reduce((s, z) => s + z.lon, 0) / zs.length };
  }
  return null;
}

/**
 * Las 3 zonas del asistente. Solo recomendables (nunca prohibidas, sin datos, sin contrastar
 * ni junto a un puerto), legales ahora y donde encaja la técnica. La nota es la mejor de la
 * ventana según el tiempo disponible; la distancia resta, más cuanto menos tiempo tengas.
 */
export function recomendar(a, ahora = new Date()) {
  const t = TIEMPOS[a.tiempo] || TIEMPOS.medio;
  const origen = origenDe(a);
  const limite = ahora.getTime() + t.horas * 3600e3;
  return estado.zonas
    .filter((z) => esRecomendable(z) && encajaTecnica(z, estado.tecnica) && restriccionAhora(z, ahora)?.nivel !== 'rojo')
    .map((z) => {
      const serie = serieZona(z.id);
      if (!serie) return null;
      const k0 = indiceAhora(serie, ahora.getTime());
      let mejor = null;
      for (let k = k0; k < serie.length && serie[k].t <= limite; k++) {
        const p = puntuar(z, serie, k, estado.tecnica);
        if (p.bloqueo) continue;
        if (!mejor || p.total > mejor.p.total || (p.total === mejor.p.total && (p.desempate || 0) > (mejor.p.desempate || 0)))
          mejor = { p, k, t: serie[k].t, h: serie[k] };
      }
      if (!mejor) return null;
      const dist = origen ? distanciaKm(origen.lat, origen.lon, z.lat, z.lon) : null;
      if (dist != null && dist > t.maxKm) return null;
      const ev = evaluar(z, mejor.h, estado.tecnica);
      const score = mejor.p.total * 10 + (mejor.p.desempate || 0) / 10 - (dist || 0) * t.pesoDistancia;
      return { z, ...mejor, dist, ev, score };
    })
    .filter(Boolean)
    .sort((x, y) => y.score - x.score || x.z.nombre.localeCompare(y.z.nombre, 'es'))
    .slice(0, 3);
}

function motivos({ z, p, t, h, dist, ev }) {
  const partes = [];
  const r = rumbo(h.dir);
  if (r && h.viento != null)
    partes.push(`Viento ${r.nombre} ${num(h.viento)} kn${ev.exp ? ' ' + TEXTO_EXPOSICION[ev.exp] : ''}${h.ola != null ? `, ola ${num(h.ola, 1)} m` : ''}`);
  partes.push(`Mejor nota ${p.total}/10 hacia las ${horaCorta(new Date(t))}`);
  if (dist != null) partes.push(`a ${num(dist, dist < 10 ? 1 : 0)} km`);
  const especies = (z.especies || []).map((e) => e.especie).filter(Boolean).slice(0, 3);
  if (especies.length) partes.push(`Suele salir: ${especies.join(', ')}`);
  return partes.join(' · ');
}

export function htmlAsistente() {
  const a = estado.asistente || (estado.asistente = { origenTipo: 'isla', municipio: '', tiempo: 'medio', hecho: false, posicion: null, error: null });
  const municipios = opcionesFiltros(estado.zonas).municipios;
  const chip = (attrs, texto, activo) =>
    `<button type="button" class="chip" ${attrs} aria-pressed="${Boolean(activo)}">${esc(texto)}</button>`;
  let resultados = '';
  if (a.hecho) {
    if (!estado.series) resultados = '<div class="vacio">Hace falta la previsión para recomendarte zonas. Pulsa Actualizar.</div>';
    else {
      const recs = recomendar(a);
      resultados = recs.length
        ? `<ol class="lista-asistente">${recs
            .map(
              (r, i) => `<li><button type="button" class="card asistente-item" data-zona="${esc(r.z.id)}">
                <span class="entry"><span class="stack" style="gap:2px"><strong>${i + 1}. ${esc(r.z.nombre)}</strong>
                <span class="muted small">${esc(r.z.municipio || '')} · ${esc(TIPOS_ZONA[r.z.tipo] || r.z.tipo || '')} · ${esc(legalidadAhora(r.z).texto)}</span></span>
                ${notaHtml(r.p)}</span>
                <span class="small">${esc(motivos(r))}</span>
                ${r.z.acceso ? `<span class="small muted">Acceso: ${esc(String(r.z.acceso).split('. ')[0].slice(0, 110))}</span>` : ''}
              </button></li>`
            )
            .join('')}</ol>
          <p class="muted small">${AYUDA_NOTA} Solo zonas legales ahora, con datos y normas contrastadas y lejos de puertos.</p>`
        : `<div class="vacio">Con ese tiempo y esa técnica no hay zonas legales cerca. Prueba con «Todo el día» u otra técnica.</div>`;
    }
  }
  return `<section class="card asistente" id="asistente">
    <div class="stack" style="gap:2px"><span class="eyebrow">Asistente</span><h3>¿Dónde pesco hoy?</h3>
    <p class="small muted">Tres preguntas y tres zonas legales para tu técnica, con el porqué.</p></div>
    <div class="stack" style="gap:6px"><strong class="small">1. ¿Desde dónde sales?</strong>
      <div class="row">
        ${chip('data-asis-origen="posicion"', 'Mi ubicación', a.origenTipo === 'posicion')}
        ${chip('data-asis-origen="municipio"', 'Un municipio', a.origenTipo === 'municipio')}
        ${chip('data-asis-origen="isla"', 'Toda Mallorca', a.origenTipo === 'isla')}
      </div>
      ${a.origenTipo === 'municipio' ? `<div class="field"><label for="asis-municipio">Municipio</label>
        <select id="asis-municipio"><option value="">Elige municipio…</option>${municipios.map((m) => `<option value="${esc(m)}" ${a.municipio === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div>` : ''}
      ${a.error ? `<p class="small" style="color:var(--warn-txt);font-weight:700">${esc(a.error)}</p>` : ''}
    </div>
    <div class="stack" style="gap:6px"><strong class="small">2. ¿Qué técnica quieres usar?</strong>
      <div class="row">${TECNICAS_ASISTENTE.map((t) => chip(`data-asis-tecnica="${t}"`, TECNICAS[t], estado.tecnica === t)).join('')}</div>
    </div>
    <div class="stack" style="gap:6px"><strong class="small">3. ¿Cuánto tiempo tienes?</strong>
      <div class="row">${Object.entries(TIEMPOS).map(([v, t]) => chip(`data-asis-tiempo="${v}"`, `${t.etiqueta} (${t.detalle})`, a.tiempo === v)).join('')}</div>
    </div>
    <div class="row"><button type="button" class="btn primary" data-asis-ver>Ver mis 3 zonas</button></div>
    ${resultados}
  </section>`;
}
