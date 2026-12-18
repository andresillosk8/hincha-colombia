/**
 * Acceso a los datos del sitio para las páginas.
 *
 * - Contenido estático: colección "equipos" (src/content/equipos).
 * - Contenido dinámico: src/data/dinamico.json, que hoy es una muestra y mañana lo
 *   escribirá el agente. Si en el futuro los datos viven en Firestore, solo cambia
 *   `leerDinamicos()`: las páginas no se enteran.
 *
 * Si los datos no cumplen el esquema o los chequeos de coherencia, la construcción
 * se detiene y el sitio publicado sigue mostrando la última versión válida.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import crudo from '../data/dinamico.json';
import { DatosDinamicos, type Partido, type Lado, type Noticia, type Resultado } from './esquemas';
import { validarCoherencia } from './validar';

export type Equipo = CollectionEntry<'equipos'>['data'] & { slug: string };

let cache: { equipos: Equipo[]; porSlug: Map<string, Equipo>; din: DatosDinamicos } | null = null;

async function leerDinamicos(): Promise<unknown> {
  return crudo;
}

export async function datos() {
  if (cache) return cache;
  const equipos = (await getCollection('equipos'))
    .map((e) => ({ ...e.data, slug: e.id }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const porSlug = new Map(equipos.map((e) => [e.slug, e]));

  const r = DatosDinamicos.safeParse(await leerDinamicos());
  if (!r.success) {
    throw new Error(`Los datos dinámicos no cumplen el esquema:\n${r.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  }
  const errores = validarCoherencia(r.data, new Set(porSlug.keys()));
  if (errores.length) throw new Error(`Los datos dinámicos no son coherentes:\n- ${errores.join('\n- ')}`);

  cache = { equipos, porSlug, din: r.data };
  return cache;
}

/* ----------------------------------------------------------- Consultas */

export async function clubes() {
  return (await datos()).equipos.filter((e) => e.tipo === 'club');
}

export async function equipo(slug: string) {
  return (await datos()).porSlug.get(slug);
}

/** Nombre a mostrar para un lado del partido (club conocido o rival extranjero). */
export function nombreLado(l: Lado, porSlug: Map<string, Equipo>, corto = false): string {
  const e = l.equipo ? porSlug.get(l.equipo) : undefined;
  if (e) return corto ? e.nombreCorto : e.nombre;
  return l.nombre ?? '';
}

export function juega(p: Partido, slug: string) {
  return p.local.equipo === slug || p.visitante.equipo === slug;
}

export function resultadoPara(p: Partido, slug: string): Resultado | null {
  if (p.estado !== 'finalizado') return null;
  const local = p.local.equipo === slug;
  const a = (local ? p.local.goles : p.visitante.goles) ?? 0;
  const b = (local ? p.visitante.goles : p.local.goles) ?? 0;
  return a > b ? 'G' : a === b ? 'E' : 'P';
}

/** Últimos N partidos jugados por un equipo, del más reciente al más antiguo. */
export async function ultimosPartidos(slug: string, n = 5) {
  const { din } = await datos();
  return din.partidos
    .filter((p) => juega(p, slug) && p.estado === 'finalizado')
    .sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
    .slice(0, n);
}

/** Próximos N partidos de un equipo. */
export async function proximosPartidos(slug: string, n = 3) {
  const { din } = await datos();
  return din.partidos
    .filter((p) => juega(p, slug) && (p.estado === 'programado' || p.estado === 'en_juego'))
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))
    .slice(0, n);
}

/** Torneos a los que el equipo ya clasificó y de los que aún no tiene partidos. */
export async function clasificacionesDe(slug: string) {
  const { din } = await datos();
  const conPartidos = new Set(din.partidos.filter((p) => juega(p, slug)).map((p) => p.torneo));
  return din.clasificaciones.filter((c) => c.equipo === slug && !conPartidos.has(c.torneo));
}

/** Torneos que juega un equipo según sus partidos recientes y próximos (y los que ya tiene asegurados). */
export async function torneosDe(slug: string) {
  // Solo cuenta lo jugado en los últimos 30 días: un torneo que el equipo terminó hace semanas ya no es "actual".
  const { din } = await datos();
  const desde = new Date(din.meta.actualizado).getTime() - 30 * 864e5;
  const recientes = (await ultimosPartidos(slug, 10)).filter((p) => new Date(p.fechaHora).getTime() >= desde);
  const ps = [...recientes, ...(await proximosPartidos(slug, 10))];
  const clas = (await clasificacionesDe(slug)).map((c) => c.torneo);
  return [...new Set([...ps.map((p) => (p.internacional && p.fase.startsWith('Grupo') ? `${p.torneo}, ${fase(p.fase.split(',')[0])}` : p.torneo)), ...clas])];
}

export async function noticiasDe(slug: string, n = 6): Promise<Noticia[]> {
  const { din } = await datos();
  return din.noticias.filter((x) => x.categoria !== 'posible' && x.equipos.includes(slug)).slice(0, n);
}

/** Fichajes y salidas sin confirmar (de un equipo o de todos): siempre se muestran aparte de las noticias. */
export async function posiblesFichajes(slug?: string, n = 6): Promise<Noticia[]> {
  const { din } = await datos();
  return din.noticias.filter((x) => x.categoria === 'posible' && (!slug || x.equipos.includes(slug))).slice(0, n);
}

/** Fecha de la liga que se está jugando: la primera con partidos pendientes. Null si no hay fechas numeradas (fases finales, copas). */
export async function fechaActual(): Promise<number | null> {
  const { din } = await datos();
  const liga = din.partidos.filter((p) => deLaFecha(p, din));
  if (!liga.length) return null;
  const pendiente = liga.find((p) => p.estado !== 'finalizado');
  return pendiente?.fecha ?? Math.max(...liga.map((p) => p.fecha ?? 0));
}

/** Partido de la fase de todos contra todos del torneo que se está jugando (los de torneos anteriores no cuentan). */
export function deLaFecha(p: Partido, d: { tabla: { torneo: string } | null }): boolean {
  return !p.internacional && !!p.fecha && !!d.tabla && p.torneo === d.tabla.torneo;
}

/** Partidos nacionales sin número de fecha (finales, cuadrangulares, Copa BetPlay, Superliga): lo reciente y lo que viene. */
export async function partidosSinFecha(diasAtras = 7) {
  const { din } = await datos();
  const desde = new Date(din.meta.actualizado).getTime() - diasAtras * 864e5;
  return din.partidos
    .filter((p) => !p.internacional && !deLaFecha(p, din) && (p.estado !== 'finalizado' || new Date(p.fechaHora).getTime() >= desde))
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));
}

/* ------------------------------------------------------------- Formato */

const ZONA = 'America/Bogota';
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, ...o });

/** "3:00 p. m." */
export const hora = (iso: string) => fmt({ hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
/** "sábado 12 de diciembre" */
export const diaLargo = (iso: string) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
/** "12 dic." */
export const diaCorto = (iso: string) => fmt({ day: 'numeric', month: 'short' }).format(new Date(iso));
export const diaNumero = (iso: string) => fmt({ day: 'numeric' }).format(new Date(iso));
export const mesCorto = (iso: string) => fmt({ month: 'short' }).format(new Date(iso)).replace('.', '');
/** "entre el 16 y el 18 de febrero": rango de días de un partido sin fecha exacta. */
export const rango = (p: { fechaHora: string; fechaHasta?: string }) => {
  const d = fmt({ day: 'numeric' }), dm = fmt({ day: 'numeric', month: 'long' });
  return `entre el ${d.format(new Date(p.fechaHora))} y el ${dm.format(new Date(p.fechaHasta!))}`;
};
/** Cuándo se juega, en una línea: "19 dic., 6:00 p. m." o "Entre el 16 y el 18 de febrero, hora por confirmar". */
export const cuando = (p: { fechaHora: string; fechaHasta?: string }) =>
  p.fechaHasta ? `${rango(p).replace(/^e/, 'E')}, hora por confirmar` : `${diaCorto(p.fechaHora)}, ${hora(p.fechaHora)}`;
/** Clave de agrupación por día en hora de Colombia: "2026-12-12". */
export const claveDia = (iso: string) => fmt({ year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(iso))
  .filter((p) => p.type !== 'literal').map((p) => p.value).reverse().join('-');

/** "10 de diciembre, 9:00 a. m." */
export const fechaHoraLarga = (iso: string) =>
  fmt({ day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** "Hace 2 h", "Ayer", "Hace 3 días", relativo a la última actualización. */
export function hace(iso: string, referencia: string) {
  const h = Math.round((new Date(referencia).getTime() - new Date(iso).getTime()) / 36e5);
  if (h < 1) return 'Hace menos de 1 h';
  if (h < 24) return `Hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Ayer' : `Hace ${d} días`;
}

/** "Fecha 15" -> "fecha 15"; respeta siglas y letras de grupo ("Grupo C" -> "grupo C"). */
/** Nombre legible del medio a partir de un enlace (para el botón "En vivo"). */
const MEDIOS: Record<string, string> = {
  'winsports.co': 'Win Sports', 'futbolred.com': 'Futbolred', 'noticiascaracol.com': 'Gol Caracol', 'deportesrcn.com': 'Deportes RCN',
  'eltiempo.com': 'El Tiempo', 'elespectador.com': 'El Espectador', 'semana.com': 'Semana', 'as.com': 'AS', 'espn.com.co': 'ESPN',
  'espndeportes.espn.com': 'ESPN', 'elcolombiano.com': 'El Colombiano', 'elpais.com.co': 'El País', 'elheraldo.co': 'El Heraldo',
  'vanguardia.com': 'Vanguardia', 'laopinion.com': 'La Opinión', 'dimayor.com.co': 'Dimayor', 'fcf.com.co': 'FCF', 'conmebol.com': 'Conmebol',
};
export function medio(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  const d = Object.keys(MEDIOS).find((k) => host === k || host.endsWith(`.${k}`));
  return d ? MEDIOS[d] : host;
}

export const fase = (f: string) => (/^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(f) ? f.charAt(0).toLowerCase() + f.slice(1) : f);

/** Nombre del torneo de liga en juego, o del próximo si estamos entre torneos. */
export function torneoActual(d: { tabla: { torneo: string } | null; entreTorneos: { proximoTorneo: string } | null }): string {
  return d.tabla?.torneo ?? d.entreTorneos?.proximoTorneo ?? 'Liga BetPlay';
}

/** Texto del aviso entre torneos, o null si hay un torneo en juego. */
export function avisoEntreTorneos(d: { entreTorneos: { proximoTorneo: string; inicio: string | null } | null }): string | null {
  const e = d.entreTorneos;
  if (!e) return null;
  return e.inicio
    ? `La ${e.proximoTorneo} empieza el ${fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(e.inicio))}.`
    : `La ${e.proximoTorneo} aún no tiene fecha de inicio confirmada.`;
}

export const nombreResultado: Record<Resultado, string> = { G: 'Ganó', E: 'Empató', P: 'Perdió' };
