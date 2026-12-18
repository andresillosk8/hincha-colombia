# Hincha Colombia — Documento de referencia del proyecto

> **FASE ACTUAL: CONSTRUCCIÓN** (desde el 10 dic 2026, cuando el dueño dijo "ya podemos empezar a construir").
> Orden de fases: 1) Documentación ✔ → 2) Exploración de estilo visual en Artifacts ✔ → 3) Construcción (en curso).
> Estado de la construcción y pendientes: sección 14.

---

## 1. Resumen

| Campo | Valor |
|---|---|
| Nombre | **Hincha Colombia** |
| Dominio planeado | `hinchacolombia.co` — aún no comprado (ver 1.1) |
| Repositorio | https://github.com/andresillosk8/hincha-colombia (rama `main`, **público**: nunca subir claves ni credenciales) |
| Dueño | Persona natural (el creador del proyecto), no una empresa |
| Tipo | Sitio web de contenido (fichas de equipos + datos en vivo) |
| Idioma | Español (Colombia) |
| Estado | Construcción (sitio con datos de muestra; agente aún no construido) |

### 1.1 Dominio — verificación (9 dic 2026)
- `hinchacolombia.co`, `hinchacolombia.com` y `hinchacolombia.com.co` **no tienen registros DNS**, lo cual
  indica que muy probablemente están libres.
- **No es una confirmación definitiva**: confirmar en un registrador (p. ej. GoDaddy, Namecheap, o un
  registrador .co) antes de comprar. Considerar comprar también `.com` para proteger la marca.

### Qué es
Una web dedicada **exclusivamente** a los equipos de fútbol colombiano. Una sola ficha por equipo
que centraliza **historia + datos en vivo**. Simple, rápida y fácil de usar para cualquier persona,
no solo para expertos en fútbol.

### Diferenciación
Win Sports, Futbolred, Goal.com, Colombia.com, RCN, Caracol y El Tiempo mezclan fútbol colombiano con
fútbol internacional, entretenimiento y otras secciones. Hincha Colombia es **solo fútbol colombiano**,
sin ruido.

### Hueco de mercado (validado)
No existe hoy un sitio web independiente que centralice, en una sola ficha por equipo, la historia y los
datos en vivo de cada club colombiano. Lo que existe está repartido en portales de noticias generales o
mezclado con fútbol internacional.

---

## 2. Contexto de validación ya hecho (no repetir esta investigación)

- **Demanda de búsqueda confirmada**: p. ej. "tabla de posiciones liga betplay" tiene un volumen de
  búsqueda reportado significativo.
- **Sin competidor directo independiente**: los existentes son secciones de medios generales
  (Win Sports, Futbolred, RCN, Caracol, El Tiempo, Colombia.com) o mezclan fútbol internacional (Goal.com).
- **Equipos prioritarios por audiencia**: **Atlético Nacional, Millonarios y América de Cali** son los
  tres clubes más populares del país. Sus fichas se trabajan primero y con mayor profundidad.

---

## 3. Alcance

### v1 (incluido)
- Los **20 equipos de la Liga BetPlay** (primera división).
- **Selección Colombia** masculina (selección absoluta).

### 3.1 Lista de equipos (investigación del 9 dic 2026 — NO oficial, confirmar con dimayor.com.co)
El lanzamiento será probablemente en 2027, así que la lista relevante es la de **Liga BetPlay 2027**:

- **Descienden al final de 2026**: Boyacá Chicó y Jaguares de Córdoba.
- **Ascienden para 2027**: Deportes Quindío (confirmado el 28 nov 2026) + **1 cupo por definir**.

Lista tentativa 2027 (19 + 1 pendiente):
Atlético Nacional · Millonarios · América de Cali · Independiente Santa Fe · Deportivo Cali ·
Independiente Medellín · Junior · Deportes Tolima · Atlético Bucaramanga · Once Caldas ·
Deportivo Pasto · Águilas Doradas · Fortaleza CEIF · Deportivo Pereira · Llaneros ·
Internacional de Bogotá · Cúcuta Deportivo · Alianza FC · Deportes Quindío · _(segundo ascendido, por definir)_

> Las fuentes consultadas tienen fechas inconsistentes. Antes de construir, verificar la lista final en
> la web oficial de Dimayor.

### Fuera de v1 (fases futuras)
- Categoría Primera B (Torneo BetPlay).
- Fútbol femenino (Liga Femenina y Selección femenina).
- Interacción con usuarios: elegir "mi equipo", notificaciones, comentarios. **Al dueño le gusta la idea**
  → queda en el backlog para una fase posterior.
- Monetización / publicidad (ver sección 10).

---

## 4. Páginas del sitio (v1)

- **Portada**: acceso rápido a los 20 equipos + Selección, resumen de la fecha.
- **Ficha de cada equipo** (21 fichas).
- **Tabla de posiciones general** de la Liga BetPlay (búsqueda con alto volumen).
- **Calendario / resultados de la fecha**.
- **Acerca de**: qué es el sitio, que es independiente y no oficial, y cómo se obtienen los datos.

---

## 5. Ficha de cada equipo

### 5.1 Contenido ESTÁTICO (editorial / curado)
Se investiga y escribe **una vez**, se actualiza poco. **No lo genera el agente diario.**

- Historia del club
- Escudo actual (y versiones históricas si aplica)
- Ídolos / leyendas del equipo
- Títulos y ligas ganadas a lo largo de su historia

**Estilo de los textos**: **cortos y concisos**, con la información necesaria para entender el tema.
Por ejemplo, cada ídolo tiene un párrafo breve: quién es, en qué época jugó, por qué es importante para el
club y sus logros principales. Nada enciclopédico.

**Quién lo produce**: Claude investiga y redacta cada texto **citando sus fuentes**. El dueño revisa y
verifica que los datos sean reales antes de publicar. Nada editorial se publica sin esa revisión.

### 5.2 Contenido DINÁMICO (vía agente de IA, 3 veces al día)
- Torneos que está jugando actualmente
- Posición actual en la tabla
- **Últimos 5 partidos** (resultados)
- **Próximos 3 partidos**
- Noticias reales y **confirmadas** del equipo, incluidos los fichajes y las salidas **ya confirmados**
- **No se publican rumores.** Un fichaje solo aparece cuando un club o un medio confiable lo confirma.

### 5.3 Torneos cubiertos
- **Siempre**: torneos colombianos de liga y copa (Liga BetPlay y Copa BetPlay; también Superliga cuando se juegue).
- **Internacionales, solo si un equipo colombiano participa** (Libertadores, Sudamericana, etc.):
  mostrar los partidos de ese equipo y la tabla de su grupo o su fase. No se cubre el torneo internacional
  completo, solo lo que tenga que ver con el equipo colombiano.

### 5.4 Ficha de la Selección Colombia
Misma estructura general, adaptada: historia, escudo/insignia de la federación, ídolos, títulos
(Copa América, participaciones en Mundiales), torneos actuales (Eliminatorias, Copa América, Mundial),
últimos 5 partidos, próximos 3 partidos, noticias, convocatorias (en lugar de "fichajes").

---

## 6. Actualización de datos en vivo — Agente de IA (diseño, NO construir aún)

### Concepto
- Un **agente de IA** investiga con búsqueda web los datos actuales: tablas, resultados, calendario,
  noticias y fichajes.
- **Frecuencia: 3 veces al día.** Horarios **confirmados** (hora Colombia):
  - **Mañana (~7:00): corrida completa**: noticias y fichajes de los 21 equipos, tablas y calendario.
  - **Tarde (~15:00) y noche (~23:30): corridas ligeras**: resultados del día, tablas y noticias de última
    hora. La de la noche captura los partidos nocturnos.
- Escribe los resultados en la base de datos que alimenta la web (probablemente **Firestore**).
- Después de cada corrida se reconstruye y publica el sitio (opción A, sección 8).
- **Dónde corre**: **GitHub Actions (confirmado)**, pero solo cuando el agente esté listo. Primero se
  construye y se prueba en local, sin gasto (ver 6.5).

### Requisitos de diseño
1. **Solo noticias reales y confirmadas, sin rumores**: buscar únicamente en la lista blanca de fuentes
   (sección 6.4). Cada noticia guarda su fuente y enlace. Si no hay una fuente confiable que la confirme,
   no se publica. Si una noticia es especulativa ("estaría cerca de", "suena para"), se descarta.
2. **Eficiente en tokens**: agrupar llamadas (una consulta para la tabla completa en vez de una por equipo,
   resultados de toda la fecha en bloque, noticias de varios equipos por llamada). La corrida completa es
   una sola vez al día.
3. **Logs de cada corrida**: éxito/error, hora de inicio y fin, qué se actualizó, tokens y búsquedas
   consumidas (para controlar el costo), errores detallados.
4. **Alcance limitado**: el agente **no** toca historia, ídolos, escudos ni títulos.

### Validaciones y salvaguardas (propuestas)
- **Salida estructurada**: respuestas en JSON con un esquema definido y validado antes de escribir.
  Si la validación falla, se conservan los datos buenos anteriores.
- **Chequeos de coherencia**: puntos = 3×G + E, 20 equipos en la tabla, fechas futuras en "próximos
  partidos", marcadores consistentes entre corridas.
- **Noticias**: titular, resumen breve propio, fuente y enlace. **Nunca copiar artículos completos.**
- **Marca de tiempo visible**: "Actualizado: <fecha/hora>" en cada bloque dinámico.
- **Si una corrida falla**: la web sigue mostrando los últimos datos válidos con su fecha.
- **Credenciales**: API keys fuera del repositorio (archivos locales ignorados por Git o "secrets" del
  servicio en la nube).

### 6.1 Estimación de costos de la API de IA (9 dic 2026 — aproximada, verificar precios antes de decidir)

**Supuestos de uso mensual** (30 corridas completas + 60 ligeras):
- Corrida completa: ~35 búsquedas, ~600 mil tokens de entrada (incluye el texto de las páginas que lee
  el modelo), ~40 mil tokens de salida.
- Corrida ligera: ~10 búsquedas, ~150 mil tokens de entrada, ~10 mil de salida.
- **Total mes ≈ 1.650 búsquedas, ≈ 27 millones de tokens de entrada y ≈ 1,8 millones de salida.**

| Proveedor / modelo | Precio tokens (entrada / salida por millón) | Precio búsqueda | Costo mensual estimado (USD) |
|---|---|---|---|
| **Claude Haiku 5.5** (Anthropic) | $0,10 / $0,50 | $10 por 1.000 | **≈ $20** |
| **Claude Sonnet 5.5** (Anthropic) | $2 / $10 | $10 por 1.000 | **≈ $90** |
| **Claude Opus 5.5** (Anthropic) | $4 / $20 | $10 por 1.000 | **≈ $160** |
| **OpenAI** (herramienta `web_search`) | Depende del modelo elegido | $10 por 1.000 (+ tokens del contenido leído) | Similar a Claude en el nivel equivalente; las búsquedas suman ≈ $17 |
| **Google Gemini 3.x** (grounding con Google Search) | Depende del modelo elegido | 5.000 búsquedas gratis al mes, luego $14 por 1.000 | Búsquedas ≈ $0 (cabe en lo gratis); el total depende del modelo |
| **Perplexity Sonar** | $1 / $1 (Sonar base) | $5–12 por 1.000 solicitudes | **≈ $15–25**. Fuentes externas dicen que su API actual se retira en favor de una nueva; verificar |

**Lectura de la tabla**:
- El grueso del costo son los **tokens de entrada** (el texto de las páginas que lee el modelo), no las
  búsquedas. Por eso agrupar llamadas y limitar las fuentes ahorra más que cualquier otra cosa.
- **Ahorros posibles**: caché de prompts (las instrucciones fijas se cobran mucho más barato al repetirse)
  y combinar modelos (uno barato para extraer datos y uno más capaz solo para redactar los resúmenes).
- **Recomendación (el dueño delegó la elección)**: usar **Claude (Anthropic)**. Su búsqueda web permite
  **restringir los resultados a una lista de dominios permitidos**, que es justo lo que pide el requisito
  de "solo noticias confirmadas de fuentes confiables".
  - Arrancar con **Claude Sonnet 5.5** (≈ $90/mes estimado) por precisión.
  - Durante la construcción, comparar con **Claude Haiku 5.5** (≈ $20/mes) usando datos reales. Si Haiku no
    comete errores en tablas, resultados y noticias, quedarse con Haiku, o usar Haiku para las corridas
    ligeras y Sonnet para la completa (≈ $65/mes estimado).
  - Configurar un **tope mensual de gasto** en la consola de Anthropic (propuesta: $100 USD; pendiente de
    confirmar).
- Estas cifras son estimaciones antes de construir. Se recalcularán con el consumo real que registren
  los logs.

### 6.2 Costos de infraestructura (aproximados)
- **Firebase Hosting + Firestore**: con el tráfico inicial esperado debería caber en el plan gratuito.
  Si el sitio se reconstruye 3 veces al día (opción A de la sección 8), las lecturas a Firestore son mínimas.
- **Si el agente corre en la nube**: ver opciones en 6.3.

### 6.3 ¿Dónde corre el agente? (decidido: GitHub Actions, después de la fase local)
| Opción | Ventajas | Desventajas | Costo |
|---|---|---|---|
| **Local** (Task Scheduler en el PC) | Control total, nada extra que configurar en la nube | El PC debe estar prendido a las 3 horas; si se apaga, no hay actualización | $0 extra |
| **GitHub Actions** (tareas programadas en el mismo repositorio) — **recomendada** | No depende del PC; el mismo flujo corre el agente, reconstruye el sitio y lo publica en Firebase; logs visibles en GitHub | Configuración inicial un poco mayor; los horarios programados pueden retrasarse unos minutos | **$0** (ver nota) |
| **Firebase Cloud Functions** programadas | Todo dentro de Firebase | Requiere el plan Blaze (pago por uso) y es más complejo de depurar | Bajo, pero variable |

**Costo de GitHub Actions (verificado el 10 dic 2026):**
- El repositorio es **público**, y en repos públicos los runners estándar de GitHub son **gratis y sin
  límite de minutos**.
- Si algún día el repo pasa a privado, el plan gratuito incluye una cuota mensual. Antes eran 2.000 minutos;
  fuentes no oficiales dicen que ahora es un crédito de ≈ $12/mes. Las ~900 min/mes estimadas caben en esa
  cuota.
- GitHub **no cobra nada sin que el dueño active un método de pago**: si se acaba la cuota, las tareas
  se detienen; no se generan cargos.
- Las claves (Anthropic, Firebase) se guardan como **"Secrets" de GitHub**, que son privados aunque el repo
  sea público.

### 6.4 Lista blanca de fuentes para noticias (aprobada el 10 dic 2026)
El dueño aprobó esta lista tal como está: **únicamente noticias reales, nada de chismes**. Se guardará como
configuración del agente. Agregar o quitar una fuente requiere la aprobación del dueño.

- **Oficiales**: dimayor.com.co · fcf.com.co · conmebol.com · webs y redes oficiales de los 20 clubes
  (se recopilan durante la construcción y el dueño las verifica).
- **Medios deportivos nacionales**: winsports.co · futbolred.com · golcaracol (noticiascaracol.com) ·
  deportesrcn.com · eltiempo.com · elespectador.com · semana.com · as.com (edición Colombia) ·
  espn.com.co / espndeportes.espn.com.
- **Medios regionales** (útiles para clubes de su región): elcolombiano.com (Antioquia) · elpais.com.co
  (Valle) · elheraldo.co (Caribe) · vanguardia.com (Santander) · laopinion.com (Norte de Santander).
- **Excluidos**: portales de chismes o de títulos exagerados para atraer clics, agregadores sin redacción
  propia y cuentas no oficiales de redes sociales.

### 6.5 Fase local sin gasto (decidido 10 dic 2026)
- **Todavía no se gasta dinero.** No se elige modelo de pago ni tope mensual por ahora.
- El agente se construye y se **prueba en el PC del dueño** hasta que sus resultados sean confiables.
- Ojo: el agente no se "entrena" como un modelo; se **ajustan sus instrucciones, la lista de fuentes y las
  validaciones** comparando su salida con los datos reales.
- Cualquier llamada a una API de IA cuesta algo, aunque sea poco. Para no gastar durante el desarrollo:
  - Guardar páginas reales de ejemplo (tablas, resultados, noticias) y probar el agente contra esas copias
    locales, sin búsquedas en internet.
  - Hacer pocas pruebas reales y con el modelo más barato cuando haga falta.
  - El costo de las pruebas se mide en los logs antes de decidir el modelo y el tope (6.1).

---

## 7. Hosting e infraestructura (planeado)

- **Firebase Hosting** para servir la web.
- **Firestore** (probable) como base de datos de los datos dinámicos.
- **GitHub** como repositorio y, posiblemente, para ejecutar el agente (ver 6.3).
- El stack del frontend **debe ser compatible con Firebase Hosting**.

---

## 8. Stack técnico — Recomendación propuesta (no instalar todavía)

Criterios: profesional, mantenible, buen SEO (el tráfico vendrá de Google), rápido en celulares, y no
excesivamente complejo para alguien sin mucha experiencia técnica. El dueño ya tiene las herramientas
base instaladas (Git, Node.js, etc.).

| Capa | Propuesta | Por qué |
|---|---|---|
| Framework web | **Astro** + **TypeScript** | Genera páginas HTML estáticas (ideal para SEO y velocidad), simple de aprender, compatible directo con Firebase Hosting. |
| Estilos | **Tailwind CSS** | Rápido de mantener, diseño consistente. |
| Contenido editorial | **Archivos Markdown/JSON en el repositorio** (Astro Content Collections) | La historia, ídolos y títulos se editan como texto, con historial en Git. |
| Datos dinámicos | **Firestore** | Lo escribe el agente; lo lee la web. |
| Hosting | **Firebase Hosting** | Restricción del proyecto. |
| Agente | **Node.js + TypeScript** con el SDK oficial del proveedor de IA elegido | Mismo lenguaje que la web. |
| Control de versiones | **Git + GitHub** | Ya configurado. |

### Cómo llegan los datos dinámicos a la página — **DECIDIDO: Opción A**
- **Opción A (elegida): reconstruir y publicar después de cada corrida del agente.** El agente
  actualiza los datos, se regenera el sitio y se publica. Páginas 100% estáticas: máximo SEO, carga
  instantánea, costo mínimo.
- **Opción B: leer Firestore desde el navegador.** La página carga y luego pide los datos. Más simple de
  operar, pero Google indexa peor ese contenido.
- **Opción C: renderizado en servidor** (Firebase App Hosting / Cloud Functions). Más complejo y con
  costos variables. No recomendado para v1.

---

## 9. Principios de producto y tono

- **Solo fútbol colombiano.** Nada de fútbol internacional (salvo partidos de equipos colombianos),
  farándula u otras secciones.
- **Imparcial**: **cero favoritismo** por ningún equipo. Mismo trato, extensión y tono para todos (los
  equipos prioritarios se trabajan primero, pero no se favorecen en el contenido).
- **Informativo pero no aburrido**: lenguaje claro, cercano y ágil; datos precisos sin tono de
  enciclopedia.
- **Simple y para todos**: sin jerga innecesaria.
- **Rápido**, pensado primero para celular.
- **Fuentes visibles** en noticias. **Sin rumores**: solo información confirmada.
- **Independiente**: dejar claro que no es un sitio oficial de ningún club, de Dimayor ni de la FCF.

### Identidad visual
- **Aún no definida** (colores, logo y tipografía).
- Se definirá en la **fase de exploración en Artifacts**: prototipos visuales de la portada y de una ficha
  de equipo con distintos estilos, para que el dueño elija antes de construir.
- **Lienzo de exploración (en curso desde el 10 dic 2026)**: https://claude.ai/artifact/DyCCfJTXVxF9VL7nNgCdyM
  — tres direcciones para la ficha de equipo: **A · Noche de estadio** (oscuro, titulares condensados),
  **B · Almanaque** (claro, serif editorial) y **C · Tricolor moderno** (tarjetas limpias, franja tricolor).
- Primera elección: A · Noche de estadio (10 dic 2026). **Reemplazada el mismo día por el estilo revista**
  (ver abajo). Lo que sigue de A: los colores por club y la estructura de la ficha.
- **Estilo elegido: revista** (10 dic 2026), inspirado en las cualidades de portales deportivos grandes
  (sin copiar marca ni diseño):
  - **Fotos grandes** con cortes en diagonal, **franjas de color** que separan las secciones, tarjetas con
    sombra suave, títulos gruesos y cortos, **poca información por sección** para no saturar.
  - Tipografía: **Montserrat** (decidido), una sola familia en varios grosores (400 a 800). Sin mayúsculas sostenidas en títulos.
  - Franja amarilla, azul y roja arriba de cada página y al cierre del bloque de la Selección.
  - **Dos modos con botón (decidido):** el sitio abre en **modo oscuro** y un botón en el encabezado
    ("Modo claro" / "Modo oscuro") permite cambiar. Al construir: recordar la elección del visitante en su
    navegador y aplicarla antes de pintar la página, para que no parpadee.
  - En la ficha, la franja principal (encabezado) y la de "Historia" usan el color del club.
  - **Depende de fotografías** de jugadores, estadios y escudos: hay que definir de dónde salen con licencia
    (ver sección 11) antes de construir.
- **Lienzo limpio (10 dic 2026)**: quedan solo las páginas del estilo final, cada una en escritorio y celular:
  portada, ficha de equipo, tabla de posiciones y calendario/resultados. Las versiones descartadas se borraron.
- **Tabla de posiciones**: tabla completa de los 20 equipos con escudo, PJ, G, E, P, GF, GC, DG, puntos y
  últimos 5 resultados; franja amarilla en la zona de clasificación; en celular la tabla se desliza de lado.
  Debajo, "¿Cómo se define el campeón?" explicado en simple (confirmar formato con Dimayor).
- **Calendario y resultados**: botones para cambiar de fecha, partidos agrupados por día (hora o marcador,
  escudos, estadio) y una sección aparte con los partidos internacionales de equipos colombianos.
- **Acerca de**: qué es el sitio, que es independiente, cómo se actualizan los datos (las 3 revisiones del
  día), reglas (sin rumores, siempre con fuente, palabras propias, imparcial), fuentes consultadas, y enlaces
  a contacto para reportar errores, créditos de imágenes y términos y privacidad. Correo de contacto: el
  personal del dueño por ahora (decidido 10 dic 2026); a futuro, uno exclusivo del sitio para evitar spam.
- **Imágenes del prototipo**: escudos de los 19 clubes conocidos y de la FCF, y fotos libres de estadios y
  partidos, tomados de Wikipedia / Wikimedia Commons. Autores y licencias en `CREDITOS-IMAGENES.md`.
- **Colores por club (decidido)**: **todas las fichas tienen la misma estructura**, y cada una toma los
  colores de su club. Reglas:
  - El **encabezado** de la ficha usa el color principal del club de fondo, con texto blanco, y una franja
    inferior con el color secundario.
  - El **resto de la página** mantiene la base oscura común (#0E1116), para que el sitio siga siendo uno
    solo y neutral.
  - Cada club tiene un **color de acento claro** para resaltar en el fondo oscuro: su fila en la tabla, las
    fechas de los partidos y el logo. Es una versión más clara de su color, para que se lea bien.
  - Todo color debe cumplir contraste mínimo 4.5:1 (texto blanco sobre el color del club, acento sobre el
    fondo oscuro).
  - Las portadas, la tabla general y las páginas comunes usan la paleta neutra, sin color de ningún club.
  - Los colores de los clubes del prototipo son aproximados: **verificar los oficiales de los 20 clubes**
    antes de construir.
- **Portada (primera versión, 10 dic 2026)**, en el mismo lienzo, en versión escritorio y celular (390 px).
  Orden de arriba a abajo:
  1. Franja tricolor delgada + encabezado con menú (en celular el menú pasa a una segunda línea).
  2. **Noticia principal del día** en grande + 3 noticias destacadas al lado (debajo en celular).
  3. **Partidos de la fecha** de la Liga BetPlay en tarjetas que se deslizan de lado (finalizados y próximos).
  4. **Noticias confirmadas** del fútbol colombiano (con la etiqueta del equipo y la fuente) + **tabla
     resumida** (top 8, zona de clasificación resaltada).
  5. **"Elige tu equipo"**: los 20 clubes en orden alfabético (sin destacar a ninguno).
  6. **Selección Colombia**: bloque amarillo con su próximo partido.
  7. Pie: fecha de actualización y aviso de sitio independiente.
  - La portada usa la paleta neutra con **amarillo (#FCD116) como color de acento** del sitio; los colores de
    los clubes solo aparecen como pequeñas marcas en las noticias de cada equipo.
  - Diseño responsivo sin "saltos": las secciones se reacomodan solas según el ancho (escritorio, tableta,
    celular).
- Debe funcionar bien con los colores de los 20 clubes sin parecer de ninguno (identidad neutral, con
  acentos del color de cada club dentro de su ficha). Esta es una propuesta para validar en la exploración.

---

## 10. Monetización

**No se implementa en v1.** El objetivo a mediano plazo es **monetizar con publicidad cuando haya flujo de
visitantes**. No se documenta ni se planea la integración de anuncios todavía; solo se tendrá en cuenta
que el diseño pueda acomodar espacios publicitarios más adelante sin rehacerlo.

---

## 11. Riesgos y temas legales a revisar

- **Escudos**: son marcas registradas de los clubes. Revisar el uso permitido (uso informativo/
  nominativo) y evitar que el sitio parezca oficial de algún club.
- **Nombre "Liga BetPlay"** y marcas de DIMAYOR/FCF: usar solo de forma descriptiva.
- **Noticias**: resumir con palabras propias y enlazar la fuente; no reproducir contenido ajeno.
- **Fotos de jugadores/ídolos**: requieren licencia o fuentes con licencia libre.
- **Precisión de datos generados por IA**: ver salvaguardas en la sección 6.
- **Página de términos y privacidad**: necesaria antes de poner publicidad (los anuncios usan cookies).
  El sitio va a nombre de una persona natural.

---

## 12. Decisiones tomadas

- v1 = 20 equipos de Liga BetPlay + Selección Colombia masculina absoluta.
- Contenido estático curado una vez, en textos **cortos y concisos**; Claude investiga y redacta con
  fuentes, el dueño revisa y verifica.
- Contenido dinámico por un **agente de IA con búsqueda web, 3 veces al día** (7:00, 15:00 y 23:30, hora
  Colombia), solo con **noticias confirmadas de fuentes confiables. Sin rumores.**
- Datos a la página: **opción A**, reconstruir y publicar el sitio después de cada corrida.
- Últimos **5** partidos y próximos **3** por equipo.
- Torneos: liga y copas colombianas siempre; internacionales solo los partidos y la tabla o el grupo del
  equipo colombiano que participe.
- Tono **imparcial, informativo y no aburrido**.
- Páginas v1: portada, fichas, tabla general, calendario/resultados, acerca de.
- Sin interacción de usuarios en v1 (al dueño le interesa a futuro).
- Hosting en Firebase; base de datos probablemente Firestore.
- Repositorio: GitHub `andresillosk8/hincha-colombia`.
- **Antes de construir**: fase de exploración de estilo visual en Artifacts.
- Monetización con publicidad más adelante, cuando haya tráfico; no en v1.
- Prioridad de equipos: Atlético Nacional, Millonarios, América de Cali.
- El agente correrá en **GitHub Actions**, pero primero se construye y prueba **en local sin gastar dinero**.
- Estilo visual: revista, modo oscuro por defecto con botón a claro, Montserrat, franja tricolor.
- Lista blanca de fuentes **aprobada** (6.4): solo medios oficiales y serios, nada de chismes.
- **Entre torneos** (p. ej. diciembre y enero) la web no muestra tabla, solo un aviso con el próximo torneo y su fecha de inicio
  (11 dic 2026). El agente lo activa con `entreTorneos` en `src/data/dinamico.json` (ver `src/lib/esquemas.ts`).

## 13. Preguntas abiertas

Ninguna bloquea la construcción.

1. Confirmar la lista final de los 20 equipos de 2027 cuando Dimayor publique el segundo ascendido. (3.1)
   No bloquea la construcción: se deja un cupo por definir.
2. Definir la fuente de las fotografías para el sitio real. El prototipo usa Wikimedia Commons (gratis,
   con crédito al autor), pero hay pocas fotos recientes y casi ninguna de ídolos ni de noticias del día.
   El dueño puede buscar escudos y fotos en la prensa oficial de los clubes. Cinco escudos solo están en
   Wikipedia como "uso legítimo" (ver `CREDITOS-IMAGENES.md`). (9 y 11)
3. Modelo de IA y tope de gasto: se deciden después de la fase local, con el consumo medido. (6.1, 6.5)

---

## 14. Construcción

### 14.1 Cómo se trabaja en local
```
npm install          # una vez
npm run dev          # sitio en http://localhost:4321 con recarga automática
npm run build        # revisa tipos, valida los datos y genera dist/
npm run preview      # sirve dist/ para verlo como quedará publicado
npm run muestra      # regenera los datos de muestra (fechas relativas a hoy)
npm run colores      # verifica el contraste 4.5:1 de los colores de los clubes
npm run fotos:buscar -- millonarios   # busca fotos libres (sin equipo = todos); hojas en fotos-candidatas/
npm run fotos:elegir -- millonarios 3 # usa la candidata 3 en la ficha y registra el crédito
npm run agente                        # agente sin costo: repite respuestas grabadas (ver 14.6)
npm run agente -- --fuente=local --modelo=haiku   # agente con páginas guardadas, sin búsquedas
npm run agente -- --fuente=web --tipo=ligera --modelo=haiku   # búsqueda real, con tu plan de Claude (sin créditos de API)
npm run agente:guardar -- tabla <url> # guarda una página de una fuente aprobada para las pruebas locales
```

### 14.2 Estructura
| Ruta | Qué es |
|---|---|
| `src/content/equipos/*.json` | Contenido **estático** de las 21 fichas (identidad, colores, historia, títulos, ídolos, fuentes). Lo editan Claude y el dueño; el agente no lo toca. |
| `src/content.config.ts` | Esquema de esas fichas. |
| `src/data/dinamico.json` | Datos **dinámicos** (tabla, partidos, noticias). Desde el 11 dic 2026 tiene **datos reales** del agente (Sonnet), ya sin el aviso de prueba. |
| `src/lib/esquemas.ts` | **Contrato** de los datos dinámicos: el agente debe producir exactamente este formato. |
| `src/lib/validar.ts` | Chequeos de coherencia (pts = 3×G + E, PJ = G+E+P, 20 equipos, goles a favor = en contra, estados de partido…). |
| `src/lib/datos.ts` | Carga y valida todo; consultas para las páginas. Si los datos fallan, la construcción se detiene y no se publica nada. |
| `src/lib/fotos.ts` + `src/data/fotos.json` | Fotos (en `src/assets/fotos/`) y su crédito obligatorio. |
| `scripts/fotos.mjs` | Buscador de fotos libres (ver 14.5). |
| `src/pages/` | Portada, `/[equipo]` (fichas: `/millonarios`, `/seleccion-colombia`…), `/tabla`, `/calendario`, `/equipos`, `/acerca`, 404. |
| `public/escudos/` | Escudos (de Wikimedia, ver `CREDITOS-IMAGENES.md`). |
| `firebase.json` + `.firebaserc` | Firebase Hosting (publica `dist/`). Proyecto **`hincha-colombia`** (creado el 11 dic 2026, plan gratuito Spark). |
| `agente/` | Agente de datos (ver 14.6). |

Decisiones de construcción:
- **Astro 7 + TypeScript + Tailwind 4**, sitio 100% estático. Montserrat servida desde el propio sitio (sin Google Fonts).
- Mientras `meta.muestra` sea `true`, cada página muestra el aviso "Versión de prueba" y lleva `noindex` para que Google no indexe datos falsos.
- Las secciones de historia, títulos e ídolos solo aparecen cuando la ficha tiene `editorial.revisado: true`. Mientras tanto se muestra "Estamos preparando la historia…".
- Noticias sin foto: el agente no puede conseguir fotos con licencia, así que las tarjetas son de texto, con fuente y enlace.

### 14.3 Pendientes de verificación (antes de publicar)
- [ ] **Colores de los 20 clubes**: todos están marcados `verificados: false`. Sin colores propios aún (usan la paleta neutra): Alianza FC, Fortaleza CEIF, Internacional de Bogotá y Llaneros.
- [ ] **Ciudad y estadio** de cada club (`identidadVerificada: false`). Falta el estadio de Fortaleza CEIF e Internacional de Bogotá. Año de fundación vacío en todos.
- [ ] **Formato del campeonato** en `/tabla` ("¿Cómo se define el campeón?"): texto genérico, confirmar con el reglamento de Dimayor.
- [x] Historia, títulos e ídolos de las 21 fichas (Claude redacta con fuentes, el dueño revisa). **El dueño revisó y aprobó las 20 el 11 dic 2026** (`revisado: true`). Once Caldas muestra 1961 como fundación; junto a los títulos solo van títulos ganados (sin "finales de Libertadores").
  - **Borradores listos (11 dic 2026) de las 20 fichas** (19 clubes + Selección; `por-definir` no tiene), con `revisado: false`.
    Fuente principal: Wikipedia en español, más sitios oficiales y prensa de la lista blanca. Los clubes pequeños (Fortaleza, Llaneros,
    Internacional, Alianza) no tienen ídolos: Wikipedia no los documenta. En `npm run dev` se ven
    con el aviso amarillo "Borrador sin revisar"; en `npm run build` no aparecen. Para publicar una ficha: el dueño revisa y se cambia a
    `revisado: true`.
  - Finales pendientes que cambian títulos: Copa BetPlay 2026, América vs Once Caldas (15 y 19 dic); Liga 2026-II, Santa Fe vs
    Bucaramanga (ida 13 dic, vuelta 16 dic; confirmado por el dueño). Sumar el título al ganador.
  - Datos de identidad que Wikipedia contradice o cambió: Águilas Doradas (¿Rionegro o Medellín, Alberto Grisales o Cincuentenario?);
    estadio de Fortaleza (Techo o Cota); Alianza FC se llama "Alianza Valledupar" desde 2025; Fortaleza CEIF sería solo "Fortaleza" desde 2026.
    Internacional de Bogotá: estadio de Techo confirmado (así que su foto sí es de su sede).
- [ ] Segundo ascendido de 2027 (`por-definir`).
- [ ] El correo de contacto personal queda escrito en `src/lib/sitio.ts`, que es público en GitHub (el dueño aprobó subirlo así el 11 dic 2026).
- [ ] Foto sin la sede propia: la de **Alianza FC** es de un partido suyo en Bucaramanga (no hay fotos libres de su estadio en Valledupar).

### 14.4 Próximos pasos
1. Revisión del sitio por el dueño (`npm run dev`).
2. Contenido editorial: empezar por Atlético Nacional, Millonarios y América de Cali.
3. Agente de datos en local (sección 6.5): **construido el 11 dic 2026** (ver 14.6). Falta: credenciales del dueño, guardar páginas reales y las primeras pruebas con Haiku.
4. Firebase: **proyecto creado y primera publicación de prueba hecha (11 dic 2026)** en un canal temporal (vence a los 7 días,
   Firebase le pone `noindex`). La dirección definitiva (`hincha-colombia.web.app`) se publica cuando el dueño lo decida (ver 14.3).
   Comandos: `npm run build` y luego `firebase hosting:channel:deploy prueba --expires 7d` (prueba) o `firebase deploy --only hosting` (definitiva).
5. GitHub Actions: agente → construcción → publicación, 3 veces al día.

### 14.5 Fotos (11 dic 2026)
- Al dueño no le gustaron los recuadros grises sin foto. Ahora **las 20 fichas con equipo definido tienen foto** (estadio o hinchada).
- Herramienta gratis, sin IA ni claves: `scripts/fotos.mjs` busca en **Wikimedia Commons** y **Openverse**. Acepta solo licencias que permiten
  uso comercial y modificación (CC0, dominio público, CC BY, CC BY-SA), así siguen sirviendo cuando haya publicidad. Descarta logos,
  escudos y fotos pequeñas o verticales. Arma una hoja de contactos numerada por equipo (`fotos-candidatas/`, no se sube a Git).
- **La elección final siempre se revisa a ojo**: la búsqueda trae fotos de otros estadios con el mismo nombre (p. ej. el Centenario de
  Montevideo en vez del de Armenia) y no detecta marcas de agua.
- Unsplash y Pexels no tienen casi fotos de clubes colombianos y piden registrarse; Flickr entra a través de Openverse.
- Créditos en `src/data/fotos.json` (se muestran sobre cada foto y en Acerca de) y en `CREDITOS-IMAGENES.md`.
- **Decisión (11 dic 2026)**: al dueño tampoco le gustaron las fotos de Commons/Openverse. **Él mismo buscará las fotos** y Claude las pone
  en las fichas (recorte, optimización y crédito). Las actuales se quedan hasta que lleguen las nuevas.
- Bug corregido: entre 900 y 960 px de ancho (p. ej. con zoom en el navegador) el encabezado de la ficha se partía. Ahora el cambio entre
  escritorio y celular es exacto en 900 px.


### 14.6 Agente de datos (11 dic 2026)
- **Node + TypeScript con el SDK oficial de Anthropic** (`@anthropic-ai/sdk`), en `agente/`. Corre con `node` directamente (Node 26 entiende TypeScript).
- Es un **flujo controlado por código**, no un agente libre: 3 tareas fijas (tabla, partidos, noticias), cada una es una llamada a la API
  que termina entregando un JSON con formato garantizado (herramienta con `strict: true`). Así es predecible, barato y fácil de revisar.
  No usa Managed Agents porque se decidió correrlo en GitHub Actions (sección 6.3) y probarlo en local sin internet.
- **Tres modos (`--fuente`)**:
  - `grabado` (por defecto): repite respuestas guardadas en `agente/grabaciones/<nombre>/`. **Costo cero.** Sirve para probar todo el flujo.
  - `local`: le pasa al modelo las páginas guardadas en `agente/paginas/<tarea>/` (con `npm run agente:guardar`). Sin búsquedas, solo tokens.
  - `web`: búsqueda y lectura web **restringidas a la lista blanca** (`agente/config.ts`, `allowed_domains`).
- **Corridas** (`--tipo`): `completa` (mañana: partidos de -7 a +21 días, noticias de los 20 en 3 lotes) y `ligera` (tarde/noche: ventana corta, un lote).
- **Salvaguardas**: cada sección se valida con `src/lib/esquemas.ts` + `src/lib/validar.ts`; si una falla se conservan sus datos anteriores.
  Noticias con enlace fuera de la lista blanca se descartan. Un marcador ya finalizado no se cambia entre corridas (queda como aviso para
  revisar). Partidos incoherentes se descartan uno a uno. Los datos de muestra nunca se mezclan con reales. Tope de gasto por corrida
  (US$1 por defecto, `AGENTE_TOPE_USD`).
- **Por defecto no toca la web**: escribe `agente/salida/dinamico.json` para revisar. Con `--escribir` reemplaza `src/data/dinamico.json`.
- **Logs** en `agente/logs/` (no se suben): inicio y fin, qué se actualizó o rechazó, tokens, búsquedas, costo estimado, avisos y errores.
- **Modelo** (`--modelo`): por defecto Sonnet 5.5 (recomendación de 6.1); para pruebas, `--modelo=haiku`. Sonnet y Opus llevan respaldo automático
  del servidor si el modelo declina una solicitud.
- **Motor (`--motor`, decidido 11 dic 2026)**: en local se usa **`suscripcion`** (por defecto): corre Claude Code sin pantalla (`claude -p`) con
  la sesión del **plan Pro del dueño**, así que no gasta créditos de API, pero sí consume de los límites de uso del plan (los mismos de esta
  conversación). Cada llamada apaga MCP, skills, ajustes y CLAUDE.md para gastar poco. El ejecutable se busca solo (el de la extensión de
  VS Code) o con `CLAUDE_BIN`. `WebFetch` solo puede abrir dominios de la lista blanca (con y sin `www.`); `WebSearch` no se puede
  restringir por permiso, pero las noticias con enlace fuera de la lista se descartan igual. En el log, el costo es "lo que costaría con la API".
  `--motor=api` queda para GitHub Actions.
- **Primera prueba real (11 dic 2026, Haiku, corrida ligera)**: el flujo funcionó de punta a punta (≈ 100 s). La tabla salió bien
  ("entre torneos": la 2026-II está en cuadrangulares). Partidos y noticias salieron vacíos: Haiku fue muy estricto (descartó notas sin hora
  confirmada y la ventana ligera de noticias es de 10 h) y no encontró la final de la Copa BetPlay.
- **Prueba con Sonnet (11 dic 2026, corrida completa)**: ≈ 150 s, 15 búsquedas, ≈ 625 mil tokens de entrada (equivalente en la API ≈ US$1,45;
  con el plan no se cobra). Mucho mejor que Haiku: encontró las dos finales (Liga: Santa Fe vs Bucaramanga, ida 13 dic y vuelta 16 dic;
  Copa: América vs Once Caldas, 15 y 19 dic) y 3 noticias confirmadas con fuente. Explicó sus dudas en las notas (la ida de la Copa:
  15 o 16 dic según el medio). Sin avisos ni rechazos. **Sonnet queda como modelo recomendado**; Haiku no sirve para partidos ni noticias.
  El dueño aprobó escribir ese resultado en el sitio. Las finales y la Copa (partidos sin número de fecha) se ven en "Finales y copas" del
  calendario y en "Próximos partidos" de la portada.
- **Últimos 5 partidos (11 dic 2026)**: la ventana de fechas no alcanza entre torneos (muchos equipos jugaron su último partido en noviembre).
  La corrida completa ahora pide además los **últimos 5 de cada equipo**, solo para los que aún tienen menos de 5, en lotes de 10, buscando
  páginas de resultados por fecha (una página trae los 10 partidos). Se aceptan rivales sin ficha (descendidos, Primera B) solo en partidos
  ya jugados, con su nombre. Dos corridas con Sonnet (≈ 8 min y ≈ US$3,5 equivalentes cada una) dejaron 11 de 20 equipos con 5 o más;
  los clubes pequeños tienen poca cobertura en la prensa permitida y el modelo descarta partidos sin día o marcador confirmados.
- **Choques entre corridas**: si el mismo partido llega con otro día o con local y visitante al revés, y los dos ya se jugaron, se quitan
  ambos con un aviso (5 casos en la prueba). Si uno no se ha jugado, es una reprogramación y gana el más reciente.
- Las etiquetas de "torneos que juega" en la ficha solo cuentan partidos de los últimos 30 días o próximos.
- **Credenciales**: nunca en el código ni en Git. Con `--motor=suscripcion` basta la sesión de Claude Code. Con `--motor=api`: `ant auth login` (CLI de Anthropic) o `ANTHROPIC_API_KEY` en `.env` (ignorado por Git).
  En GitHub Actions: un Secret.
- **Entre torneos** la tabla queda en `null` y la web muestra el aviso (`entreTorneos`). Hoy (dic 2026) la tabla real incluye a Chicó y Jaguares,
  que no tienen ficha: el agente debe responder "entre torneos" hasta que arranque la Liga 2027-I.
- **Corrida del 14 dic 2026** (completa, Sonnet): bug corregido, los partidos se aplican antes que la tabla (un "programado" viejo hacía rechazar la tabla).
  A mano se quitaron 3 noticias: un fichaje sin exámenes médicos, una de fútbol femenino y una de la Sub-19. Pendiente: precisar esas exclusiones en `agente/prompts.ts`.
- La foto grande de la portada es la del equipo de la noticia principal (la primera de `noticias`). Una noticia fijada a mano solo dura hasta la siguiente corrida.
- Una noticia puede llevar foto propia (`foto` en `dinamico.json`, opcional; la pone una persona, no el agente). `bucaramanga-final-ida-2026` es una pieza del club;
  el dueño confirmó el permiso el 14 dic 2026.
- Ilustraciones (`ilustracion: true` en `fotos.json`): el crédito dice "Ilustración", no "Foto". `america-once-caldas-final-copa-2026` la hizo el dueño con IA (15 dic 2026).
- El agente a veces cambia una hora real por la provisional de las 12:00 en partidos viejos: al combinar a mano se conserva la anterior.
- **SEO (15 dic 2026)**: dirección oficial provisional `https://hincha-colombia.web.app` (`site` en `astro.config.mjs` y `public/robots.txt`; cambiar ambos al comprar el dominio).
  Canónicas sin `.html`, `sitemap.xml` generado (`src/pages/sitemap.xml.ts`, sin `/por-definir`, que lleva `noindex`), `favicon.ico` y `apple-touch-icon.png`,
  páginas con caché de 5 min (`firebase.json`). Falta: registrar el sitio en Google Search Console y enviar el sitemap (lo hace el dueño).
- **Tabla del torneo anterior** (`tablaAnterior` en `dinamico.json`, esquema `TablaCerrada`): entre torneos, `/tabla` y la portada muestran la tabla final de la 2026-II
  (todos contra todos y cuadrangulares; ESPN y Gol Caracol coinciden). Admite equipos sin ficha con `nombre`. La carga una persona; el agente la conserva.
- **Botón "En vivo" (16 dic 2026, decidido por el dueño)**: un partido puede llevar `enVivo` (enlace al minuto a minuto de un medio de la lista blanca).
  Se ve en la portada, el calendario y las fichas mientras el partido no termine, y abre el medio en otra pestaña. El agente lo busca solo para partidos de
  hoy (gasta búsquedas solo en finales, clásicos y la Selección); también se puede poner a mano. Se conserva entre corridas. **Siguiente etapa**, cuando el
  sitio sea público (Liga 2027-I): minuto a minuto propio para 1 o 2 partidos grandes (alineaciones, goles, cambios, cada ~10 min), con el enlace de respaldo.
- **Posibles fichajes (17 dic 2026, pedidos por el dueño)**: categoría `posible` en `noticias`. Salen en un bloque aparte ("Posibles fichajes", portada y fichas) marcados "Sin confirmar",
  nunca entre las noticias ni como principal. Solo medios de la lista blanca, con el periodista o medio que lo informa. Los pone una persona; el agente sigue descartando rumores.
  Al actualizar: quitar los que se confirmen (pasan a `fichaje`) o se descarten.
- **Campeón 2026-II (16 dic 2026)**: Santa Fe, 1-3 en Bucaramanga (global 3-3) y 4-3 en penales; liga 11 sumada a su ficha. Falta la vuelta de la Copa BetPlay (19 dic) y sumar el título al ganador.
- **Torneos internacionales 2027 (18 dic 2026)**: los partidos de las fases previas llevan `fechaHasta` (Conmebol solo dio rangos: Libertadores fase 2, 16-18 y 23-25 feb;
  Sudamericana primera fase, 2-4 y 9-11 mar). La web muestra el rango y "por confirmar". Cuando Conmebol fije día y hora: poner la `fechaHora` real y quitar `fechaHasta`.
  Junior y Santa Fe (directo a grupos) y la Superliga 2027 van en `clasificaciones` de `dinamico.json` (se ven en la ficha y como etiqueta de torneo) hasta que tengan partidos.
- La foto `atletico-nacional-libertadores` tiene **permiso pendiente**: no subirla ni publicarla hasta confirmar autor y licencia.
- Pendiente: las webs oficiales de los clubes en la lista blanca (el dueño las verifica); el segundo ascendido necesita ficha para entrar en la tabla.
