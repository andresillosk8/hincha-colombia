/**
 * Chequeos de coherencia de los datos dinámicos (CLAUDE.md, sección 6).
 * Van más allá del esquema: revisan que los números cuadren entre sí.
 * Devuelven la lista de problemas; una lista vacía significa datos válidos.
 */
import type { DatosDinamicos, Lado } from './esquemas';

export function validarCoherencia(d: DatosDinamicos, slugsValidos: Set<string>): string[] {
  const errores: string[] = [];
  if (!d.tabla && !d.entreTorneos) errores.push('Sin tabla: entre torneos hay que indicar el próximo torneo (entreTorneos).');
  const t = d.tabla ?? { filas: [] };

  // Tabla: equipos únicos y conocidos.
  const vistos = new Set<string>();
  for (const f of t.filas) {
    if (!slugsValidos.has(f.equipo)) errores.push(`Tabla: equipo desconocido "${f.equipo}".`);
    if (vistos.has(f.equipo)) errores.push(`Tabla: "${f.equipo}" aparece dos veces.`);
    vistos.add(f.equipo);

    if (f.pts !== 3 * f.g + f.e)
      errores.push(`Tabla: ${f.equipo} tiene ${f.pts} pts, pero 3×${f.g} + ${f.e} = ${3 * f.g + f.e}.`);
    if (f.pj !== f.g + f.e + f.p)
      errores.push(`Tabla: ${f.equipo} tiene PJ ${f.pj}, pero G+E+P = ${f.g + f.e + f.p}.`);
    if (f.ultimos.length > Math.min(5, f.pj))
      errores.push(`Tabla: ${f.equipo} tiene más resultados recientes que partidos jugados.`);
  }

  // Tabla ordenada: puntos de mayor a menor.
  for (let i = 1; i < t.filas.length; i++) {
    if (t.filas[i].pts > t.filas[i - 1].pts)
      errores.push(`Tabla: la fila ${i + 1} (${t.filas[i].equipo}) tiene más puntos que la anterior.`);
  }

  // Goles a favor y en contra deben sumar lo mismo en toda la liga.
  const gf = t.filas.reduce((s, f) => s + f.gf, 0);
  const gc = t.filas.reduce((s, f) => s + f.gc, 0);
  if (gf !== gc) errores.push(`Tabla: los goles a favor (${gf}) no suman igual que los goles en contra (${gc}).`);

  // Partidos.
  const ids = new Set<string>();
  const revisarLado = (id: string, l: Lado) => {
    if (l.equipo && !slugsValidos.has(l.equipo)) errores.push(`Partido ${id}: equipo desconocido "${l.equipo}".`);
  };
  for (const p of d.partidos) {
    if (ids.has(p.id)) errores.push(`Partido ${p.id}: id repetido.`);
    ids.add(p.id);
    revisarLado(p.id, p.local);
    revisarLado(p.id, p.visitante);

    const conMarcador = p.local.goles !== undefined && p.visitante.goles !== undefined;
    if (p.estado === 'finalizado' && !conMarcador) errores.push(`Partido ${p.id}: finalizado sin marcador.`);
    if (p.fechaHasta && p.fechaHasta < p.fechaHora) errores.push(`Partido ${p.id}: fechaHasta es anterior a fechaHora.`);
    if (p.estado === 'programado' && conMarcador) errores.push(`Partido ${p.id}: programado pero con marcador.`);
    if (p.estado === 'programado' && new Date(p.fechaHora) < new Date(d.meta.actualizado))
      errores.push(`Partido ${p.id}: figura como programado pero su fecha ya pasó.`);
    // Un rival nacional sin ficha (descendido o de la Primera B) solo se acepta en partidos ya jugados, con su nombre.
    const sinFicha = [p.local, p.visitante].filter((l) => !l.equipo);
    if (!p.internacional && (sinFicha.length > 1 || (sinFicha.length === 1 && (p.estado !== 'finalizado' || !sinFicha[0].nombre))))
      errores.push(`Partido ${p.id}: un partido nacional debe usar slugs de equipo (salvo un rival sin ficha, con nombre, en un partido ya jugado).`);
  }

  for (const c of d.clasificaciones ?? []) if (!slugsValidos.has(c.equipo)) errores.push(`Clasificación a ${c.torneo}: equipo desconocido "${c.equipo}".`);

  // Tabla del torneo anterior (y sus grupos): las mismas cuentas que la tabla en juego.
  const ta = d.tablaAnterior;
  if (ta) {
    for (const [nombre, filas, sumaCero] of [[ta.torneo, ta.filas, true], ...ta.grupos.map((g) => [`${ta.torneo}, ${g.nombre}`, g.filas, false] as const)] as const) {
      for (const [i, f] of filas.entries()) {
        const n = f.equipo ?? f.nombre;
        if (f.equipo && !slugsValidos.has(f.equipo)) errores.push(`${nombre}: equipo desconocido "${f.equipo}".`);
        if (f.pts !== 3 * f.g + f.e) errores.push(`${nombre}: ${n} tiene ${f.pts} pts, pero 3×${f.g} + ${f.e} = ${3 * f.g + f.e}.`);
        if (f.pj !== f.g + f.e + f.p) errores.push(`${nombre}: ${n} tiene PJ ${f.pj}, pero G+E+P = ${f.g + f.e + f.p}.`);
        if (i > 0 && f.pts > filas[i - 1].pts) errores.push(`${nombre}: la fila ${i + 1} (${n}) tiene más puntos que la anterior.`);
      }
      if (sumaCero) {
        const a = filas.reduce((s, f) => s + f.gf, 0);
        const b = filas.reduce((s, f) => s + f.gc, 0);
        if (a !== b) errores.push(`${nombre}: los goles a favor (${a}) no suman igual que los goles en contra (${b}).`);
      }
    }
  }

  // Noticias: equipos conocidos e ids únicos.
  const idsN = new Set<string>();
  for (const n of d.noticias) {
    if (idsN.has(n.id)) errores.push(`Noticia ${n.id}: id repetido.`);
    idsN.add(n.id);
    for (const e of n.equipos)
      if (!slugsValidos.has(e)) errores.push(`Noticia ${n.id}: equipo desconocido "${e}".`);
  }

  return errores;
}
