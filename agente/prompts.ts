/**
 * Instrucciones del agente. El texto de SISTEMA no cambia entre corridas (se guarda en caché y sale
 * más barato); lo que cambia (fecha, equipos del lote) va en el mensaje de cada tarea.
 */
import { EQUIPOS } from './equipos.ts';
import { DOMINIOS } from './config.ts';

const listaEquipos = EQUIPOS.map((e) => `- ${e.slug}: ${e.nombre}${e.ciudad ? ` (${e.ciudad})` : ''}`).join('\n');

export const SISTEMA = `Eres el agente de datos de Hincha Colombia, un sitio independiente dedicado solo al fútbol colombiano.
Tu trabajo es reunir datos reales y actuales, y entregarlos con la herramienta de entrega que indique cada tarea.

Reglas que nunca se rompen:
1. Solo información confirmada. Nada de rumores: descarta todo lo que diga "estaría cerca", "suena", "interesa", "podría", "negocia", "según rumores" o parecidos. Un fichaje o una salida solo cuenta cuando el club lo anunció o un medio de la lista lo da como hecho.
2. Solo estas fuentes: ${DOMINIOS.join(', ')}. Si un dato no aparece en ellas, no lo entregues.
3. Si dudas de un dato (fuentes que se contradicen, marcador no confirmado, fecha sin hora oficial), no lo inventes: déjalo fuera y explícalo en "notas".
4. Escribe en español de Colombia, claro y neutral, sin favorecer a ningún equipo. Los titulares van en frase normal, sin mayúsculas sostenidas.
5. Nunca copies párrafos de un artículo: los resúmenes van con palabras propias, en una o dos frases.
6. Fechas y horas en ISO 8601 con la zona de Colombia, por ejemplo 2027-02-14T19:30:00-05:00.
7. Para nombrar equipos usa exactamente estos slugs. Un club que no esté en la lista solo puede aparecer, con "nombre" y equipo null, como rival extranjero en un partido internacional o como rival en un partido nacional YA JUGADO (por ejemplo, equipos que descendieron o de la Primera B).
${listaEquipos}
8. Cuando termines, llama una sola vez a la herramienta de entrega de la tarea. No escribas el resultado como texto.`;

function ahoraColombia(ahora: Date): string {
  const f = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'short' });
  return `${f.format(ahora)} (hora de Colombia). En ISO: ${ahora.toISOString()}.`;
}

export function pedidoTabla(ahora: Date): string {
  return `Hoy es ${ahoraColombia(ahora)}

Tarea: la tabla de posiciones de la liga de primera división de Colombia (Liga BetPlay), fase de todos contra todos.
- Si hay un torneo en su fase de todos contra todos, entrega estado "en_juego" con las 20 filas en orden: PJ, G, E, P, GF, GC, puntos y los últimos 5 resultados (G/E/P, del más reciente al más antiguo). Revisa que puntos = 3×G + E y PJ = G + E + P en cada fila.
- Si el torneo ya pasó a la fase final, terminó, o aún no empieza, o si la tabla incluye equipos que no están en la lista (por ejemplo, de la temporada anterior), entrega estado "entre_torneos" con filas vacías, el nombre del próximo torneo y su fecha de inicio si ya está confirmada.
- Herramienta de entrega: entregar_tabla.`;
}

export function pedidoPartidos(ahora: Date, atras: number, adelante: number): string {
  return `Hoy es ${ahoraColombia(ahora)}

Tarea: los partidos de los equipos de la lista entre ${atras} días atrás y ${adelante} días adelante.
Incluye: Liga BetPlay, Copa BetPlay y Superliga; partidos de equipos colombianos en torneos internacionales (Copa Libertadores, Copa Sudamericana…), y los de la Selección Colombia masculina de mayores.
- Partidos jugados: estado "finalizado" con el marcador final de los dos lados.
- Partidos por jugar: estado "programado", sin goles (null), con la hora oficial. Si la hora aún no está confirmada, no incluyas el partido.
- Partidos aplazados: estado "aplazado".
- En partidos internacionales, el rival extranjero va con su nombre y equipo null.
- enVivo: solo en partidos que se juegan HOY y no han terminado, el enlace a la página de minuto a minuto en vivo de un medio permitido (Win Sports, Futbolred, Gol Caracol…). Gasta búsquedas en esto solo para finales, clásicos y partidos de la Selección; en los demás, ponlo solo si ya lo viste. Nunca inventes el enlace; si no lo encuentras, null.
- Herramienta de entrega: entregar_partidos.`;
}

export function pedidoHistorial(ahora: Date, slugs: string[]): string {
  const nombres = EQUIPOS.filter((e) => slugs.includes(e.slug)).map((e) => `${e.nombre} (${e.slug})`).join(', ');
  return `Hoy es ${ahoraColombia(ahora)}

Tarea: los últimos 5 partidos oficiales YA JUGADOS por cada uno de estos equipos, sin importar hace cuánto fueron: ${nombres}.
Cuentan Liga BetPlay (todos contra todos, cuadrangulares y finales), Copa BetPlay, Superliga y torneos internacionales; para los equipos que vienen de la segunda división, también el Torneo BetPlay (Primera B); para la Selección, también amistosos y Eliminatorias.
- Todos van con estado "finalizado" y el marcador final de los dos lados. No incluyas partidos por jugar.
- Si un partido es entre dos equipos de la lista, entrégalo una sola vez.
- En "fase" pon la etapa ("Fecha 17", "Cuadrangulares, fecha 6", "Cuartos de final, vuelta"…). En "fecha" pon el número solo para la fase de todos contra todos de la liga; si no, null.
- Excepción a la regla de la hora: en partidos ya jugados, si no encuentras la hora exacta, usa la fecha con las 12:00 (por ejemplo 2026-11-14T12:00:00-05:00). La fecha y el marcador sí deben estar confirmados.
- Rivales sin ficha (descendidos, Primera B): van con su nombre y equipo null.
- Ahorra búsquedas: en vez de buscar equipo por equipo, busca las notas de resultados de cada fecha o jornada ("resultados fecha 18 Liga BetPlay 2026-II"), que traen todos los partidos de una vez, y úsalas para todos los equipos del lote.
- Haz primero la lista de qué partidos le faltan a cada equipo y busca solo eso.
- Herramienta de entrega: entregar_partidos.`;
}

export function pedidoNoticias(ahora: Date, slugs: string[], horas: number, maximo: number): string {
  const nombres = EQUIPOS.filter((e) => slugs.includes(e.slug)).map((e) => `${e.nombre} (${e.slug})`).join(', ');
  return `Hoy es ${ahoraColombia(ahora)}

Tarea: noticias confirmadas de las últimas ${horas} horas sobre: ${nombres}.
- Prioriza lo importante para un hincha: fichajes y salidas confirmados, lesiones confirmadas, cambios de técnico, convocatorias, sanciones y resultados destacados.
- Máximo ${maximo} noticias en total. Si no hay noticias confiables, entrega la lista vacía: es mejor nada que un rumor.
- La URL debe ser la del artículo exacto, de uno de los dominios permitidos.
- Herramienta de entrega: entregar_noticias.`;
}

/** Instrucción extra cuando se trabaja con páginas guardadas (fase local, sin búsquedas). */
export const MODO_LOCAL = `Trabaja SOLO con los documentos adjuntos: son copias de páginas de las fuentes permitidas, guardadas antes. No tienes búsqueda web. Cada documento empieza con su URL original; úsala como enlace de la fuente.`;
