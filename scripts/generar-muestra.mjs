// Genera DATOS DE MUESTRA coherentes en src/data/dinamico.json, con el mismo formato
// que producirá el agente (src/lib/esquemas.ts). NO son datos reales.
// Uso: npm run muestra
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const dirEquipos = new URL('../src/content/equipos/', import.meta.url);
const equipos = readdirSync(dirEquipos)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ slug: f.replace('.json', ''), ...JSON.parse(readFileSync(new URL(f, dirEquipos), 'utf8')) }))
  .filter((e) => e.tipo === 'club');
if (equipos.length !== 20) throw new Error(`Se esperaban 20 clubes y hay ${equipos.length}.`);

// Generador pseudoaleatorio con semilla, para que la muestra sea siempre la misma.
let semilla = 2027;
const azar = () => ((semilla = (semilla * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const goles = () => { const r = azar(); return r < 0.3 ? 0 : r < 0.62 ? 1 : r < 0.85 ? 2 : r < 0.96 ? 3 : 4; };

// Calendario todos contra todos (método del círculo): 19 fechas de 10 partidos.
const slugs = equipos.map((e) => e.slug);
const rondas = [];
const rot = slugs.slice(1);
for (let r = 0; r < 19; r++) {
  const lista = [slugs[0], ...rot];
  const partidos = [];
  for (let i = 0; i < 10; i++) {
    const [a, b] = [lista[i], lista[19 - i]];
    partidos.push(r % 2 === 0 ? [a, b] : [b, a]);
  }
  rondas.push(partidos);
  rot.unshift(rot.pop());
}

// La fecha 15 se está jugando "ahora": la mitad ya terminó y la otra mitad viene.
const FECHA_ACTUAL = 15;
const ahora = new Date();
ahora.setUTCMinutes(0, 0, 0);
const HORAS = ['20:00', '22:10', '00:20', '01:30']; // en UTC = 3:00, 5:10, 7:20 y 8:30 p. m. hora Colombia
const datoEquipo = Object.fromEntries(equipos.map((e) => [e.slug, e]));

const partidos = [];
rondas.forEach((ronda, r) => {
  const n = r + 1;
  ronda.forEach(([loc, vis], i) => {
    // Cada fecha se reparte en 4 días alrededor de su día base.
    const base = new Date(ahora.getTime() + (n - FECHA_ACTUAL) * 7 * 864e5);
    const dia = Math.floor(i / 3) - 1; // -1, 0, 1, 2
    const [hh, mm] = HORAS[i % 4].split(':').map(Number);
    const f = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + dia, hh, mm));
    if (hh < 5) f.setUTCDate(f.getUTCDate() + 1); // las horas UTC de madrugada son la noche anterior en Colombia
    const jugado = f < ahora;
    const e = datoEquipo[loc];
    partidos.push({
      id: `liga-2027-1-f${n}-${loc}-${vis}`,
      torneo: 'Liga BetPlay 2027-I',
      fase: `Fecha ${n}`,
      fecha: n,
      internacional: false,
      fechaHora: f.toISOString(),
      ...(e.estadio ? { estadio: e.estadio } : {}),
      ...(e.ciudad ? { ciudad: e.ciudad } : {}),
      estado: jugado ? 'finalizado' : 'programado',
      local: { equipo: loc, ...(jugado ? { goles: goles() } : {}) },
      visitante: { equipo: vis, ...(jugado ? { goles: goles() } : {}) },
    });
  });
});

// Unos partidos internacionales y de la Selección, para probar esas secciones.
const dias = (d, h = 0) => new Date(ahora.getTime() + d * 864e5 + h * 36e5).toISOString();
partidos.push(
  { id: 'lib-muestra-1', torneo: 'Copa Libertadores', fase: 'Grupo C, fecha 1', internacional: true, fechaHora: dias(-5), estadio: 'Estadio Atanasio Girardot', ciudad: 'Medellín', estado: 'finalizado', local: { equipo: 'atletico-nacional', goles: 2 }, visitante: { nombre: '[Rival internacional]', goles: 1 } },
  { id: 'lib-muestra-2', torneo: 'Copa Libertadores', fase: 'Grupo C, fecha 2', internacional: true, fechaHora: dias(3, 1), estado: 'programado', local: { nombre: '[Rival internacional]' }, visitante: { equipo: 'atletico-nacional' } },
  { id: 'sud-muestra-1', torneo: 'Copa Sudamericana', fase: 'Grupo F, fecha 2', internacional: true, fechaHora: dias(4, 2), estadio: 'Estadio El Campín', ciudad: 'Bogotá', estado: 'programado', local: { equipo: 'millonarios' }, visitante: { nombre: '[Rival internacional]' } },
  { id: 'sel-muestra-1', torneo: 'Amistoso internacional', fase: 'Fecha FIFA', internacional: true, fechaHora: dias(-20), estado: 'finalizado', local: { equipo: 'seleccion-colombia', goles: 1 }, visitante: { nombre: '[Selección rival]', goles: 0 } },
  { id: 'sel-muestra-2', torneo: 'Amistoso internacional', fase: 'Fecha FIFA', internacional: true, fechaHora: dias(40), estado: 'programado', local: { equipo: 'seleccion-colombia' }, visitante: { nombre: '[Selección rival]' } },
  { id: 'sel-muestra-3', torneo: 'Amistoso internacional', fase: 'Fecha FIFA', internacional: true, fechaHora: dias(44), estado: 'programado', local: { nombre: '[Selección rival]' }, visitante: { equipo: 'seleccion-colombia' } },
);

// Tabla calculada a partir de los resultados de liga, para que todo cuadre.
const filas = Object.fromEntries(slugs.map((s) => [s, { equipo: s, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, hist: [] }]));
for (const p of partidos.filter((x) => !x.internacional && x.estado === 'finalizado').sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))) {
  const [L, V] = [filas[p.local.equipo], filas[p.visitante.equipo]];
  const [gl, gv] = [p.local.goles, p.visitante.goles];
  for (const [F, a, b] of [[L, gl, gv], [V, gv, gl]]) {
    F.pj++; F.gf += a; F.gc += b;
    const res = a > b ? 'G' : a === b ? 'E' : 'P';
    F[res.toLowerCase()]++;
    F.hist.unshift(res);
  }
}
const tabla = Object.values(filas)
  .map(({ hist, ...f }) => ({ ...f, pts: 3 * f.g + f.e, ultimos: hist.slice(0, 5) }))
  .sort((a, b) => b.pts - a.pts || b.gf - b.gc - (a.gf - a.gc) || b.gf - a.gf || a.equipo.localeCompare(b.equipo));

// Noticias de muestra: entre corchetes para que nunca se confundan con noticias reales.
const n = (id, horas, categoria, equipos, titulo, resumen) => ({
  id, titulo, resumen, fuente: '[Medio de ejemplo]', url: `https://example.com/muestra/${id}`,
  fecha: new Date(ahora.getTime() - horas * 36e5).toISOString(), categoria, equipos,
});
const noticias = [
  n('m1', 1, 'general', ['millonarios'], '[Titular principal de muestra sobre Millonarios]', '[Resumen breve y con palabras propias de una noticia confirmada. Dos o tres líneas como máximo.]'),
  n('m2', 2, 'fichaje', ['atletico-nacional'], '[Atlético Nacional confirma la llegada de un jugador]', '[Resumen de un fichaje confirmado por el club. Sin rumores.]'),
  n('m3', 3, 'convocatoria', ['seleccion-colombia'], '[La Selección Colombia anuncia su convocatoria]', '[Resumen de la lista de convocados confirmada por la FCF.]'),
  n('m4', 5, 'copas', ['atletico-nacional'], '[Atlético Nacional ya conoce su grupo en la Libertadores]', '[Resumen del sorteo y de los rivales del grupo.]'),
  n('m5', 8, 'salida', ['america-de-cali'], '[América de Cali anuncia la salida de un jugador]', '[Resumen de una salida confirmada por el club.]'),
  n('m6', 20, 'general', ['junior'], '[Titular de muestra sobre Junior]', '[Resumen breve de una noticia confirmada.]'),
  n('m7', 26, 'general', ['independiente-santa-fe', 'millonarios'], '[Titular de muestra sobre el clásico capitalino]', '[Resumen breve de una noticia confirmada.]'),
  n('m8', 30, 'seleccion', ['seleccion-colombia'], '[Titular de muestra sobre la Selección Colombia]', '[Resumen breve de una noticia confirmada.]'),
  n('m9', 40, 'general', ['deportivo-cali'], '[Titular de muestra sobre el Deportivo Cali]', '[Resumen breve de una noticia confirmada.]'),
];

const datos = {
  meta: { actualizado: ahora.toISOString(), muestra: true, temporada: '2027' },
  tabla: { torneo: 'Liga BetPlay 2027-I', clasifican: 8, filas: tabla },
  partidos: partidos.sort((a, b) => a.fechaHora.localeCompare(b.fechaHora)),
  noticias,
};
mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/data/dinamico.json', import.meta.url), JSON.stringify(datos, null, 2) + '\n');
console.log(`Muestra generada: ${partidos.length} partidos, ${noticias.length} noticias, actualizado ${datos.meta.actualizado}.`);
