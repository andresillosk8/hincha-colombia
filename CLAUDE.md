# Hincha Colombia — Documento de referencia del proyecto

> ⚠️ **FASE ACTUAL: SOLO PLANEACIÓN Y DOCUMENTACIÓN.**
> No se escribe código, no se instalan dependencias, no se inicializa Firebase ni ningún framework,
> no se crea estructura de carpetas. Esto se mantiene **hasta que el dueño del proyecto diga
> explícitamente: "ya podemos empezar a construir"**.
>
> **Orden acordado de fases:** 1) Documentación → 2) Exploración de estilo visual en Artifacts
> (prototipos para elegir el look de la página) → 3) Construcción.

---

## 1. Resumen

| Campo | Valor |
|---|---|
| Nombre | **Hincha Colombia** |
| Dominio planeado | `hinchacolombia.co` — aún no comprado (ver 1.1) |
| Repositorio | https://github.com/andresillosk8/hincha-colombia (rama `main`) |
| Dueño | Persona natural (el creador del proyecto), no una empresa |
| Tipo | Sitio web de contenido (fichas de equipos + datos en vivo) |
| Idioma | Español (Colombia) |
| Estado | Documentación |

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
- Monetización / publicidad (ver sección 9).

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

### 5.2 Contenido DINÁMICO (vía agente de IA, 3 veces al día)
- Torneos que está jugando actualmente
- Posición actual en la tabla
- **Últimos 5 partidos** (resultados)
- Próximos partidos
- Noticias reales y **confirmadas** del equipo
- Rumores y movimientos de fichajes (ver pregunta abierta sobre rumores)

### 5.3 Torneos cubiertos
- **Siempre**: torneos colombianos de liga y copa (Liga BetPlay y Copa BetPlay; también Superliga cuando se juegue).
- **Internacionales, solo si un equipo colombiano participa** (Libertadores, Sudamericana, etc.):
  mostrar los partidos de ese equipo y la tabla de su grupo o su fase. No se cubre el torneo internacional
  completo, solo lo que tenga que ver con el equipo colombiano.

### 5.4 Ficha de la Selección Colombia
Misma estructura general, adaptada: historia, escudo/insignia de la federación, ídolos, títulos
(Copa América, participaciones en Mundiales), torneos actuales (Eliminatorias, Copa América, Mundial),
últimos 5 partidos, próximos partidos, noticias, convocatorias (en lugar de "fichajes").

---

## 6. Actualización de datos en vivo — Agente de IA (diseño, NO construir aún)

### Concepto
- Un **agente de IA** investiga con búsqueda web los datos actuales: tablas, resultados, calendario,
  noticias y fichajes.
- **Frecuencia: 3 veces al día.** Propuesta de horarios (hora Colombia, a confirmar):
  - **Mañana (~7:00): corrida completa**: noticias y fichajes de los 21 equipos, tablas y calendario.
  - **Tarde (~15:00) y noche (~23:30): corridas ligeras**: resultados del día, tablas y noticias de última
    hora. La de la noche captura los partidos nocturnos.
- Escribe los resultados en la base de datos que alimenta la web (probablemente **Firestore**).
- **Dónde corre** (en la nube o en el computador local): **decisión pendiente**, ver 6.3.

### Requisitos de diseño
1. **Solo noticias reales y confirmadas**: buscar únicamente en fuentes confiables (lista blanca de
   dominios: medios deportivos reconocidos y cuentas o webs oficiales de los clubes, Dimayor y la FCF).
   Cada noticia guarda su fuente y enlace. Si no hay una fuente confiable, no se publica.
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
- **Recomendación inicial**: empezar con **Claude Haiku 5.5** o **Sonnet 5.5**, medir la calidad de los
  datos durante 1–2 semanas y subir de modelo solo si hay errores. Poner un **tope mensual de gasto** en la
  consola del proveedor.
- Estas cifras son estimaciones antes de construir. Se recalcularán con el consumo real que registren
  los logs.

### 6.2 Costos de infraestructura (aproximados)
- **Firebase Hosting + Firestore**: con el tráfico inicial esperado debería caber en el plan gratuito.
  Si el sitio se reconstruye 3 veces al día (opción A de la sección 8), las lecturas a Firestore son mínimas.
- **Si el agente corre en la nube**: ver opciones en 6.3.

### 6.3 ¿Dónde corre el agente? (decisión pendiente)
| Opción | Ventajas | Desventajas | Costo |
|---|---|---|---|
| **Local** (Task Scheduler en el PC) | Control total, nada extra que configurar en la nube | El PC debe estar prendido a las 3 horas; si se apaga, no hay actualización | $0 extra |
| **GitHub Actions** (tareas programadas en el mismo repositorio) — **recomendada** | No depende del PC; el mismo flujo corre el agente, reconstruye el sitio y lo publica en Firebase; logs visibles en GitHub | Configuración inicial un poco mayor; los horarios programados pueden retrasarse unos minutos | Gratis dentro de los minutos incluidos para repos privados (≈ 2.000 min/mes; 90 corridas de ~10 min ≈ 900 min) — verificar el límite vigente |
| **Firebase Cloud Functions** programadas | Todo dentro de Firebase | Requiere el plan Blaze (pago por uso) y es más complejo de depurar | Bajo, pero variable |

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

### Cómo llegan los datos dinámicos a la página (decisión pendiente)
- **Opción A (recomendada): reconstruir y publicar después de cada corrida del agente.** El agente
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
- **Fuentes visibles** en noticias; los rumores, si se publican, siempre marcados como tales.
- **Independiente**: dejar claro que no es un sitio oficial de ningún club, de Dimayor ni de la FCF.

### Identidad visual
- **Aún no definida** (colores, logo y tipografía).
- Se definirá en la **fase de exploración en Artifacts**: prototipos visuales de la portada y de una ficha
  de equipo con distintos estilos, para que el dueño elija antes de construir.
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
- Contenido estático curado una vez, en textos **cortos y concisos**.
- Contenido dinámico por un **agente de IA con búsqueda web, 3 veces al día**, solo con **noticias
  confirmadas de fuentes confiables**.
- Últimos **5** partidos por equipo.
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

## 13. Preguntas abiertas

1. ¿Cómo llegan los datos a la página: reconstruir el sitio en cada corrida (A, recomendada) o leer los
   datos desde el navegador (B)? (Sección 8)
2. ¿El agente corre en GitHub Actions (recomendado), localmente o en Cloud Functions? (Sección 6.3)
3. ¿Qué proveedor y modelo de IA se usa, y cuál es el tope de gasto mensual? (Sección 6.1)
4. ¿Se mantiene la sección de **rumores de fichajes**, o solo se publican noticias confirmadas?
5. Lista blanca de fuentes confiables para las noticias.
6. ¿Quién escribe el contenido editorial (historia, ídolos, títulos): Claude investiga y el dueño revisa,
   o el dueño lo escribe?
7. ¿Cuántos próximos partidos se muestran? (propuesta: 3)
8. Confirmar los horarios de las 3 corridas.
