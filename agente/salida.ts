/**
 * Herramientas de entrega: el modelo termina cada tarea llamando a una de estas herramientas con
 * `strict: true`, así la API garantiza que el JSON cumple el formato. Después, el código lo convierte
 * al contrato de la web (src/lib/esquemas.ts) y lo vuelve a validar con los chequeos de coherencia.
 */
import type Anthropic from '@anthropic-ai/sdk';
import { SLUGS } from './equipos.ts';

export type Tarea = 'tabla' | 'partidos' | 'noticias';

const texto = { type: 'string' } as const;
const textoONulo = { type: ['string', 'null'] } as const;
const entero = { type: 'integer' } as const;
const equipo = { type: 'string', enum: SLUGS } as const;
const equipoONulo = { type: ['string', 'null'], enum: [...SLUGS, null] } as const;

const lado = {
  type: 'object',
  properties: {
    equipo: { ...equipoONulo, description: 'Slug del equipo si está en la lista; null si es un rival extranjero.' },
    nombre: { ...textoONulo, description: 'Nombre del rival extranjero. null si equipo tiene un slug.' },
    goles: { type: ['integer', 'null'], description: 'Goles. null si el partido no ha empezado.' },
  },
  required: ['equipo', 'nombre', 'goles'],
  additionalProperties: false,
} as const;

export interface LadoSalida {
  equipo: string | null;
  nombre: string | null;
  goles: number | null;
}

export interface SalidaTabla {
  estado: 'en_juego' | 'entre_torneos';
  torneo: string | null;
  clasifican: number | null;
  filas: { equipo: string; pj: number; g: number; e: number; p: number; gf: number; gc: number; pts: number; ultimos: ('G' | 'E' | 'P')[] }[];
  proximoTorneo: string | null;
  inicio: string | null;
  fuentes: string[];
  notas: string;
}

export interface SalidaPartidos {
  partidos: {
    torneo: string;
    fase: string;
    fecha: number | null;
    internacional: boolean;
    fechaHora: string;
    estadio: string | null;
    ciudad: string | null;
    estado: 'programado' | 'en_juego' | 'finalizado' | 'aplazado';
    local: LadoSalida;
    visitante: LadoSalida;
    fuente: string;
    enVivo: string | null;
  }[];
  notas: string;
}

export interface SalidaNoticias {
  noticias: {
    titulo: string;
    resumen: string;
    fuente: string;
    url: string;
    fecha: string;
    categoria: 'general' | 'fichaje' | 'salida' | 'convocatoria' | 'copas' | 'seleccion';
    equipos: string[];
  }[];
  notas: string;
}

export type Salida = { tabla: SalidaTabla; partidos: SalidaPartidos; noticias: SalidaNoticias };

export const HERRAMIENTAS: Record<Tarea, Anthropic.Beta.BetaTool> = {
  tabla: {
    name: 'entregar_tabla',
    description: 'Entrega la tabla de posiciones de la liga colombiana, o indica que estamos entre torneos. Llámala una sola vez, al final.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        estado: { type: 'string', enum: ['en_juego', 'entre_torneos'] },
        torneo: { ...textoONulo, description: 'Nombre del torneo, p. ej. "Liga BetPlay 2027-I". null entre torneos.' },
        clasifican: { type: ['integer', 'null'], description: 'Cuántos equipos clasifican a la fase final. null entre torneos.' },
        filas: {
          type: 'array',
          description: 'Las 20 filas en orden de posición. Vacío entre torneos.',
          items: {
            type: 'object',
            properties: {
              equipo, pj: entero, g: entero, e: entero, p: entero, gf: entero, gc: entero, pts: entero,
              ultimos: { type: 'array', items: { type: 'string', enum: ['G', 'E', 'P'] }, description: 'Últimos resultados, del más reciente al más antiguo (máximo 5).' },
            },
            required: ['equipo', 'pj', 'g', 'e', 'p', 'gf', 'gc', 'pts', 'ultimos'],
            additionalProperties: false,
          },
        },
        proximoTorneo: { ...textoONulo, description: 'Entre torneos: nombre del próximo torneo. null si hay torneo en juego.' },
        inicio: { ...textoONulo, description: 'Entre torneos: fecha de inicio confirmada, ISO 8601 con zona -05:00. null si no está confirmada.' },
        fuentes: { type: 'array', items: texto, description: 'Enlaces de donde salieron los datos.' },
        notas: { ...texto, description: 'Dudas o problemas encontrados. Vacío si no hubo.' },
      },
      required: ['estado', 'torneo', 'clasifican', 'filas', 'proximoTorneo', 'inicio', 'fuentes', 'notas'],
      additionalProperties: false,
    },
  },
  partidos: {
    name: 'entregar_partidos',
    description: 'Entrega los partidos de la ventana pedida. Llámala una sola vez, al final.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        partidos: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              torneo: { ...texto, description: 'P. ej. "Liga BetPlay 2027-I", "Copa BetPlay 2027", "Copa Libertadores 2027", "Eliminatorias".' },
              fase: { ...texto, description: 'P. ej. "Fecha 15", "Cuartos de final, ida", "Grupo C", "Final, vuelta".' },
              fecha: { type: ['integer', 'null'], description: 'Número de fecha de liga. null si no aplica.' },
              internacional: { type: 'boolean', description: 'true si es de un torneo internacional o de la Selección.' },
              fechaHora: { ...texto, description: 'Inicio, ISO 8601 con zona -05:00 (hora de Colombia).' },
              estadio: textoONulo,
              ciudad: textoONulo,
              estado: { type: 'string', enum: ['programado', 'en_juego', 'finalizado', 'aplazado'] },
              local: lado,
              visitante: lado,
              fuente: { ...texto, description: 'Enlace de donde salió el dato.' },
              enVivo: { ...textoONulo, description: 'Solo partidos de HOY no terminados: enlace a la página de minuto a minuto en vivo de un medio permitido. null si no hay.' },
            },
            required: ['torneo', 'fase', 'fecha', 'internacional', 'fechaHora', 'estadio', 'ciudad', 'estado', 'local', 'visitante', 'fuente', 'enVivo'],
            additionalProperties: false,
          },
        },
        notas: texto,
      },
      required: ['partidos', 'notas'],
      additionalProperties: false,
    },
  },
  noticias: {
    name: 'entregar_noticias',
    description: 'Entrega las noticias confirmadas encontradas. Lista vacía si no hay ninguna confiable. Llámala una sola vez, al final.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        noticias: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              titulo: { ...texto, description: 'Titular propio, máximo 140 caracteres, sin mayúsculas sostenidas.' },
              resumen: { ...texto, description: 'Resumen con palabras propias, 1 o 2 frases, máximo 400 caracteres. Nunca copiar el artículo.' },
              fuente: { ...texto, description: 'Nombre del medio, p. ej. "Win Sports".' },
              url: { ...texto, description: 'Enlace exacto del artículo.' },
              fecha: { ...texto, description: 'Fecha de publicación, ISO 8601 con zona.' },
              categoria: { type: 'string', enum: ['general', 'fichaje', 'salida', 'convocatoria', 'copas', 'seleccion'] },
              equipos: { type: 'array', items: equipo, description: 'Slugs de los equipos de la noticia.' },
            },
            required: ['titulo', 'resumen', 'fuente', 'url', 'fecha', 'categoria', 'equipos'],
            additionalProperties: false,
          },
        },
        notas: texto,
      },
      required: ['noticias', 'notas'],
      additionalProperties: false,
    },
  },
};
