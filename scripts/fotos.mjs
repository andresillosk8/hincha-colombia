// Buscador de fotos libres para las fichas (gratis, sin claves ni IA).
//
// Usa Openverse (https://openverse.org), el buscador abierto de imágenes con licencias libres
// (Flickr, Wikimedia Commons y otros). Solo acepta licencias que permiten uso comercial y
// modificación (CC0, dominio público, CC BY y CC BY-SA), para que sirvan también cuando haya publicidad.
//
//   npm run fotos:buscar                       → candidatas para todos los equipos
//   npm run fotos:buscar -- millonarios junior → solo esos equipos
//   npm run fotos:elegir -- millonarios 3      → usa la candidata 3 en la ficha de Millonarios
//
// Las candidatas quedan en fotos-candidatas/ (no se sube a Git): abre fotos-candidatas/index.html
// para verlas. Revisar siempre a ojo que no tengan marcas de agua ni logos superpuestos.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = new URL('../', import.meta.url);
const CANDIDATAS = new URL('fotos-candidatas/', RAIZ);
const DIR_EQUIPOS = new URL('src/content/equipos/', RAIZ);
const DIR_FOTOS = new URL('src/assets/fotos/', RAIZ);
const CREDITOS = new URL('src/data/fotos.json', RAIZ);
const UA = 'HinchaColombiaFotos/0.1 (buscador de fotos libres para un sitio estático)';
const API = 'https://api.openverse.org/v1/images/';
const MAX_CANDIDATAS = 12;

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const leerJSON = (u) => JSON.parse(readFileSync(u, 'utf8'));
const escribirJSON = (u, d) => writeFileSync(u, JSON.stringify(d, null, 2) + '\n');

async function pedir(url, intentos = 4) {
  for (let i = 0; i < intentos; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) return r;
    if (r.status === 429 || r.status >= 500) {
      const s = Number(r.headers.get('retry-after')) || 15 * (i + 1);
      console.log(`   (el servidor pide esperar ${s} s)`);
      await esperar(s * 1000);
      continue;
    }
    throw new Error(`HTTP ${r.status} en ${url}`);
  }
  throw new Error(`Sin respuesta tras ${intentos} intentos: ${url}`);
}

function equipos() {
  return readdirSync(DIR_EQUIPOS)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ slug: f.replace('.json', ''), ...leerJSON(new URL(f, DIR_EQUIPOS)) }))
    .filter((e) => e.slug !== 'por-definir');
}

function consultas(e) {
  if (e.tipo === 'seleccion') return ['Selección Colombia fútbol', 'Colombia national football team', 'Colombia hinchas estadio'];
  const estadio = e.estadio?.replace(/\s*\(.*\)/, '');
  const q = [];
  // Estadio + ciudad evita confusiones (p. ej. "Estadio Centenario" de Armenia vs. el de Montevideo).
  if (estadio) q.push(e.ciudad ? `${estadio} ${e.ciudad}` : estadio);
  q.push(e.nombre, `hinchas ${e.nombre}`);
  if (e.ciudad) q.push(`estadio ${e.ciudad} Colombia`);
  return q;
}

const NO_SIRVE = /logo|escudo|crest|shield|badge|emblem|camiseta|jersey|kit|uniforme|mapa|map|bandera|flag|svg|diagram|plano|sticker|tarjeta|card|billete|stamp|sello/i;

/* ----------------------------------------------------------------- fuentes */
const limpiar = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const LICENCIA_OK = /^(cc0|cc by(-sa)? [\d.]+|public domain|pd\b|pdm)/i;

/** Wikimedia Commons: búsqueda directa de archivos de imagen. */
async function buscarCommons(q) {
  const p = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '25',
    gsrsearch: `${q} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '400',
    iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription',
  });
  const d = await (await pedir(`https://commons.wikimedia.org/w/api.php?${p}`)).json();
  return Object.values(d.query?.pages ?? {}).flatMap((pg) => {
    const ii = pg.imageinfo?.[0];
    const m = ii?.extmetadata ?? {};
    const lic = limpiar(m.LicenseShortName?.value);
    if (!ii || ii.mime !== 'image/jpeg' || !LICENCIA_OK.test(lic) || /nc|nd/i.test(lic.replace(/^cc/i, ''))) return [];
    const titulo = pg.title.replace(/^File:/, '').replace(/\.jpe?g$/i, '');
    return [{
      titulo, autor: limpiar(m.Artist?.value).slice(0, 80) || 'Autor desconocido', licencia: lic,
      fuente: ii.descriptionurl, url: ii.url, miniatura: ii.thumburl, ancho: ii.width, alto: ii.height,
      origen: 'wikimedia', texto: `${titulo} ${limpiar(m.ImageDescription?.value)}`,
    }];
  });
}

/** Openverse: agrega Flickr, Wikimedia y otros sitios con licencias libres. */
async function buscarOpenverse(q) {
  const p = new URLSearchParams({ q, license_type: 'commercial,modification', category: 'photograph', mature: 'false', page_size: '20' });
  const d = await (await pedir(`${API}?${p}`)).json();
  return (d.results ?? []).map((r) => ({
    titulo: r.title, autor: r.creator || 'Autor desconocido',
    licencia: `${r.license === 'cc0' || r.license === 'pdm' ? r.license.toUpperCase() : 'CC ' + r.license.toUpperCase()} ${r.license_version ?? ''}`.trim(),
    fuente: r.foreign_landing_url, url: r.url, miniatura: r.thumbnail, ancho: r.width ?? 0, alto: r.height ?? 1,
    origen: r.source, texto: `${r.title} ${(r.tags ?? []).map((t) => t.name).join(' ')}`,
  }));
}

/* ------------------------------------------------------------------ buscar */
async function buscar(slugs) {
  mkdirSync(CANDIDATAS, { recursive: true });
  const lista = equipos().filter((e) => !slugs.length || slugs.includes(e.slug));
  for (const e of lista) {
    console.log(`\n${e.nombre}`);
    const vistas = new Map();
    for (const q of consultas(e)) {
      for (const fuente of [buscarCommons, buscarOpenverse]) {
        const rs = await fuente(q).catch((err) => (console.log(`   ${fuente.name} falló: ${err.message}`), []));
        let nuevas = 0;
        for (const c of rs) {
          const clave = decodeURIComponent(c.url.split('/').pop() ?? c.url).toLowerCase();
          if (vistas.has(clave) || c.ancho < 1200 || c.ancho / c.alto < 1.25 || c.ancho / c.alto > 2.6) continue;
          if (NO_SIRVE.test(c.texto)) continue;
          delete c.texto;
          vistas.set(clave, { ...c, consulta: q });
          nuevas++;
        }
        console.log(`   ${fuente === buscarCommons ? 'Commons  ' : 'Openverse'} "${q}": ${nuevas} útiles`);
        await esperar(1500);
      }
    }
    // Máximo 3 fotos de una misma serie (títulos que solo cambian en el número final).
    const porSerie = new Map();
    const cands = [...vistas.values()]
      .filter((c) => {
        const serie = c.titulo.replace(/[\s\d_.()-]+$/, '').toLowerCase();
        porSerie.set(serie, (porSerie.get(serie) ?? 0) + 1);
        return porSerie.get(serie) <= 3;
      })
      .slice(0, MAX_CANDIDATAS);
    // Descarga miniaturas y arma la hoja de contactos.
    const miniaturas = [];
    for (const [i, c] of cands.entries()) {
      try {
        const buf = Buffer.from(await (await pedir(c.miniatura)).arrayBuffer());
        miniaturas.push({ i: i + 1, buf });
      } catch (err) {
        console.log(`   miniatura ${i + 1} falló: ${err.message}`);
      }
      await esperar(400);
    }
    escribirJSON(new URL(`${e.slug}.json`, CANDIDATAS), cands);
    if (miniaturas.length) await hojaDeContactos(e.slug, miniaturas);
    console.log(`   ${cands.length} candidatas → fotos-candidatas/${e.slug}.jpg`);
  }
  indiceHTML();
}

async function hojaDeContactos(slug, miniaturas) {
  const W = 400, H = 250, COLS = 4;
  const filas = Math.ceil(miniaturas.length / COLS);
  const capas = [];
  for (const [k, m] of miniaturas.entries()) {
    const x = (k % COLS) * W, y = Math.floor(k / COLS) * H;
    const img = await sharp(m.buf).resize(W - 6, H - 6, { fit: 'cover' }).toBuffer().catch(() => null);
    if (img) capas.push({ input: img, left: x + 3, top: y + 3 });
    const etiqueta = Buffer.from(`<svg width="54" height="40"><rect width="54" height="40" rx="6" fill="#FCD116"/><text x="27" y="29" font-size="26" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#12151A">${m.i}</text></svg>`);
    capas.push({ input: etiqueta, left: x + 10, top: y + 10 });
  }
  await sharp({ create: { width: W * COLS, height: H * filas, channels: 3, background: '#222' } })
    .composite(capas)
    .jpeg({ quality: 78 })
    .toFile(fileURLToPath(new URL(`${slug}.jpg`, CANDIDATAS)));
}

function indiceHTML() {
  const archivos = readdirSync(CANDIDATAS).filter((f) => f.endsWith('.json'));
  const bloques = archivos.map((f) => {
    const slug = f.replace('.json', '');
    const cands = leerJSON(new URL(f, CANDIDATAS));
    const items = cands
      .map((c, i) => `<figure><a href="${c.fuente}" target="_blank" rel="noopener"><img src="${c.miniatura}" loading="lazy" alt=""></a><figcaption><b>${i + 1}</b> · ${c.autor} · ${c.licencia}<br><code>npm run fotos:elegir -- ${slug} ${i + 1}</code></figcaption></figure>`)
      .join('');
    return `<h2>${slug}</h2><div class="g">${items || '<p>Sin candidatas.</p>'}</div>`;
  });
  writeFileSync(
    new URL('index.html', CANDIDATAS),
    `<!doctype html><meta charset="utf-8"><title>Fotos candidatas</title><style>body{font:14px system-ui;background:#111;color:#eee;margin:24px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px}figure{margin:0}code{color:#FCD116;font-size:12px}a{color:#9cf}</style><h1>Fotos candidatas</h1><p>Revisa que no tengan marca de agua ni logos superpuestos. Haz clic en una foto para ver su página y su licencia.</p>${bloques.join('')}`,
  );
}

/* ------------------------------------------------------------------ elegir */
async function elegir(slug, n, enfoque) {
  const archivoCands = new URL(`${slug}.json`, CANDIDATAS);
  if (!existsSync(archivoCands)) throw new Error(`No hay candidatas para "${slug}". Corre primero: npm run fotos:buscar -- ${slug}`);
  const c = leerJSON(archivoCands)[n - 1];
  if (!c) throw new Error(`La candidata ${n} no existe para "${slug}".`);
  const archivoEquipo = new URL(`${slug}.json`, DIR_EQUIPOS);
  const eq = leerJSON(archivoEquipo);

  console.log(`Descargando ${c.url}`);
  const buf = Buffer.from(await (await pedir(c.url)).arrayBuffer());
  mkdirSync(DIR_FOTOS, { recursive: true });
  const destino = fileURLToPath(new URL(`${slug}.jpg`, DIR_FOTOS));
  await sharp(buf).rotate().resize({ width: 2000, withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(destino);

  const creditos = leerJSON(CREDITOS);
  creditos[slug] = {
    autor: c.autor,
    licencia: c.licencia,
    fuente: c.fuente,
    alt: eq.tipo === 'seleccion' ? 'Partido de la Selección Colombia' : `${c.titulo}`.replace(/\.(jpe?g|png)$/i, '').slice(0, 120),
    ...(enfoque ? { enfoque } : {}),
  };
  escribirJSON(CREDITOS, creditos);
  eq.foto = slug;
  escribirJSON(archivoEquipo, eq);
  console.log(`Listo: src/assets/fotos/${slug}.jpg. Revisa el texto alternativo ("alt") en src/data/fotos.json.`);
}

/* -------------------------------------------------------------------- main */
const [orden, ...args] = process.argv.slice(2);
if (orden === 'buscar') await buscar(args);
else if (orden === 'elegir') await elegir(args[0], Number(args[1]), args[2]);
else console.log('Uso: node scripts/fotos.mjs buscar [equipos...] | elegir <equipo> <número> [enfoque CSS]');
