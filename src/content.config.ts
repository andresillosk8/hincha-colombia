/**
 * Contenido ESTÁTICO de cada ficha (CLAUDE.md, sección 5.1).
 * Un archivo JSON por equipo en src/content/equipos/. El agente diario NO toca estos archivos.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const Color = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const equipos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/equipos' }),
  schema: z.object({
    nombre: z.string(),
    nombreCorto: z.string(),
    tipo: z.enum(['club', 'seleccion']),
    ciudad: z.string().nullable(),
    estadio: z.string().nullable(),
    fundacion: z.number().int().nullable(),
    /** Ruta pública del escudo (carpeta public/escudos). */
    escudo: z.string().nullable(),
    /** Nombre de la foto en src/assets/fotos (sin extensión). Créditos en src/lib/fotos.ts. */
    foto: z.string().nullable(),
    colores: z.object({
      /** Fondo del encabezado de la ficha (texto blanco encima). */
      principal: Color,
      /** Versión oscura para degradados. */
      oscuro: Color,
      /** Franja inferior del encabezado. */
      secundario: Color,
      /** Versión clara para resaltar sobre el fondo oscuro del sitio. */
      acento: Color,
      /** false hasta comparar con los colores oficiales del club. */
      verificados: z.boolean(),
    }),
    /** false hasta que el dueño verifique ciudad, estadio y año de fundación. */
    identidadVerificada: z.boolean(),
    editorial: z.object({
      /** Nada se publica sin que el dueño lo revise (sección 5.1). */
      revisado: z.boolean(),
      historia: z.string().nullable(),
      titulos: z.array(
        z.object({ nombre: z.string(), cantidad: z.number().int().min(0), anios: z.array(z.number().int()).default([]) }),
      ),
      idolos: z.array(
        z.object({ nombre: z.string(), epoca: z.string(), texto: z.string(), foto: z.string().nullable().default(null) }),
      ),
      fuentes: z.array(z.object({ titulo: z.string(), url: z.url() })),
    }),
  }),
});

export const collections = { equipos };
