/** Equipos que conoce el sitio (las fichas de src/content/equipos). El agente solo usa estos slugs. */
import { readdirSync, readFileSync } from 'node:fs';

export interface EquipoAgente {
  slug: string;
  nombre: string;
  nombreCorto: string;
  tipo: 'club' | 'seleccion';
  ciudad: string | null;
}

const dir = new URL('../src/content/equipos/', import.meta.url);

export const EQUIPOS: EquipoAgente[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => {
    const e = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    return { slug: f.replace('.json', ''), nombre: e.nombre, nombreCorto: e.nombreCorto, tipo: e.tipo, ciudad: e.ciudad };
  })
  // El cupo sin definir no es un equipo real: el agente no debe usarlo.
  .filter((e) => e.slug !== 'por-definir');

export const SLUGS = EQUIPOS.map((e) => e.slug);
