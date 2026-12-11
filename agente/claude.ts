/** Ejecuta una tarea con la API de Claude y devuelve lo que el modelo entregó con la herramienta de la tarea. */
import Anthropic from '@anthropic-ai/sdk';
import { CON_RESPALDO, DOMINIOS, FACTOR_ESCRITURA_CACHE, PRECIO_BUSQUEDA, PRECIOS } from './config.ts';
import { HERRAMIENTAS, type Tarea } from './salida.ts';
import { MODO_LOCAL, SISTEMA } from './prompts.ts';

export interface Uso {
  llamadas: number;
  entrada: number;
  salida: number;
  escrituraCache: number;
  lecturaCache: number;
  busquedas: number;
  lecturasWeb: number;
}

export const usoVacio = (): Uso => ({ llamadas: 0, entrada: 0, salida: 0, escrituraCache: 0, lecturaCache: 0, busquedas: 0, lecturasWeb: 0 });

export function sumarUso(a: Uso, b: Uso): Uso {
  return {
    llamadas: a.llamadas + b.llamadas,
    entrada: a.entrada + b.entrada,
    salida: a.salida + b.salida,
    escrituraCache: a.escrituraCache + b.escrituraCache,
    lecturaCache: a.lecturaCache + b.lecturaCache,
    busquedas: a.busquedas + b.busquedas,
    lecturasWeb: a.lecturasWeb + b.lecturasWeb,
  };
}

/** Costo estimado en USD (aproximado: los precios pueden cambiar). */
export function costo(u: Uso, modelo: string): number {
  const p = PRECIOS[modelo];
  if (!p) return 0;
  const tokens = (u.entrada * p.entrada + u.escrituraCache * p.entrada * FACTOR_ESCRITURA_CACHE + u.lecturaCache * p.lecturaCache + u.salida * p.salida) / 1e6;
  return tokens + u.busquedas * PRECIO_BUSQUEDA;
}

export interface Documento {
  url: string;
  texto: string;
}

export interface OpcionesTarea {
  modelo: string;
  fuente: 'web' | 'local';
  busquedas: number;
  documentos?: Documento[];
}

export class ErrorTarea extends Error {}

const MAX_VUELTAS = 8;

let cliente: Anthropic | null = null;

export async function ejecutarTarea<T>(tarea: Tarea, pedido: string, op: OpcionesTarea): Promise<{ salida: T; uso: Uso }> {
  // Lee la credencial de ANTHROPIC_API_KEY o del inicio de sesión con `ant auth login`. Nunca va en el código.
  cliente ??= new Anthropic();
  const entrega = HERRAMIENTAS[tarea];
  const uso = usoVacio();

  const tools: Anthropic.Beta.BetaToolUnion[] = [entrega];
  if (op.fuente === 'web') {
    const ubicacion = { type: 'approximate' as const, country: 'CO', timezone: 'America/Bogota' };
    tools.push(
      { type: 'web_search_20260318', name: 'web_search', max_uses: op.busquedas, allowed_domains: DOMINIOS, user_location: ubicacion },
      { type: 'web_fetch_20260318', name: 'web_fetch', max_uses: op.busquedas, allowed_domains: DOMINIOS, max_content_tokens: 20000 },
    );
  }

  const contenido: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (op.fuente === 'local') {
    if (!op.documentos?.length) throw new ErrorTarea(`No hay páginas guardadas para "${tarea}" (agente/paginas/${tarea}/).`);
    for (const d of op.documentos) {
      contenido.push({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: `URL: ${d.url}\n\n${d.texto}` }, title: d.url });
    }
    contenido.push({ type: 'text', text: MODO_LOCAL });
  }
  contenido.push({ type: 'text', text: pedido });

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: contenido }];
  let contenedor: string | undefined;
  let recordatorios = 0;

  for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
    const respaldo = CON_RESPALDO.has(op.modelo);
    const r = await cliente.beta.messages.create({
      model: op.modelo,
      max_tokens: 16000,
      // El texto fijo de instrucciones va en caché: las corridas siguientes lo pagan a una fracción del precio.
      system: [{ type: 'text', text: SISTEMA, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'medium' },
      tools,
      tool_choice: { type: 'auto' },
      messages,
      ...(contenedor ? { container: contenedor } : {}),
      // Si el modelo principal declina por sus filtros de seguridad, el servidor reintenta con otro modelo.
      ...(respaldo ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    });

    uso.llamadas++;
    uso.entrada += r.usage.input_tokens;
    uso.salida += r.usage.output_tokens;
    uso.escrituraCache += r.usage.cache_creation_input_tokens ?? 0;
    uso.lecturaCache += r.usage.cache_read_input_tokens ?? 0;
    uso.busquedas += r.usage.server_tool_use?.web_search_requests ?? 0;
    uso.lecturasWeb += r.usage.server_tool_use?.web_fetch_requests ?? 0;
    if (r.container?.id) contenedor = r.container.id;

    if (r.stop_reason === 'refusal') {
      throw new ErrorTarea(`El modelo declinó la tarea "${tarea}" (${r.stop_details?.category ?? 'sin categoría'}).`);
    }

    const bloque = r.content.find((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use' && b.name === entrega.name);
    if (bloque) return { salida: bloque.input as T, uso };

    if (r.stop_reason === 'max_tokens') throw new ErrorTarea(`La respuesta de "${tarea}" se cortó por longitud.`);

    messages.push({ role: 'assistant', content: r.content });
    if (r.stop_reason === 'pause_turn') continue; // la búsqueda en el servidor hizo una pausa: se reanuda tal cual

    // Terminó sin llamar a la herramienta de entrega: se le recuerda una vez.
    if (recordatorios++ >= 1) break;
    messages.push({ role: 'user', content: `Entrega el resultado llamando a la herramienta ${entrega.name}.` });
  }
  throw new ErrorTarea(`La tarea "${tarea}" terminó sin entregar resultados.`);
}
