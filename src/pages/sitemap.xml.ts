/**
 * Mapa del sitio para buscadores (sitemap.xml). Se genera en cada construcción con todas las páginas públicas.
 * La ficha "por-definir" (cupo del segundo ascendido) no entra hasta que tenga equipo.
 */
import type { APIRoute } from 'astro';
import { datos } from '../lib/datos';

export const GET: APIRoute = async ({ site }) => {
  const { equipos, din } = await datos();
  const hoy = din.meta.actualizado.slice(0, 10);
  const rutas = ['/', '/tabla', '/calendario', '/equipos', '/acerca', ...equipos.filter((e) => e.slug !== 'por-definir').map((e) => `/${e.slug}`)];
  const url = (r: string) => new URL(r, site).href.replace(/\/$/, r === '/' ? '/' : '');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${url(r)}</loc><lastmod>${hoy}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
