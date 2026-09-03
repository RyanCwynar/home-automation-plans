// Locale store + the page's prose. Data-level copy lives beside its numbers in
// data.js as { en, es } pairs; this file holds the store, the shell prose and
// the UI chrome.

const SUPPORTED = ['en', 'es'];
const KEY = 'apto-forever-lang';

/** Stored choice wins, then ?lang=, then the browser, then English. */
function detect() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (SUPPORTED.includes(q)) return q;
    const saved = localStorage.getItem(KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch { /* private mode, blocked storage — fall through */ }
  for (const tag of navigator.languages ?? [navigator.language ?? 'en']) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (SUPPORTED.includes(base)) return base;
  }
  return 'en';
}

export const locale = {
  current: detect(),
  _subs: new Set(),
  set(next) {
    if (!SUPPORTED.includes(next) || next === this.current) return;
    this.current = next;
    try { localStorage.setItem(KEY, next); } catch { /* not fatal */ }
    document.documentElement.lang = next;
    applyStatic();
    this._subs.forEach((fn) => fn());
  },
  subscribe(fn) { this._subs.add(fn); return () => this._subs.delete(fn); },
};

/** Pick a language out of a { en, es } pair; plain strings pass through. */
export const t = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? (v[locale.current] ?? v.en) : v);

export const ui = {
  langLabel: { en: 'Idioma', es: 'Language' },
  toEs: { en: 'Español', es: 'Español' },
  toEn: { en: 'English', es: 'English' },
  circuits: { en: 'Circuits', es: 'Circuitos' },
  fewer: { en: 'One fewer circuit', es: 'Un circuito menos' },
  more: { en: 'One more circuit', es: 'Un circuito más' },
  circuitsHint: {
    en: `counted ≈45 off the control sheets (43–47) — +LIGHTS' schedule is authoritative`,
    es: 'contados ≈45 en las láminas de control (43–47) — el cuadro de +LIGHTS es el que manda',
  },
  recommended: { en: 'Recommended', es: 'Recomendado' },
  colItem: { en: 'Item', es: 'Ítem' },
  colQty: { en: 'Qty', es: 'Cant.' },
  colUnit: { en: 'Unit', es: 'Unitario' },
  colSubtotal: { en: 'Subtotal', es: 'Subtotal' },
  colRef: { en: 'Ref', es: 'Ref' },
  colFixture: { en: 'Fixture', es: 'Luminaria' },
  colLoad: { en: 'Load', es: 'Carga' },
  productPage: { en: 'product page', es: 'ficha del producto' },
  totalRow: {
    en: 'Core scope, before shipping and import duty',
    es: 'Alcance base, antes de envío y nacionalización',
  },
  scheduleFoot: { en: 'Plus 279 installation points (line I1)', es: 'Más 279 puntos de instalación (línea I1)' },
  oneCircuit: { en: 'one circuit', es: 'un circuito' },
  nCircuits: { en: (n) => `≥ ${n} circuits`, es: (n) => `≥ ${n} circuitos` },
  perCircuit: { en: (w) => `${w} W / circuit`, es: (w) => `${w} W / circuito` },
  askLabel: { en: 'Asks of the electrician', es: 'Le pide al eléctrico' },
  wiringLabel: { en: 'Wiring', es: 'Cableado' },
  controlLabel: { en: 'Control', es: 'Mando' },
  riskLabel: { en: 'When things are down', es: 'Si algo falla' },
  againstLabel: { en: 'Against it', es: 'En contra' },
  ceilLine: {
    en: (w, n) => `${w} W per circuit · sala cove needs ≥ ${n}`,
    es: (w, n) => `${w} W por circuito · la sala necesita ≥ ${n}`,
  },
  loadsHead: {
    en: 'A Shelly Dimmer Gen4 carries 150 W of dimmable LED per circuit. Each bar is one fixture type, so the figure on the right is the minimum number of circuits that type has to be split across.',
    es: 'Un Shelly Dimmer Gen4 admite 150 W de LED atenuable por circuito. Cada barra es un tipo de luminaria, así que la cifra de la derecha es el mínimo de circuitos en que hay que dividir ese tipo.',
  },
  partsCaption: {
    en: 'USD, verified 3 September 2026. 110 V / 60 Hz, so US-market Shelly SKUs are the correct ones. The dimmer line and the total follow the circuit count set above.',
    es: 'USD, verificado el 3 de septiembre de 2026. 110 V / 60 Hz, así que las referencias Shelly del mercado estadounidense son las correctas. La línea del atenuador y el total siguen el número de circuitos fijado arriba.',
  },
  scheduleCaption: {
    en: 'Thirty types across two levels, from the +LIGHTS quote 14074-2026. Load is quantity × the wattage on the I01 / I03 legends. Quote total COP $65,862,161 including installation — the automation layer is roughly a quarter of the lighting spend.',
    es: 'Treinta tipos en dos niveles, de la cotización +LIGHTS 14074-2026. La carga es cantidad × la potencia de las convenciones I01 / I03. Total cotizado COP $65.862.161 con instalación — la capa de automatización es cerca de una cuarta parte de ese valor.',
  },
};

/** Prose in index.html, keyed by data-i18n. Values are trusted HTML we author. */
export const prose = {
  'meta.fuente': { en: 'Fuente', es: 'Fuente' },
  'meta.planos': { en: 'Planos', es: 'Planos' },
  'meta.diseno': { en: 'Diseño', es: 'Diseño' },
  'meta.revisado': { en: 'Reviewed', es: 'Revisado' },
  'head.eyebrow': { en: 'Home automation · parts list', es: 'Domótica · lista de partes' },
  'head.lede': {
    en: 'Gerry’s contractor sent three PDFs on 2&nbsp;September: the fixture quote, the five&#8209;sheet drawing set, and the visual proposal. This is what they contain, what the automation layer costs, and what has to be decided before the electricians touch a wall.',
    es: 'El contratista de Gerry envió tres PDF el 2&nbsp;de septiembre: la cotización de luminarias, el juego de cinco láminas y la propuesta visual. Esto es lo que contienen, cuánto cuesta la capa de automatización, y qué hay que decidir antes de que los eléctricos toquen un muro.',
  },
  'head.rev': {
    en: '<strong>Rev&nbsp;D</strong> &mdash; the page now reads in Spanish and English. Rev&nbsp;C added the comparison of the three ways to control the lighting; rev&nbsp;B moved the dimming from a centralised DIN panel to an in&#8209;wall module behind each plate.',
    es: '<strong>Rev&nbsp;D</strong> &mdash; la página ahora se lee en español y en inglés. La rev&nbsp;C añadió la comparación de las tres formas de controlar la iluminación; la rev&nbsp;B pasó la atenuación de un tablero DIN centralizado a un módulo empotrado detrás de cada placa.',
  },
  'sec.drawings': { en: 'What the drawings give us', es: 'Lo que dan los planos' },
  'drawings.note': {
    en: 'Counted off the two <em>control</em> sheets (I02 Nivel&nbsp;1, I04 Nivel&nbsp;2) by locating every <code>interruptor</code> symbol &mdash; one dot per gang, a red <span style="color:var(--conm)">C</span> for each three&#8209;way. Nivel&nbsp;1 carries 18 plates including eight three&#8209;gang; Nivel&nbsp;2 carries nine. +LIGHTS&rsquo; own circuit schedule is the authoritative number and is worth asking for.',
    es: 'Contados sobre las dos láminas de <em>control</em> (I02 Nivel&nbsp;1, I04 Nivel&nbsp;2), ubicando cada símbolo de <code>interruptor</code> &mdash; un punto por módulo de mando y una <span style="color:var(--conm)">C</span> roja por cada conmutable. El Nivel&nbsp;1 tiene 18 placas, ocho de ellas triples; el Nivel&nbsp;2 tiene nueve. El cuadro de circuitos de +LIGHTS es la cifra autorizada y vale la pena pedirlo.',
  },
  'tag.finding': { en: 'Finding', es: 'Hallazgo' },
  'sec.finding': {
    en: 'Every fixture is 110&nbsp;V line&#8209;voltage &mdash; including the coves',
    es: 'Todas las luminarias son de 110&nbsp;V a la red &mdash; incluidas las indirectas',
  },
  'finding.p1': {
    en: 'The indirect lighting is not 24&nbsp;V tape. It is mains&#8209;voltage LED strip &mdash; <code>REGLETA XS 3W</code>, <code>REGLETA XS 9W</code>, <code>BOARD LED SLIM 4W</code>, <code>CINTA LED 9.6W</code>, all 2200&nbsp;K &mdash; sitting in 26&times;26 and 20&times;20 aluminium profiles (details D01&ndash;D05 on sheet&nbsp;I05).',
    es: 'La iluminación indirecta no es cinta de 24&nbsp;V. Es regleta LED a tensión de red &mdash; <code>REGLETA XS 3W</code>, <code>REGLETA XS 9W</code>, <code>BOARD LED SLIM 4W</code>, <code>CINTA LED 9.6W</code>, todas de 2200&nbsp;K &mdash; alojada en perfiles de aluminio 26&times;26 y 20&times;20 (detalles D01&ndash;D05 de la lámina&nbsp;I05).',
  },
  'finding.p2': {
    en: 'So dimming has to happen by phase&#8209;cut at the circuit, which works only if those regletas are <strong>trailing&#8209;edge dimmable</strong>. Shelly dimmers are trailing&#8209;edge only. The quote doesn&rsquo;t say either way, and +LIGHTS has a 30&#8209;day production lead time. That single question decides the largest line in the parts list.',
    es: 'Por eso la atenuación tiene que ser por corte de fase en el circuito, y eso solo funciona si esas regletas admiten <strong>corte de fase descendente (<i>trailing edge</i>)</strong>. Los atenuadores Shelly son únicamente <i>trailing edge</i>. La cotización no lo dice, y +LIGHTS tiene 30&nbsp;días hábiles de producción. Esa sola pregunta decide la línea más grande de la lista de partes.',
  },
  'finding.h3': {
    en: 'Two runs sit far above the per&#8209;circuit ceiling',
    es: 'Dos tramos quedan muy por encima del límite por circuito',
  },
  'finding.note': {
    en: 'Each bar is one fixture <em>type</em>, already split over several circuits by the designer &mdash; how many, the sheets don&rsquo;t say. Either the design already splits them far enough, or those runs move to remote 0&ndash;10&nbsp;V drivers, which also happens to be the only route to tunable white.',
    es: 'Cada barra es un <em>tipo</em> de luminaria, que el diseñador ya reparte en varios circuitos &mdash; cuántos, las láminas no lo dicen. O el diseño ya los divide lo suficiente, o esos tramos pasan a driver remoto 0&ndash;10&nbsp;V, que además es el único camino hacia el blanco sintonizable.',
  },
  'tag.arch': { en: 'Architecture', es: 'Arquitectura' },
  'sec.arch': {
    en: 'Three ways to control 45 dimmable circuits',
    es: 'Tres formas de controlar 45 circuitos atenuables',
  },
  'arch.p1': {
    en: 'The first pass at this assumed centralised DIN&#8209;rail dimming, on the grounds that eight of the plates are three&#8209;gang and three modules would not fit in one box. That was wrong on the part choice &mdash; the <strong>Shelly Dimmer Gen4</strong> is 38.5&times;43.5&times;17&nbsp;mm, and three of them in a deep three&#8209;gang box is tight but ordinary.',
    es: 'El primer análisis asumió atenuación centralizada en riel DIN, con el argumento de que ocho placas son triples y tres módulos no caben en una caja. Eso estaba mal por la elección de la referencia &mdash; el <strong>Shelly Dimmer Gen4</strong> mide 38.5&times;43.5&times;17&nbsp;mm, y tres de ellos en una caja triple profunda es apretado pero normal.',
  },
  'arch.p2': {
    en: 'Centralising is still a real option, and the fully wireless version of it &mdash; every dimmer on a rail by the panel, battery controls on the walls &mdash; is roughly how Lutron HomeWorks and KNX installs are built. Worth saying that those use <em>wired</em> keypads on a bus; the battery&#8209;radio version is the retrofit shortcut.',
    es: 'Centralizar sigue siendo una opción real, y su versión totalmente inalámbrica &mdash; todos los atenuadores en un riel junto al tablero y mandos a batería en los muros &mdash; es más o menos como se arman las instalaciones Lutron HomeWorks y KNX. Vale aclarar que esas usan teclados <em>cableados</em> sobre bus; la versión de radio con pilas es el atajo de remodelación.',
  },
  'arch.note1': {
    en: 'The deciding factor is not the panel, it is the <strong>45 home runs</strong>. Centralising means every circuit&rsquo;s load wire reaches the panel, which is a lot of copper and conduit in a two&#8209;storey apartment, and it lands on the electrician&rsquo;s bill rather than the parts list. The centralised part is also the weaker one here: 100&nbsp;W per channel against 150&nbsp;W in&#8209;wall, which makes the cove problem worse, not better.',
    es: 'Lo que decide no es el tablero, son las <strong>45 acometidas en estrella</strong>. Centralizar significa que el conductor de cada circuito llega hasta el tablero, y eso es mucho cobre y mucha tubería en un apartamento de dos niveles &mdash; y cae en la cuenta del eléctrico, no en la lista de partes. Además la referencia centralizada es la más débil aquí: 100&nbsp;W por canal contra 150&nbsp;W del módulo empotrado, lo que empeora el problema de las indirectas en vez de resolverlo.',
  },
  'arch.note2': {
    en: '<strong>What to actually do:</strong> keep the in&#8209;wall module behind each plate as the wired baseline, then add BLU Wall Switches wherever you want a control with no wire going to it &mdash; a four&#8209;button by the bed that runs sala scenes, one on the terraza, one at the top of the stairs. They bind over BLE to the same Gen4 modules. Wireless switches anywhere, as an addition rather than as the only path, and you buy only the ones you want.',
    es: '<strong>Qué hacer en la práctica:</strong> dejar el módulo empotrado detrás de cada placa como la base cableada, y luego agregar mandos BLU donde se quiera un control sin cable &mdash; uno de cuatro botones junto a la cama para las escenas de la sala, otro en la terraza, otro al final de la escalera. Se enlazan por BLE con los mismos módulos Gen4. Interruptores inalámbricos donde se quiera, como añadido y no como único camino, y se compran solo los que hagan falta.',
  },
  'sec.bom': { en: 'Parts list', es: 'Lista de partes' },
  'tag.roughin': { en: 'Before rough&#8209;in', es: 'Antes del alambrado' },
  'sec.decisions': { en: 'Decisions with an expiry date', es: 'Decisiones con fecha de vencimiento' },
  'es.eyebrow': {
    en: 'For Santiago &mdash; forward to the electrical designer (Spanish)',
    es: 'Para Santiago &mdash; reenviar al diseñador eléctrico',
  },
  'sec.schedule': { en: 'Fixture schedule', es: 'Cuadro de luminarias' },
  'tag.gaps': { en: 'Gaps', es: 'Vacíos' },
  'sec.gaps': { en: 'Not in this package', es: 'Lo que no trae este paquete' },
  'gaps.p1': {
    en: 'There is <strong>no electrical plan</strong> &mdash; no panel schedule, no breaker list, no power outlets, no circuit numbering, no wire sizing. This is a lighting package only, which is exactly why the wiring questions above are still open rather than already decided against us.',
    es: '<strong>No hay plano eléctrico</strong> &mdash; no hay cuadro de cargas, ni listado de breakers, ni tomacorrientes, ni numeración de circuitos, ni calibres. Este es solo el paquete de iluminación, y por eso mismo las preguntas de cableado de arriba siguen abiertas en lugar de estar ya decididas en contra.',
  },
  'gaps.p2': {
    en: 'Also absent: anything on roller shades, curtains or the motorised projector screen; any networking or data layout. The jacuzzi appears on sheet&nbsp;I04 as an architectural object on the Nivel&nbsp;2 terraza, beside the pergola and a <em>cuarto de máquinas</em>, with no electrical detail. Those all stay on our side of the line: RF capture for the shades, a topside button&#8209;matrix tap for the jacuzzi, and the Cat6 plan for the network.',
    es: 'Tampoco hay nada sobre persianas, cortinas ni la pantalla motorizada de proyección; ni sobre red o cableado de datos. El jacuzzi aparece en la lámina&nbsp;I04 como objeto arquitectónico en la terraza del Nivel&nbsp;2, junto a la pérgola y un <em>cuarto de máquinas</em>, sin ningún detalle eléctrico. Todo eso queda de nuestro lado: captura RF para las persianas, intervención de la matriz de botones del panel del jacuzzi, y el plan de Cat6 para la red.',
  },
  'footer.sources': {
    en: 'Sources &mdash; ER 14074&#8209;2026 (+LIGHTS S.A.S., 27.08.2026) &middot; PI &amp; PR APTO FOREVER V1 (24.08.2026), sheets I01&ndash;I05 &middot; site walk&#8209;through 06.08.2026',
    es: 'Fuentes &mdash; ER 14074&#8209;2026 (+LIGHTS S.A.S., 27.08.2026) &middot; PI y PR APTO FOREVER V1 (24.08.2026), láminas I01&ndash;I05 &middot; visita de obra 06.08.2026',
  },
  'footer.prices': {
    en: 'Prices us.shelly.com and amazon.com, checked 03.09.2026 &middot; 110&nbsp;V / 60&nbsp;Hz &middot; built with Lit, no build step',
    es: 'Precios de us.shelly.com y amazon.com, consultados el 03.09.2026 &middot; 110&nbsp;V / 60&nbsp;Hz &middot; hecho con Lit, sin paso de compilación',
  },
};

/** Swap the prose nodes in the light DOM. Values are our own authored HTML. */
export function applyStatic() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const entry = prose[el.dataset.i18n];
    if (entry) el.innerHTML = entry[locale.current] ?? entry.en;
  }
}

document.documentElement.lang = locale.current;
