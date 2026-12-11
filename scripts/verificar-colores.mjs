// Verifica la regla de contraste mínimo 4.5:1 de los colores de cada club
// (CLAUDE.md, sección 9, "Colores por club"). Uso: npm run colores
import { readdirSync, readFileSync } from 'node:fs';

const FONDO_OSCURO = '#0E1116';
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const dir = new URL('../src/content/equipos/', import.meta.url);
let fallos = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const { colores: c } = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const pruebas = [
    ['texto blanco sobre el color principal', ratio('#FFFFFF', c.principal)],
    ['texto blanco sobre el color oscuro', ratio('#FFFFFF', c.oscuro)],
    ['acento sobre el fondo oscuro', ratio(c.acento, FONDO_OSCURO)],
    ['color principal sobre fondo blanco (modo claro)', ratio(c.principal, '#FFFFFF')],
  ];
  for (const [que, r] of pruebas) {
    if (r < 4.5) { fallos++; console.log(`✗ ${f}: ${que} = ${r.toFixed(2)}:1`); }
  }
}
console.log(fallos ? `\n${fallos} combinación(es) no cumplen 4.5:1.` : 'Todos los colores cumplen el contraste mínimo 4.5:1.');
process.exit(fallos ? 1 : 0);
