// Utilidades comunes de interfaz y formato.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//i.test(u.trim()) ? u.trim() : null);

export function leer(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v == null ? porDefecto : JSON.parse(v);
  } catch {
    return porDefecto;
  }
}
export function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

const formatos = new Map();
export function num(n, d = 0) {
  if (n == null || Number.isNaN(Number(n))) return '–';
  if (!formatos.has(d)) formatos.set(d, new Intl.NumberFormat('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }));
  return formatos.get(d).format(n);
}
export const hora = (date) =>
  date instanceof Date && !Number.isNaN(date.getTime())
    ? date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })
    : '–';
export const horaCorta = (date) => date.toLocaleTimeString('es-ES', { hour: '2-digit', timeZone: 'Europe/Madrid' });
export const fechaLarga = (date) =>
  date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
export const fechaCorta = (date) =>
  date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' });
export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Mes y día en Mallorca (no en la zona horaria del móvil). */
export function mesDiaMadrid(d = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', month: 'numeric', day: 'numeric' }).formatToParts(d);
  return { mes: Number(p.find((x) => x.type === 'month').value), dia: Number(p.find((x) => x.type === 'day').value) };
}

/** ¿Cae la fecha (en Mallorca) entre dos días "MM-DD"? Admite rangos que cruzan el año. */
export function enTemporada(desde, hasta, d = new Date()) {
  if (!desde || !hasta) return false;
  const { mes, dia } = mesDiaMadrid(d);
  const md = mes * 100 + dia;
  const a = Number(desde.replace('-', ''));
  const b = Number(hasta.replace('-', ''));
  return a <= b ? md >= a && md <= b : md >= a || md <= b;
}

/** Mes actual (1-12) en Mallorca. */
export function mesActual(d = new Date()) {
  return Number(d.toLocaleDateString('en-GB', { month: 'numeric', timeZone: 'Europe/Madrid' }));
}

export function dominio(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
}
export function enlace(url, texto) {
  const u = safeUrl(url);
  if (!u) return esc(texto || '');
  return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(texto || dominio(u))}</a>`;
}

/** Normaliza texto para buscar sin tildes ni mayúsculas. */
export const plano = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

let toastTimer;
export function toast(msg, ms = 3200) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

// Etiquetas de verificación que se muestran junto a cada dato.
const ETIQUETAS = {
  oficial: ['b-oficial', 'Verificado oficial'],
  secundaria: ['b-secundaria', 'Fuente secundaria'],
  divulgativo: ['b-secundaria', 'Guía oficial (no es norma)'],
  pescadores: ['b-pescadores', 'Según pescadores'],
  inferencia: ['b-inferencia', 'Estimación de la app'],
  sin: ['b-sin', 'Sin confirmar'],
  alta: ['b-alta', 'Confianza alta'],
  media: ['b-media', 'Confianza media'],
  baja: ['b-baja', 'Confianza baja'],
};
export function badge(tipo) {
  const e = ETIQUETAS[tipo];
  return e ? `<span class="badge ${e[0]}">${e[1]}</span>` : '';
}

export const TECNICAS = {
  spinning: 'Spinning',
  lrf: 'LRF',
  corcho: 'Corcho',
  eging: 'Eging',
  surfcasting: 'Surfcasting',
  rockfishing: 'Rockfishing',
  fondo: 'Fondo',
  jigging: 'Jigging ligero',
  volanti: 'Volantín',
  potera: 'Potera',
};

/** Tarjeta de una experiencia de pescador local. */
export function tarjetaExperiencia(x, nombreZona) {
  const fecha = x.fecha ? new Date(x.fecha + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return `<article class="card experiencia">
    <div class="entry"><div class="stack" style="gap:2px">
      ${nombreZona ? `<strong>${esc(nombreZona)}</strong>` : ''}
      <span class="muted small">${esc(x.autor || 'Pescador local')}${fecha ? ' · ' + esc(fecha) : ''}</span></div>
      <span class="badge b-pescadores">Experiencia local</span></div>
    <p>${esc(x.texto)}</p>
    ${x.donde ? `<p class="small"><strong>Dónde:</strong> ${esc(x.donde)}</p>` : ''}
    ${(x.tecnicas || []).length ? `<div class="row">${x.tecnicas.map((t) => `<span class="chip tec">${esc(t)}</span>`).join('')}</div>` : ''}
    ${(x.especies || []).length ? `<p class="small"><strong>Salen:</strong> ${esc(x.especies.join(', '))}</p>` : ''}
    ${x.consejo ? `<div class="callout c-info"><span>${esc(x.consejo)}</span></div>` : ''}
  </article>`;
}

/** Avisos legales por zona: título y estilo. */
export const AVISOS = {
  prohibido: ['c-bad', 'Prohibido pescar aquí'],
  puerto: ['c-warn', 'Junto a un puerto'],
  reserva: ['c-warn', 'Reserva marina'],
  playa: ['c-info', 'Playa: horario de verano'],
  verificar: ['c-warn', 'Revisa las normas del lugar'],
};

/**
 * ¿Puede la app recomendar esta zona? No si está prohibida, si no tiene datos de pesca,
 * si sus normas están sin contrastar o si el punto está junto a un puerto (donde el
 * sitio exacto permitido es fácil de confundir). Esas zonas siguen en el mapa, con su
 * aviso, pero nunca en recomendaciones, rankings ni listas para principiantes.
 */
export const esRecomendable = (z) =>
  Boolean(z) && !z.sin_datos_pesca && !['prohibido', 'puerto', 'verificar'].includes(z.aviso);

/** Estado de verificación de una zona: verificada, pendiente o prohibida. */
export function estadoVerificacion(z) {
  if (!z) return '';
  if (z.aviso === 'prohibido') return 'Prohibida';
  if (z.sin_datos_pesca || z.aviso === 'verificar' || z.confianza === 'baja') return 'Pendiente de contrastar';
  return 'Verificada';
}

/** Etiqueta corta del estado de una zona, para selectores y listas. */
export function etiquetaEstadoZona(z) {
  if (!z) return '';
  if (z.aviso === 'prohibido') return 'prohibido pescar';
  if (z.sin_datos_pesca) return 'sin datos de pesca';
  if (z.aviso === 'verificar') return 'normas sin contrastar';
  if (z.aviso === 'puerto') return 'junto a un puerto';
  return '';
}

/** Restricciones que dependen del día y la hora (calculadas en el móvil). */
const FMT_RESTRICCION = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });
export function restriccionAhora(z, d = new Date()) {
  const partes = FMT_RESTRICCION.formatToParts(d);
  const v = (t) => partes.find((p) => p.type === t)?.value;
  const dia = v('weekday');
  const mes = Number(v('month'));
  const hora = Number(v('hour'));
  if (z.aviso === 'prohibido') return { nivel: 'rojo', texto: 'Prohibido pescar' };
  if (z.dias_badia && ['Mon', 'Wed', 'Thu'].includes(dia))
    return { nivel: 'rojo', texto: 'Hoy no se puede desde tierra, salvo que sea festivo (reserva de la bahía de Palma: solo martes, viernes, sábados, domingos y festivos; la potera sí)' };
  if (z.dias_llevant && ['Mon', 'Wed', 'Fri'].includes(dia))
    return { nivel: 'rojo', texto: 'Hoy no se puede desde tierra, salvo que sea festivo (reserva de Llevant: solo martes, jueves, sábados, domingos y festivos, de sol a sol)' };
  if ((z.playa || z.tipo === 'playa') && mes >= 5 && mes <= 9 && hora >= 7 && hora < 22)
    return { nivel: 'rojo', texto: 'Ahora no: en las playas está prohibido pescar de 7:00 a 22:00 del 1 de mayo al 30 de septiembre' };
  return null;
}

/**
 * Legalidad de una zona en un momento dado, para enseñarla de un vistazo:
 * { nivel: 'prohibido'|'no-ahora'|'sin-contrastar'|'solo-fuera'|'legal', texto }.
 * «Legal» siempre es según los datos de la app: manda la norma y la señalización.
 */
export function legalidadAhora(z, d = new Date()) {
  if (z.aviso === 'prohibido') return { nivel: 'prohibido', texto: 'Prohibido pescar aquí' };
  const r = restriccionAhora(z, d);
  if (r && r.nivel === 'rojo') return { nivel: 'no-ahora', texto: `No legal ahora: ${r.texto}` };
  if (z.aviso === 'verificar') return { nivel: 'sin-contrastar', texto: 'Normas sin contrastar: revísalas antes de pescar' };
  if (z.aviso === 'puerto') return { nivel: 'solo-fuera', texto: 'Legal solo fuera de la instalación portuaria y de su canal de acceso' };
  if ((z.playa || z.tipo === 'playa')) {
    const { mes } = mesDiaMadrid(d);
    if (mes >= 5 && mes <= 9)
      return { nivel: 'legal', texto: 'Legal ahora según la app. En temporada de baño (1 may–30 sep) solo de 22:00 a 7:00 y a más de 100 m de bañistas' };
  }
  return { nivel: 'legal', texto: 'Legal hoy según los datos de la app (licencia y tallas aparte)' };
}
export const TIPOS_ZONA = {
  escollera: 'Escollera',
  roca: 'Roca',
  playa: 'Playa',
  paseo: 'Paseo',
  cala: 'Cala',
  cabo: 'Cabo',
};

/** Flecha de viento u ola: apunta hacia donde va (el dato meteorológico dice de dónde viene).
 *  Sin rotar, la flecha apunta hacia abajo (sur), que es hacia donde va un viento del norte (0°). */
export function flecha(deg, cls = '') {
  if (deg == null) return '';
  const rot = ((deg % 360) + 360) % 360;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${rot}deg)"><path d="M12 3v15M6.5 12.5L12 18l5.5-5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
