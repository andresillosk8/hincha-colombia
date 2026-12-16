/**
 * Convierte lo que entregó el modelo al contrato de la web (src/lib/esquemas.ts), lo combina con los
 * datos anteriores y lo valida. Cada sección (tabla, partidos, noticias) se aplica por separado: si una
 * no pasa los chequeos, se conservan sus datos anteriores y las demás siguen (CLAUDE.md, sección 6).
 */
import { createHash } from 'node:crypto';
import { DatosDinamicos, type Lado, type Noticia, type Partido } from '../src/lib/esquemas.ts';
import { validarCoherencia } from '../src/lib/validar.ts';
import { dominioPermitido, RETENCION } from './config.ts';
import type { LadoSalida, SalidaNoticias, SalidaPartidos, SalidaTabla, Tarea } from './salida.ts';

type Datos = DatosDinamicos;

export interface Registro {
  aplicadas: Tarea[];
  rechazadas: { tarea: Tarea; errores: string[] }[];
  avisos: string[];
}

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Fecha AAAA-MM-DD en hora de Colombia. */
const dia = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date(iso));

function lado(l: LadoSalida): Lado {
  return {
    ...(l.equipo ? { equipo: l.equipo } : { nombre: l.nombre ?? 'Rival por confirmar' }),
    ...(l.goles !== null ? { goles: l.goles } : {}),
  } as Lado;
}

/** Identificador estable: el mismo partido tiene el mismo id en todas las corridas. */
function idPartido(torneo: string, local: Lado, visitante: Lado, fechaHora: string): string {
  const n = (l: Lado) => l.equipo ?? slug(l.nombre ?? 'rival');
  return `${slug(torneo)}-${dia(fechaHora)}-${n(local)}-${n(visitante)}`;
}

export function convertirTabla(s: SalidaTabla): Pick<Datos, 'tabla' | 'entreTorneos'> {
  if (s.estado === 'entre_torneos') {
    return { tabla: null, entreTorneos: { proximoTorneo: s.proximoTorneo ?? 'próximo torneo de la Liga BetPlay', inicio: s.inicio } };
  }
  return {
    tabla: { torneo: s.torneo ?? 'Liga BetPlay', clasifican: s.clasifican ?? 8, filas: s.filas.map((f) => ({ ...f, ultimos: f.ultimos.slice(0, 5) })) },
    entreTorneos: null,
  };
}

export function convertirPartidos(s: SalidaPartidos, avisos: string[]): Partido[] {
  // Se descartan uno a uno los partidos incoherentes, para no perder todos los demás.
  const validos = s.partidos.filter((p) => {
    const conGoles = p.local.goles !== null && p.visitante.goles !== null;
    const problema =
      p.estado === 'finalizado' && !conGoles ? 'finalizado sin marcador'
      : p.estado === 'programado' && (p.local.goles !== null || p.visitante.goles !== null) ? 'programado con goles'
      : !p.internacional && !p.local.equipo && !p.visitante.equipo ? 'partido nacional sin equipos de la lista'
      : !p.internacional && (!p.local.equipo || !p.visitante.equipo) && (p.estado !== 'finalizado' || !(p.local.equipo ? p.visitante.nombre : p.local.nombre)) ? 'rival sin ficha en un partido no jugado o sin nombre'
      : !p.local.equipo && !p.visitante.equipo ? 'ningún equipo de la lista'
      : Number.isNaN(Date.parse(p.fechaHora)) ? 'fecha inválida'
      : null;
    if (problema) avisos.push(`Partido descartado (${problema}): ${p.torneo}, ${p.local.equipo ?? p.local.nombre} vs ${p.visitante.equipo ?? p.visitante.nombre}`);
    return !problema;
  });
  return validos.map((p) => {
    const local = lado(p.local);
    const visitante = lado(p.visitante);
    return {
      id: idPartido(p.torneo, local, visitante, p.fechaHora),
      torneo: p.torneo,
      fase: p.fase,
      ...(p.fecha !== null ? { fecha: p.fecha } : {}),
      internacional: p.internacional,
      fechaHora: p.fechaHora,
      ...(p.estadio ? { estadio: p.estadio } : {}),
      ...(p.ciudad ? { ciudad: p.ciudad } : {}),
      estado: p.estado,
      local,
      visitante,
      ...(p.enVivo && p.estado !== 'finalizado' && dominioPermitido(p.enVivo) ? { enVivo: p.enVivo } : {}),
    } as Partido;
  });
}

export function convertirNoticias(s: SalidaNoticias, avisos: string[]): Noticia[] {
  const fuera = s.noticias.filter((n) => !dominioPermitido(n.url));
  for (const n of fuera) avisos.push(`Noticia descartada (fuente fuera de la lista blanca): ${n.url}`);
  return s.noticias
    .filter((n) => dominioPermitido(n.url) && !Number.isNaN(Date.parse(n.fecha)))
    .map((n) => ({
      id: `n-${createHash('sha1').update(n.url).digest('hex').slice(0, 12)}`,
      titulo: n.titulo.slice(0, 140),
      resumen: n.resumen.slice(0, 400),
      fuente: n.fuente,
      url: n.url,
      fecha: n.fecha,
      categoria: n.categoria,
      equipos: n.equipos,
    }));
}

/** Mezcla partidos nuevos con los anteriores (por id). Los marcadores ya finalizados no se cambian sin revisión. */
/**
 * El mismo partido contado dos veces con datos distintos (otro día, o local y visitante al revés): mismos dos equipos y torneo,
 * a menos de 2 días, o a menos de 4 días en la misma fase (la ida y la vuelta tienen fases distintas).
 * Si alguno no se ha jugado, es una reprogramación y gana el de esta corrida. Si los dos ya se jugaron, no se sabe cuál es
 * el correcto: se quitan ambos y queda un aviso (regla del proyecto: si hay duda, no se publica).
 */
function quitarChoques(porId: Map<string, Partido>, deEstaCorrida: Set<string>, avisos: string[]) {
  const nombre = (l: Lado) => l.equipo ?? l.nombre ?? '?';
  const par = (p: Partido) => [nombre(p.local), nombre(p.visitante)].sort().join('|');
  const fase = (p: Partido) => p.fase.trim().toLowerCase();
  const lista = [...porId.values()];
  for (let i = 0; i < lista.length; i++) {
    for (let j = i + 1; j < lista.length; j++) {
      const a = lista[i];
      const b = lista[j];
      if (!porId.has(a.id) || !porId.has(b.id) || a.torneo !== b.torneo || par(a) !== par(b)) continue;
      const dias = Math.abs(Date.parse(a.fechaHora) - Date.parse(b.fechaHora)) / 864e5;
      if (!(dias < 2 || (dias < 4 && fase(a) === fase(b)))) continue;
      if (a.estado === 'finalizado' && b.estado === 'finalizado') {
        porId.delete(a.id);
        porId.delete(b.id);
        avisos.push(`Datos contradictorios del mismo partido, se quitan los dos hasta confirmarlo: ${a.id} (${a.local.goles}-${a.visitante.goles}) y ${b.id} (${b.local.goles}-${b.visitante.goles}).`);
      } else {
        // Si uno ya se jugó, gana ese; si ninguno, gana el de esta corrida.
        const perdedor =
          a.estado === 'finalizado' ? b
          : b.estado === 'finalizado' ? a
          : deEstaCorrida.has(a.id) && !deEstaCorrida.has(b.id) ? b
          : a;
        porId.delete(perdedor.id);
        avisos.push(`Partido reprogramado o repetido, se conserva el más reciente: se quita ${perdedor.id}.`);
      }
    }
  }
}

export function mezclarPartidos(anteriores: Partido[], nuevos: Partido[], ahora: Date, avisos: string[]): Partido[] {
  const porId = new Map(anteriores.map((p) => [p.id, p]));
  for (let p of nuevos) {
    const viejo = porId.get(p.id);
    // El enlace en vivo (del agente o puesto a mano) no se pierde si la corrida nueva no lo trae.
    if (viejo?.enVivo && !p.enVivo) p = { ...p, enVivo: viejo.enVivo };
    if (viejo?.estado === 'finalizado' && p.estado === 'finalizado' && (viejo.local.goles !== p.local.goles || viejo.visitante.goles !== p.visitante.goles)) {
      avisos.push(`Marcador distinto entre corridas en ${p.id}: antes ${viejo.local.goles}-${viejo.visitante.goles}, ahora ${p.local.goles}-${p.visitante.goles}. Se conserva el anterior; revisar a mano.`);
      continue;
    }
    porId.set(p.id, p);
  }
  quitarChoques(porId, new Set(nuevos.map((p) => p.id)), avisos);
  const limite = ahora.getTime() - RETENCION.diasPartidos * 864e5;
  const margen = ahora.getTime() - 4 * 36e5;
  return [...porId.values()]
    .filter((p) => {
      if (new Date(p.fechaHora).getTime() < limite) return false;
      // Un partido "programado" que ya debió jugarse y nadie actualizó se quita hasta tener su resultado.
      if (p.estado === 'programado' && new Date(p.fechaHora).getTime() < margen) {
        avisos.push(`Partido sin resultado todavía, se quita hasta confirmarlo: ${p.id}`);
        return false;
      }
      return true;
    })
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));
}

export function mezclarNoticias(anteriores: Noticia[], nuevas: Noticia[], ahora: Date): Noticia[] {
  const porUrl = new Map(anteriores.map((n) => [n.url, n]));
  for (const n of nuevas) if (!porUrl.has(n.url)) porUrl.set(n.url, n);
  const limite = ahora.getTime() - RETENCION.diasNoticias * 864e5;
  return [...porUrl.values()]
    .filter((n) => new Date(n.fecha).getTime() >= limite && new Date(n.fecha).getTime() <= ahora.getTime() + 36e5)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, RETENCION.maxNoticias);
}

/** Errores de esquema y de coherencia; lista vacía = datos válidos. */
export function errores(d: unknown, slugs: Set<string>): string[] {
  const r = DatosDinamicos.safeParse(d);
  if (!r.success) return r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
  return validarCoherencia(r.data, slugs);
}

/**
 * Aplica cada sección nueva sobre la base y conserva la anterior si la nueva rompe algún chequeo.
 * Devuelve null si ni siquiera se puede armar un documento válido.
 */
export function combinar(
  base: Datos,
  nuevas: { tabla?: Pick<Datos, 'tabla' | 'entreTorneos'>; partidos?: Partido[]; noticias?: Noticia[] },
  ahora: Date,
  slugs: Set<string>,
  registro: Registro,
): Datos | null {
  let actual: Datos = { ...base, meta: { ...base.meta, actualizado: ahora.toISOString().replace(/\.\d{3}Z$/, 'Z'), muestra: false } };
  const intentar = (tarea: Tarea, cambio: Partial<Datos>) => {
    const candidato = { ...actual, ...cambio };
    const e = errores(candidato, slugs);
    if (e.length === 0) {
      actual = candidato;
      registro.aplicadas.push(tarea);
    } else {
      registro.rechazadas.push({ tarea, errores: e });
    }
  };
  // Los partidos van primero: si en la base queda uno "programado" que ya se jugó, el chequeo rechazaría también la tabla.
  if (nuevas.partidos) intentar('partidos', { partidos: mezclarPartidos(actual.partidos, nuevas.partidos, ahora, registro.avisos) });
  if (nuevas.tabla) intentar('tabla', nuevas.tabla);
  if (nuevas.noticias) intentar('noticias', { noticias: mezclarNoticias(actual.noticias, nuevas.noticias, ahora) });
  return errores(actual, slugs).length === 0 ? actual : null;
}
