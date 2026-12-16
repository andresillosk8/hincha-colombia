// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Sitio 100% estático (opción A, CLAUDE.md sección 8): se reconstruye y publica
// después de cada corrida del agente de datos.
export default defineConfig({
  // Dirección oficial provisional (15 dic 2026), hasta comprar hinchacolombia.co. Al cambiarla, cambia también public/robots.txt.
  site: 'https://hincha-colombia.web.app',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: { plugins: [tailwindcss()] },
});
