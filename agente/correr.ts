/**
 * Agente de datos de Hincha Colombia (CLAUDE.md, sección 6).
 *
 * Uso:
 *   npm run agente                                   # sin costo: repite respuestas grabadas (prueba el flujo completo)
 *   npm run agente -- --fuente=local --modelo=haiku  # con páginas guardadas en agente/paginas/ (sin búsquedas)
 *   npm run agente -- --fuente=web --tipo=ligera     # búsqueda real en las fuentes aprobadas
 *
 * Motor (--motor): "suscripcion" (por defecto) usa Claude Code con la sesión de tu plan de Claude (Pro/Max), sin créditos de API;
 * "api" usa la API de Anthropic (ANTHROPIC_API_KEY o `ant auth login`), pensado para GitHub Actions.
 *
 * Opciones:
 *   --fuente=grabado|local|web   (por defecto grabado: no gasta nada)
 *   --tipo=completa|ligera       (completa: mañana; ligera: tarde y noche)
 *   --modelo=haiku|sonnet|opus   (por defecto sonnet, o AGENTE_MODELO)
 *   --motor=suscripcion|api      (por defecto suscripcion, o AGENTE_MOTOR)
 *   --solo=tabla,partidos,noticias
 *   --grabacion=muestra          (carpeta de agente/grabaciones/ que se repite con --fuente=grabado)
 *   --escribir                   (escribe src/data/dinamico.json; sin esto, escribe agente/salida/dinamico.json para revisar)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import type { DatosDinamicos } from '../src/lib/esquemas.ts';
import { BUSQUEDAS, MODELOS, TOPE_USD_POR_CORRIDA, VENTANA_PARTIDOS, type NombreModelo } from './config.ts';
import { costo, ejecutarTarea, ErrorTarea, sumarUso, usoVacio, type Documento, type Uso } from './claude.ts';
import { combinar, convertirNoticias, convertirPartidos, convertirTabla, type Registro } from './combinar.ts';
import { EQUIPOS } from './equipos.ts';
import { ejecutarConSuscripcion } from './suscripcion.ts';
import { pedidoHistorial, pedidoNoticias, pedidoPartidos, pedidoTabla } from './prompts.ts';
import type { Salida, Tarea } from './salida.ts';

const raiz = new URL('../', import.meta.url);
const ruta = (p: string) => new URL(p, raiz);

// ---------------------------------------------------------------- opciones
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'si'];
  }),
);
const fuente = (args.fuente ?? 'grabado') as 'grabado' | 'local' | 'web';
const tipo = (args.tipo ?? 'completa') as 'completa' | 'ligera';
const nombreModelo = (args.modelo ?? process.env.AGENTE_MODELO ?? 'sonnet') as NombreModelo;
const modelo = MODELOS[nombreModelo];
const motor = (args.motor ?? process.env.AGENTE_MOTOR ?? 'suscripcion') as 'suscripcion' | 'api';
const grabacion = args.grabacion ?? 'muestra';
const tareas = (args.solo?.split(',') ?? ['tabla', 'partidos', 'noticias']) as Tarea[];
const escribir = args.escribir === 'si';

if (!['grabado', 'local', 'web'].includes(fuente) || !['completa', 'ligera'].includes(tipo) || !modelo || !['suscripcion', 'api'].includes(motor)) {
  console.error('Opciones inválidas. Mira el encabezado de agente/correr.ts.');
  process.exit(2);
}

if (!tareas.includes('tabla') && leerJSON<DatosDinamicos>(ruta('src/data/dinamico.json')).meta.muestra) {
  console.error('El sitio aún tiene datos de muestra: la primera corrida real debe incluir la tabla (quita --solo o agrega "tabla").');
  process.exit(2);
}

// ---------------------------------------------------------------- utilidades
function leerJSON<T>(p: URL): T {
  return JSON.parse(readFileSync(p, 'utf8')) as T;
}

function documentos(tarea: Tarea): Documento[] {
  const dir = ruta(`agente/paginas/${tarea}/`);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.txt'))
    .map((f) => {
      const t = readFileSync(new URL(f, dir), 'utf8');
      const url = /^URL: (.+)$/m.exec(t)?.[1]?.trim() ?? f;
      return { url, texto: t.replace(/^URL: .+\n(Guardada: .+\n)?\n?/, '') };
    });
}

const lotes = <T>(lista: T[], n: number) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));

// ---------------------------------------------------------------- corrida
const inicio = new Date();
const ahora = inicio;
const uso: Uso = usoVacio();
const errores: string[] = [];
const salidas: Partial<Salida> = {};
let detenida = false;

async function tarea<T extends Tarea>(t: T, pedido: string, busquedas: number): Promise<Salida[T] | null> {
  if (detenida) return null;
  if (fuente === 'grabado') {
    const p = ruta(`agente/grabaciones/${grabacion}/${t}.json`);
    if (!existsSync(p)) {
      errores.push(`No hay grabación de "${t}" en agente/grabaciones/${grabacion}/.`);
      return null;
    }
    return leerJSON<Salida[T]>(p);
  }
  try {
    const op = { modelo, fuente, busquedas, documentos: fuente === 'local' ? documentos(t) : [] };
    const r = motor === 'api' ? await ejecutarTarea<Salida[T]>(t, pedido, op) : await ejecutarConSuscripcion<Salida[T]>(t, pedido, op);
    Object.assign(uso, sumarUso(uso, r.uso));
    const gastado = costo(uso, modelo);
    // Con el plan no se cobra por llamada: el tope de dinero solo aplica a la API.
    if (motor === 'api' && gastado > TOPE_USD_POR_CORRIDA) {
      errores.push(`Se superó el tope de gasto de la corrida (≈ US$${gastado.toFixed(3)} > US$${TOPE_USD_POR_CORRIDA}). Se detiene.`);
      detenida = true;
    }
    return r.salida;
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      errores.push('Sin credenciales de la API de Anthropic. Ejecuta `ant auth login` o define ANTHROPIC_API_KEY en el archivo .env (nunca en el código).');
      detenida = true;
    } else if (e instanceof Anthropic.RateLimitError) {
      errores.push(`"${t}": límite de uso de la API, intenta más tarde.`);
    } else if (e instanceof Anthropic.APIError) {
      errores.push(`"${t}": error ${e.status} de la API: ${e.message}`);
    } else if (e instanceof ErrorTarea) {
      errores.push(e.message);
    } else {
      throw e;
    }
    return null;
  }
}

const b = BUSQUEDAS[tipo];
if (tareas.includes('tabla')) {
  const s = await tarea('tabla', pedidoTabla(ahora), b.tabla);
  if (s) salidas.tabla = s;
}
if (tareas.includes('partidos')) {
  const v = VENTANA_PARTIDOS[tipo];
  const juntos: Salida['partidos'] = { partidos: [], notas: '' };
  const s = await tarea('partidos', pedidoPartidos(ahora, v.atras, v.adelante), b.partidos);
  if (s) {
    juntos.partidos.push(...s.partidos);
    juntos.notas += s.notas ? `${s.notas}\n` : '';
  }
  // Corrida completa: además, los últimos 5 partidos de cada equipo aunque sean viejos (entre torneos la ventana no alcanza).
  // Solo los equipos a los que aún les faltan partidos en los datos actuales, para gastar menos.
  const actuales = leerJSON<DatosDinamicos>(ruta('src/data/dinamico.json'));
  const jugados = (s: string) =>
    actuales.meta.muestra ? 0 : actuales.partidos.filter((p) => p.estado === 'finalizado' && (p.local.equipo === s || p.visitante.equipo === s)).length;
  const faltan = EQUIPOS.map((e) => e.slug).filter((s) => jugados(s) < 5);
  if (tipo === 'completa' && fuente !== 'grabado' && faltan.length) {
    for (const g of lotes(faltan, 10)) {
      const h = await tarea('partidos', pedidoHistorial(ahora, g), b.historial);
      if (h) {
        juntos.partidos.push(...h.partidos);
        juntos.notas += h.notas ? `[últimos 5] ${h.notas}\n` : '';
      }
    }
  }
  if (juntos.partidos.length || juntos.notas) salidas.partidos = juntos;
}
if (tareas.includes('noticias')) {
  // Completa: los 20 equipos en 3 lotes, últimas 24 h. Ligera: un solo lote, solo lo de última hora.
  const grupos = tipo === 'completa' ? lotes(EQUIPOS.map((e) => e.slug), 7) : [EQUIPOS.map((e) => e.slug)];
  const juntas: Salida['noticias'] = { noticias: [], notas: '' };
  for (const [i, g] of grupos.entries()) {
    const s = fuente === 'grabado' && i > 0 ? null : await tarea('noticias', pedidoNoticias(ahora, g, tipo === 'completa' ? 24 : 10, tipo === 'completa' ? 8 : 6), b.noticias);
    if (s) {
      juntas.noticias.push(...s.noticias);
      juntas.notas += s.notas ? `${s.notas}\n` : '';
    }
  }
  if (juntas.noticias.length || juntas.notas) salidas.noticias = juntas;
}

// Guarda lo que entregó el modelo, para poder repetir la corrida sin costo (--fuente=grabado --grabacion=ultima).
if (fuente !== 'grabado') {
  const dir = ruta('agente/grabaciones/ultima/');
  mkdirSync(dir, { recursive: true });
  for (const [t, s] of Object.entries(salidas)) writeFileSync(new URL(`${t}.json`, dir), JSON.stringify(s, null, 2));
}

// ---------------------------------------------------------------- combinar y validar
const anterior = leerJSON<DatosDinamicos>(ruta('src/data/dinamico.json'));
// Los datos de muestra nunca se mezclan con datos reales: se parte de cero.
const base: DatosDinamicos = anterior.meta.muestra
  ? { meta: anterior.meta, tabla: null, entreTorneos: null, tablaAnterior: null, partidos: [], clasificaciones: [], noticias: [] }
  : { ...anterior, entreTorneos: anterior.entreTorneos ?? null, tablaAnterior: anterior.tablaAnterior ?? null };
const slugs = new Set(readdirSync(ruta('src/content/equipos/')).map((f) => f.replace('.json', '')));
const registro: Registro = { aplicadas: [], rechazadas: [], avisos: [] };

const nuevo = combinar(
  base,
  {
    tabla: salidas.tabla && convertirTabla(salidas.tabla),
    partidos: salidas.partidos && convertirPartidos(salidas.partidos, registro.avisos),
    noticias: salidas.noticias && convertirNoticias(salidas.noticias, registro.avisos),
  },
  ahora,
  slugs,
  registro,
);

let destino: string | null = null;
if (nuevo && registro.aplicadas.length > 0) {
  destino = escribir ? 'src/data/dinamico.json' : 'agente/salida/dinamico.json';
  mkdirSync(ruta(destino.replace(/[^/]+$/, '')), { recursive: true });
  writeFileSync(ruta(destino), JSON.stringify(nuevo, null, 2) + '\n');
} else {
  errores.push('No se escribió nada: no hubo datos nuevos válidos. La web sigue con los últimos datos buenos.');
}

// ---------------------------------------------------------------- log de la corrida
const fin = new Date();
const log = {
  inicio: inicio.toISOString(),
  fin: fin.toISOString(),
  segundos: Math.round((fin.getTime() - inicio.getTime()) / 1000),
  tipo,
  fuente,
  motor: fuente === 'grabado' ? null : motor,
  modelo: fuente === 'grabado' ? null : modelo,
  exito: errores.length === 0 && registro.rechazadas.length === 0,
  actualizado: registro.aplicadas,
  rechazado: registro.rechazadas,
  destino,
  uso,
  // Con --motor=suscripcion no se cobra: es lo que costaría la misma corrida con la API (sirve para decidir modelo y tope, 6.1).
  costoEstimadoUSD: fuente === 'grabado' ? 0 : Number(costo(uso, modelo).toFixed(4)),
  notasDelModelo: Object.fromEntries(Object.entries(salidas).map(([t, s]) => [t, s.notas]).filter(([, n]) => n)),
  avisos: registro.avisos,
  errores,
};
mkdirSync(ruta('agente/logs/'), { recursive: true });
const nombreLog = `${inicio.toISOString().slice(0, 16).replace(/[:T]/g, '-')}_${tipo}_${fuente}.json`;
writeFileSync(ruta(`agente/logs/${nombreLog}`), JSON.stringify(log, null, 2));

console.log(`\nCorrida ${tipo} (${fuente}${log.modelo ? `, ${log.modelo}, ${motor}` : ''}) en ${log.segundos} s`);
console.log(`  Actualizado: ${registro.aplicadas.join(', ') || 'nada'}`);
for (const r of registro.rechazadas) console.log(`  Rechazado "${r.tarea}": ${r.errores.slice(0, 3).join(' | ')}`);
if (fuente !== 'grabado') console.log(`  Uso: ${uso.llamadas} llamadas, ${uso.busquedas} búsquedas, ${uso.entrada + uso.escrituraCache + uso.lecturaCache} tokens de entrada, ${uso.salida} de salida. ${motor === 'api' ? 'Costo' : 'Equivalente en la API (tu plan no cobra)'} ≈ US$${log.costoEstimadoUSD}`);
for (const a of registro.avisos.slice(0, 10)) console.log(`  Aviso: ${a}`);
for (const e of errores) console.log(`  Error: ${e}`);
console.log(`  ${destino ? `Escrito en ${destino}` : 'Sin cambios'}. Log: agente/logs/${nombreLog}\n`);
process.exit(log.exito ? 0 : 1);
