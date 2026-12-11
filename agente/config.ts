/**
 * Configuración del agente de datos (CLAUDE.md, sección 6).
 * Cambiar la lista de dominios requiere la aprobación del dueño (sección 6.4).
 */

/**
 * Lista blanca aprobada el 10 dic 2026. El agente solo busca y lee en estos dominios
 * (y sus subdominios), y descarta cualquier noticia cuyo enlace no sea de aquí.
 * Las webs oficiales de los clubes se agregarán cuando el dueño las verifique.
 */
export const DOMINIOS = [
  // Oficiales
  'dimayor.com.co',
  'fcf.com.co',
  'conmebol.com',
  // Medios nacionales
  'winsports.co',
  'futbolred.com',
  'noticiascaracol.com',
  'deportesrcn.com',
  'eltiempo.com',
  'elespectador.com',
  'semana.com',
  'as.com',
  'espn.com.co',
  'espndeportes.espn.com',
  // Medios regionales
  'elcolombiano.com',
  'elpais.com.co',
  'elheraldo.co',
  'vanguardia.com',
  'laopinion.com',
];

export function dominioPermitido(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return DOMINIOS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

/** Modelos (CLAUDE.md 6.1). Para pruebas, el más barato: --modelo=haiku. */
export const MODELOS = {
  haiku: 'claude-haiku-5-5',
  sonnet: 'claude-sonnet-5-5',
  opus: 'claude-opus-5-5',
} as const;
export type NombreModelo = keyof typeof MODELOS;

/** Precios en USD por millón de tokens (verificados el 11 dic 2026; confirmar antes de decidir). */
export const PRECIOS: Record<string, { entrada: number; salida: number; lecturaCache: number }> = {
  'claude-haiku-5-5': { entrada: 0.1, salida: 0.5, lecturaCache: 0.01 },
  'claude-sonnet-5-5': { entrada: 2, salida: 10, lecturaCache: 0.1 },
  'claude-opus-5-5': { entrada: 4, salida: 20, lecturaCache: 0.2 },
};
/** Escribir en la caché cuesta 1,25 veces la entrada normal. */
export const FACTOR_ESCRITURA_CACHE = 1.25;
/** USD por búsqueda web ($10 por 1.000). */
export const PRECIO_BUSQUEDA = 0.01;

/** Modelos con respaldo automático en el servidor si el modelo principal declina una solicitud. */
export const CON_RESPALDO = new Set<string>(['claude-sonnet-5-5', 'claude-opus-5-5']);

/** Tope de gasto estimado por corrida (USD). Si se supera, la corrida se detiene. Se cambia con AGENTE_TOPE_USD. */
export const TOPE_USD_POR_CORRIDA = Number(process.env.AGENTE_TOPE_USD ?? '1');

/** Límites de búsquedas por tarea (eficiencia en tokens, sección 6). */
export const BUSQUEDAS = {
  completa: { tabla: 4, partidos: 8, historial: 16, noticias: 6 },
  ligera: { tabla: 3, partidos: 5, historial: 0, noticias: 5 },
} as const;

/** Ventana de partidos que se piden en cada corrida (días hacia atrás y hacia adelante). */
export const VENTANA_PARTIDOS = {
  completa: { atras: 7, adelante: 21 },
  ligera: { atras: 2, adelante: 7 },
} as const;

/** Cuánto se guarda: partidos de los últimos N días y noticias de los últimos N días. */
export const RETENCION = { diasPartidos: 150, diasNoticias: 30, maxNoticias: 150 } as const;
