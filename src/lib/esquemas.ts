/**
 * Esquemas de los datos dinámicos (CLAUDE.md, sección 6).
 *
 * Este archivo es el CONTRATO entre el agente de IA y el sitio: el agente debe
 * producir exactamente estas estructuras, y el sitio no se construye si los
 * datos no las cumplen. Lo comparten el sitio (Astro) y el agente (Node).
 */
import { z } from 'astro/zod';

/** Identificador de equipo: el nombre del archivo en src/content/equipos (sin .json). */
export const SlugEquipo = z.string().regex(/^[a-z0-9-]+$/);

const FechaISO = z.iso.datetime({ offset: true });

export const Resultado = z.enum(['G', 'E', 'P']);
export type Resultado = z.infer<typeof Resultado>;

/* ---------------------------------------------------------------- Tabla */

export const FilaTabla = z.object({
  equipo: SlugEquipo,
  pj: z.number().int().min(0),
  g: z.number().int().min(0),
  e: z.number().int().min(0),
  p: z.number().int().min(0),
  gf: z.number().int().min(0),
  gc: z.number().int().min(0),
  pts: z.number().int().min(0),
  /** Últimos 5 resultados, del más reciente al más antiguo. */
  ultimos: z.array(Resultado).max(5),
});
export type FilaTabla = z.infer<typeof FilaTabla>;

export const Tabla = z.object({
  torneo: z.string().min(1),
  /** Cuántos equipos clasifican a la siguiente fase (franja amarilla). */
  clasifican: z.number().int().min(0),
  /** Filas ya ordenadas por posición. */
  filas: z.array(FilaTabla).length(20),
});
export type Tabla = z.infer<typeof Tabla>;

/**
 * Tabla de un torneo ya terminado (p. ej. la fase de todos contra todos de la 2026-II), que se muestra entre torneos.
 * A diferencia de la tabla en juego, puede incluir equipos sin ficha (descendidos): van con `nombre` y sin `equipo`.
 * La carga una persona con fuentes verificadas; el agente no la toca.
 */
export const FilaCerrada = FilaTabla.extend({
  equipo: SlugEquipo.optional(),
  nombre: z.string().min(1).optional(),
  ultimos: z.array(Resultado).max(5).default([]),
}).refine((f) => f.equipo || f.nombre, 'Cada fila necesita "equipo" o "nombre".');
export type FilaCerrada = z.infer<typeof FilaCerrada>;

export const TablaCerrada = z.object({
  torneo: z.string().min(1),
  /** "Todos contra todos (fecha 19, final)". */
  fase: z.string().min(1),
  clasifican: z.number().int().min(0),
  filas: z.array(FilaCerrada).length(20),
  /** Grupos de la fase final (cuadrangulares), si los hubo. */
  grupos: z.array(z.object({ nombre: z.string().min(1), filas: z.array(FilaCerrada).min(2) })).default([]),
  fuentes: z.array(z.object({ nombre: z.string().min(1), url: z.url() })).min(1),
});
export type TablaCerrada = z.infer<typeof TablaCerrada>;

/* ------------------------------------------------------------- Partidos */

/**
 * Un lado del partido. Si es un club colombiano de la liga o la Selección,
 * lleva `equipo` (slug) y la web lo enlaza a su ficha. Si es un rival
 * extranjero (Libertadores, Sudamericana, Eliminatorias), solo lleva `nombre`.
 */
export const Lado = z
  .object({
    equipo: SlugEquipo.optional(),
    nombre: z.string().min(1).optional(),
    goles: z.number().int().min(0).optional(),
  })
  .refine((l) => l.equipo || l.nombre, 'Cada lado necesita "equipo" o "nombre".');
export type Lado = z.infer<typeof Lado>;

export const EstadoPartido = z.enum(['programado', 'en_juego', 'finalizado', 'aplazado']);

export const Partido = z.object({
  id: z.string().min(1),
  torneo: z.string().min(1),
  /** "Fecha 15", "Cuartos de final, ida", "Grupo C, fecha 2"… */
  fase: z.string().min(1),
  /** Número de fecha de la liga, para agrupar en el calendario. */
  fecha: z.number().int().positive().optional(),
  internacional: z.boolean().default(false),
  fechaHora: FechaISO,
  /**
   * Si el organizador solo anunció un rango de días (p. ej. Conmebol: "entre el 16 y el 18 de febrero"), fechaHora es el primer día
   * a las 00:00 y fechaHasta el último. La web muestra el rango y "Hora por confirmar" en vez de una hora inventada.
   */
  fechaHasta: FechaISO.optional(),
  estadio: z.string().optional(),
  ciudad: z.string().optional(),
  estado: EstadoPartido,
  local: Lado,
  visitante: Lado,
  /**
   * Minuto a minuto en vivo de un medio de la lista blanca (botón "En vivo" mientras no termine).
   * Lo pone el agente el día del partido o una persona a mano; se conserva entre corridas.
   */
  enVivo: z.url().optional(),
});
export type Partido = z.infer<typeof Partido>;

/* ------------------------------------------------------------- Noticias */

export const CategoriaNoticia = z.enum([
  'general',
  'fichaje',
  'salida',
  /** Fichaje o salida SIN confirmar, atribuido a un medio de la lista blanca. Solo lo pone una persona; va en bloque aparte. */
  'posible',
  'convocatoria',
  'copas',
  'seleccion',
]);

export const Noticia = z.object({
  id: z.string().min(1),
  /** Titular con palabras propias. */
  titulo: z.string().min(1).max(140),
  /** Resumen breve propio: nunca copiar el artículo. */
  resumen: z.string().min(1).max(400),
  /** Nombre del medio o club que la confirma. */
  fuente: z.string().min(1),
  /** Enlace a la noticia original (debe ser de la lista blanca, sección 6.4). */
  url: z.url(),
  fecha: FechaISO,
  categoria: CategoriaNoticia,
  /** Equipos relacionados (slugs). */
  equipos: z.array(SlugEquipo).default([]),
  /** Foto propia de la noticia (nombre en src/data/fotos.json). La pone una persona, nunca el agente. */
  foto: z.string().optional(),
});
export type Noticia = z.infer<typeof Noticia>;

/* ---------------------------------------------------------- Corrida */

export const Meta = z.object({
  /** Momento en que terminó la última corrida válida del agente. */
  actualizado: FechaISO,
  /** true mientras los datos sean de muestra (la web muestra un aviso). */
  muestra: z.boolean(),
  temporada: z.string().min(1),
});
export type Meta = z.infer<typeof Meta>;

/**
 * Entre un torneo y otro (p. ej. diciembre y enero) la web no muestra tabla, solo un aviso
 * con el próximo torneo (decidido por el dueño el 11 dic 2026). null mientras haya torneo en juego.
 */
export const EntreTorneos = z.object({
  proximoTorneo: z.string().min(1),
  /** Fecha de inicio confirmada; null si Dimayor aún no la anuncia. */
  inicio: FechaISO.nullable(),
});
export type EntreTorneos = z.infer<typeof EntreTorneos>;

/**
 * Torneo al que un equipo ya clasificó, aunque todavía no tenga partidos (p. ej. directo a la fase de grupos de la Libertadores).
 * La pone una persona con fuente; el agente la conserva. Se quita cuando el equipo ya tiene partidos de ese torneo.
 */
export const Clasificacion = z.object({
  equipo: SlugEquipo,
  torneo: z.string().min(1),
  /** "Clasificado directo a la fase de grupos." */
  detalle: z.string().min(1).max(200),
  fuente: z.object({ nombre: z.string().min(1), url: z.url() }),
});
export type Clasificacion = z.infer<typeof Clasificacion>;

export const DatosDinamicos = z.object({
  meta: Meta,
  /** null entre torneos (entonces entreTorneos es obligatorio). */
  tabla: Tabla.nullable(),
  entreTorneos: EntreTorneos.nullable().default(null),
  /** Tabla final del último torneo, para mostrar entre torneos. */
  tablaAnterior: TablaCerrada.nullable().default(null),
  partidos: z.array(Partido),
  clasificaciones: z.array(Clasificacion).default([]),
  noticias: z.array(Noticia),
});
export type DatosDinamicos = z.infer<typeof DatosDinamicos>;
