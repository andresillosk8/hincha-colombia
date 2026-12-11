/**
 * Guarda una página de una fuente aprobada como texto, para probar el agente sin búsquedas (CLAUDE.md 6.5).
 * Uso: npm run agente:guardar -- <tabla|partidos|noticias> <url>
 * Las copias quedan en agente/paginas/<tarea>/ y no se suben a Git (son contenido de los medios).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dominioPermitido } from './config.ts';

const [tarea, url] = process.argv.slice(2);
if (!['tabla', 'partidos', 'noticias'].includes(tarea ?? '') || !url) {
  console.error('Uso: npm run agente:guardar -- <tabla|partidos|noticias> <url>');
  process.exit(2);
}
if (!dominioPermitido(url)) {
  console.error(`Esa página no es de la lista blanca de fuentes (agente/config.ts): ${url}`);
  process.exit(2);
}

const r = await fetch(url, { headers: { 'User-Agent': 'HinchaColombiaAgente/0.1', 'Accept-Language': 'es-CO,es' } });
if (!r.ok) {
  console.error(`La página respondió ${r.status}.`);
  process.exit(1);
}
const html = await r.text();

/** HTML a texto simple: sin scripts ni menús, con filas de tabla en una línea para que se lean las posiciones. */
const texto = html
  .replace(/<(script|style|noscript|svg|iframe|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<\/(td|th)>/gi, ' | ')
  .replace(/<(br|\/p|\/div|\/tr|\/li|\/h[1-6]|\/section|\/article)[^>]*>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/[ \t]+/g, ' ')
  .replace(/ *\n */g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const nombre = new URL(url).hostname.replace(/^www\./, '') + new URL(url).pathname.replace(/[^a-z0-9]+/gi, '-').slice(0, 80);
const dir = new URL(`./paginas/${tarea}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL(`${nombre.replace(/-$/, '')}.txt`, dir), `URL: ${url}\nGuardada: ${new Date().toISOString()}\n\n${texto}\n`);
console.log(`Guardada en agente/paginas/${tarea}/ (${texto.length.toLocaleString('es-CO')} caracteres, ~${Math.round(texto.length / 4).toLocaleString('es-CO')} tokens).`);
