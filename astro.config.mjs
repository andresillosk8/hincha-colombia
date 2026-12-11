// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Sitio 100% estático (opción A, CLAUDE.md sección 8): se reconstruye y publica
// después de cada corrida del agente de datos.
export default defineConfig({
  site: 'https://hinchacolombia.co',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: { plugins: [tailwindcss()] },
});
