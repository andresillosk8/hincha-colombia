/**
 * Fotografías del sitio con su crédito obligatorio (licencias libres, ver CREDITOS-IMAGENES.md).
 * - Archivos: src/assets/fotos/<nombre>.jpg (Astro los optimiza al construir).
 * - Créditos: src/data/fotos.json. Los agrega `npm run fotos:elegir`.
 */
import type { ImageMetadata } from 'astro';
import creditos from '../data/fotos.json';

const archivos = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/*.jpg', { eager: true });

interface Credito {
  autor: string;
  licencia: string;
  fuente: string;
  alt: string;
  /** Punto de enfoque al recortar (CSS object-position). Por defecto, el centro. */
  enfoque?: string;
  /** true si no es una foto sino una ilustración (p. ej. hecha con IA): el crédito lo dice, para no confundirla con una foto real. */
  ilustracion?: boolean;
}

export interface Foto extends Credito {
  src: ImageMetadata;
  /** Texto corto para mostrar sobre la foto. */
  credito: string;
}

const tabla = creditos as Record<string, Credito>;

export function foto(nombre: string | null | undefined): Foto | null {
  if (!nombre) return null;
  const archivo = archivos[`../assets/fotos/${nombre}.jpg`];
  const c = tabla[nombre];
  if (!archivo || !c) throw new Error(`Foto desconocida: "${nombre}". Revisa src/assets/fotos y src/data/fotos.json.`);
  return { ...c, src: archivo.default, credito: `${c.ilustracion ? 'Ilustración' : 'Foto'}: ${c.autor}, ${c.licencia}` };
}

/** Fotos que se usan en el sitio (para la lista de créditos). */
export function todasLasFotos(usadas?: Set<string>): Foto[] {
  return Object.keys(tabla)
    .filter((n) => !usadas || usadas.has(n))
    .map((n) => foto(n)!);
}
