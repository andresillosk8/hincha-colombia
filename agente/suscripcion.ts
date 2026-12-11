/**
 * Ejecuta una tarea con Claude Code en modo sin pantalla (`claude -p`), que usa la sesión de tu plan de Claude (Pro/Max)
 * en vez de créditos de la API. Solo para correr en tu PC: consume de los límites de uso de tu plan.
 *
 * Para que cada llamada gaste poco de esos límites, se apaga todo lo que Claude Code carga por defecto
 * (servidores MCP, skills, ajustes, CLAUDE.md, historial) y solo quedan las herramientas WebSearch y WebFetch.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { DOMINIOS } from './config.ts';
import { usoVacio, ErrorTarea, type OpcionesTarea, type Uso } from './claude.ts';
import { MODO_LOCAL, SISTEMA } from './prompts.ts';
import { HERRAMIENTAS, type Tarea } from './salida.ts';

const TIEMPO_MAXIMO_MS = 15 * 60 * 1000;

const ajuste = (busquedas: number) => `

En este entorno no existen las herramientas entregar_tabla, entregar_partidos ni entregar_noticias: entrega el resultado una sola vez
con la herramienta de salida estructurada (StructuredOutput), con exactamente los mismos campos.
Para buscar usa WebSearch y para leer páginas WebFetch, siempre en los dominios permitidos (puedes escribir "site:dominio" en la búsqueda).
Haz como máximo ${busquedas} búsquedas y ${busquedas} lecturas de páginas.
Dominios permitidos: ${DOMINIOS.join(', ')}.`;

/** Busca el ejecutable de Claude Code: CLAUDE_BIN, el `claude` instalado, o el que trae la extensión de VS Code. */
export function ejecutableClaude(): string {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const ext = join(homedir(), '.vscode', 'extensions');
  if (existsSync(ext)) {
    const binario = process.platform === 'win32' ? 'claude.exe' : 'claude';
    const versiones = readdirSync(ext)
      .filter((d) => d.startsWith('anthropic.claude-code-'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .reverse();
    for (const v of versiones) {
      const p = join(ext, v, 'resources', 'native-binary', binario);
      if (existsSync(p)) return p;
    }
  }
  return 'claude';
}

interface ResultadoCLI {
  is_error?: boolean;
  subtype?: string;
  result?: string;
  structured_output?: unknown;
  num_turns?: number;
  usage?: { server_tool_use?: { web_search_requests?: number; web_fetch_requests?: number } };
  modelUsage?: Record<string, { inputTokens?: number; outputTokens?: number; cacheReadInputTokens?: number; cacheCreationInputTokens?: number; webSearchRequests?: number }>;
}

function correrCLI(bin: string, argumentos: string[], entrada: string, cwd: string): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const hijo = spawn(bin, argumentos, { cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    let salida = '';
    let error = '';
    const reloj = setTimeout(() => {
      hijo.kill();
      rechazar(new ErrorTarea(`Claude Code tardó más de ${TIEMPO_MAXIMO_MS / 60000} minutos.`));
    }, TIEMPO_MAXIMO_MS);
    hijo.stdout.on('data', (d) => (salida += d));
    hijo.stderr.on('data', (d) => (error += d));
    hijo.on('error', (e) => {
      clearTimeout(reloj);
      rechazar(new ErrorTarea(`No se pudo abrir Claude Code (${bin}): ${e.message}. Define CLAUDE_BIN con la ruta de claude.`));
    });
    hijo.on('close', (codigo) => {
      clearTimeout(reloj);
      if (salida.trim()) resolver(salida);
      else rechazar(new ErrorTarea(`Claude Code terminó con código ${codigo}: ${error.trim().slice(0, 400) || 'sin mensaje'}`));
    });
    hijo.stdin.end(entrada);
  });
}

export async function ejecutarConSuscripcion<T>(tarea: Tarea, pedido: string, op: OpcionesTarea): Promise<{ salida: T; uso: Uso }> {
  let texto = '';
  if (op.fuente === 'local') {
    if (!op.documentos?.length) throw new ErrorTarea(`No hay páginas guardadas para "${tarea}" (agente/paginas/${tarea}/).`);
    texto += op.documentos.map((d) => `<documento url="${d.url}">\n${d.texto}\n</documento>`).join('\n\n') + '\n\n' + MODO_LOCAL + '\n\n';
  }
  texto += pedido;

  const web = op.fuente === 'web';
  const argumentos = [
    '-p',
    '--model', op.modelo,
    '--output-format', 'json',
    '--json-schema', JSON.stringify(HERRAMIENTAS[tarea].input_schema),
    '--system-prompt', SISTEMA + (web ? ajuste(op.busquedas) : ajuste(0).split('\nPara buscar')[0]),
    '--tools', web ? 'WebSearch,WebFetch' : '',
    // WebFetch solo puede abrir páginas de la lista blanca; cualquier otra se niega sin preguntar.
    ...(web ? ['--allowedTools', ['WebSearch', ...DOMINIOS.flatMap((d) => [`WebFetch(domain:${d})`, `WebFetch(domain:www.${d})`])].join(',')] : []),
    '--permission-mode', 'dontAsk',
    '--strict-mcp-config',
    '--disable-slash-commands',
    '--setting-sources', '',
    '--no-session-persistence',
    '--effort', 'medium',
  ];

  // Carpeta vacía para que Claude Code no lea el CLAUDE.md ni los archivos del proyecto.
  const cwd = mkdtempSync(join(tmpdir(), 'hincha-agente-'));
  let bruto: string;
  try {
    bruto = await correrCLI(ejecutableClaude(), argumentos, texto, cwd);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }

  let r: ResultadoCLI;
  try {
    r = JSON.parse(bruto) as ResultadoCLI;
  } catch {
    throw new ErrorTarea(`Claude Code no devolvió JSON: ${bruto.slice(0, 300)}`);
  }

  const uso = usoVacio();
  uso.llamadas = r.num_turns ?? 1;
  for (const m of Object.values(r.modelUsage ?? {})) {
    uso.entrada += m.inputTokens ?? 0;
    uso.salida += m.outputTokens ?? 0;
    uso.lecturaCache += m.cacheReadInputTokens ?? 0;
    uso.escrituraCache += m.cacheCreationInputTokens ?? 0;
    uso.busquedas += m.webSearchRequests ?? 0; // WebSearch de Claude Code corre aparte: se cuenta aquí
  }
  uso.busquedas ||= r.usage?.server_tool_use?.web_search_requests ?? 0;
  uso.lecturasWeb = r.usage?.server_tool_use?.web_fetch_requests ?? 0;

  if (r.is_error || r.structured_output == null) {
    const motivo = r.result || r.subtype || 'sin detalle';
    if (/log ?in|login|auth|credential/i.test(motivo)) {
      throw new ErrorTarea('Claude Code no tiene sesión iniciada. Abre Claude Code (o ejecuta `claude`) e inicia sesión con tu cuenta del plan.');
    }
    if (/limit|usage/i.test(motivo)) {
      throw new ErrorTarea(`"${tarea}": se alcanzó el límite de uso de tu plan. Intenta cuando se reinicie. (${motivo.slice(0, 200)})`);
    }
    throw new ErrorTarea(`"${tarea}" no entregó resultados: ${motivo.slice(0, 300)}`);
  }
  return { salida: r.structured_output as T, uso };
}
