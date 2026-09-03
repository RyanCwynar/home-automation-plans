// Apto Forever — the numbers the page derives from.
// Everything visible is computed from here; nothing is typed twice.
// Copy that needs translating is a { en, es } pair — run it through t() from i18n.js.
// Fixture descriptions stay in Spanish in both languages: they are quoted verbatim
// from the +LIGHTS drawings and the electricians will look for those exact words.

/** Counted off the +LIGHTS control sheets I02 (Nivel 1) and I04 (Nivel 2). */
export const survey = {
  plates: 27,
  gangs: 57,
  conmutableGangs: 24,
  circuits: 45,          // ≈ gangs − three-way duplicates; the live default
  circuitsRange: [43, 47],
  downlights: 82,
  coveMetres: 164,
  connectedWatts: 2890,
};

export const counts = [
  { n: '27', k: { en: 'switch plates', es: 'placas de interruptor' } },
  { n: '57', k: { en: 'gangs · 24 conmutable', es: 'mandos · 24 conmutables' } },
  { n: '≈45', k: { en: 'lighting circuits', es: 'circuitos de iluminación' } },
  { n: '82', k: { en: 'recessed downlights', es: 'balas de incrustar' } },
  { n: '164', unit: ' ml', k: { en: 'cove & indirect LED', es: 'LED indirecto y en cielo' } },
  { n: '2.9', unit: ' kW', k: { en: 'connected lighting', es: 'iluminación instalada' } },
];

export const legend = [
  ['cielo', 'salida en cielo'],
  ['muro', 'en muro'],
  ['piso', 'en piso'],
  ['mobil', 'en mobiliario'],
  ['conm', 'C = conmutable'],
];

/** Fixture-type totals, worst first. Watts = qty × the wattage on the I01/I03 legends. */
export const loads = [
  { name: { en: 'Sala, indirect at ceiling', es: 'Sala, indirecta en cielo' }, ref: 'L2', w: 609 },
  { name: { en: 'Vestier, shelving', es: 'Vestier, entrepaños' }, ref: 'L20', w: 504 },
  { name: { en: 'Mirrors, baths N1', es: 'Espejos, baños N1' }, ref: 'L8', w: 294 },
  { name: { en: 'MR16 downlights N1', es: 'Balas MR16 N1' }, ref: 'L1', w: 282 },
  { name: { en: 'Millwork N1', es: 'Mobiliario N1' }, ref: 'L15', w: 238 },
  { name: { en: 'Kitchen, direct', es: 'Cocina, directa' }, ref: 'L3', w: 158 },
  { name: { en: 'Headboards N1', es: 'Cabeceros N1' }, ref: 'L7', w: 140 },
];

/** Per-circuit dimming ceilings at 120 V, by part. */
export const ceilings = {
  inwall: 150,   // Shelly Dimmer Gen4 US
  din: 100,      // Shelly Pro Dimmer 2PM, per channel
};

/**
 * The three ways to control ~45 dimmable circuits. Cost functions take the live
 * circuit count so the comparison moves when the count does.
 */
export const architectures = [
  {
    key: 'inwall',
    recommended: true,
    ceiling: 150,
    part: 'Shelly Dimmer Gen4 US · $49.99',
    name: {
      en: 'In-wall module behind each plate',
      es: 'Módulo empotrado detrás de cada placa',
    },
    cost: (c) => ({
      value: c * 49.99,
      qty: { en: `${c} modules`, es: `${c} módulos` },
    }),
    ask: {
      en: 'Neutral in every switch box, and boxes deep enough to take a module behind the plate.',
      es: 'Neutro en todas las cajas de interruptor, y cajas con profundidad suficiente para alojar el módulo detrás de la placa.',
    },
    wiring: {
      en: 'Conventional. Nothing changes about how the electricians were going to wire it.',
      es: 'Convencional. No cambia nada de como los eléctricos ya iban a cablear.',
    },
    control: {
      en: 'Wired switch at every position, exactly as drawn. S1/S2 make the conmutable pairs free.',
      es: 'Interruptor cableado en cada punto, tal como está dibujado. Las entradas S1/S2 hacen que los conmutables no cuesten nada.',
    },
    risk: {
      en: 'A dead network still leaves every switch working the light it is wired to.',
      es: 'Aunque la red se caiga, cada interruptor sigue manejando la luz a la que está cableado.',
    },
    against: {
      en: 'Three modules in a three-gang box is tight, and service means opening plates around the house.',
      es: 'Tres módulos en una caja triple queda apretado, y el mantenimiento implica abrir placas por toda la casa.',
    },
  },
  {
    key: 'din-wired',
    ceiling: 100,
    part: 'Shelly Pro Dimmer 2PM · $104.99 / 2 ch',
    name: {
      en: 'DIN rail in the panel, wired switch legs',
      es: 'Riel DIN en el tablero, mandos cableados',
    },
    cost: (c) => ({
      value: Math.ceil(c / 2) * 104.99,
      qty: { en: `${Math.ceil(c / 2)} modules`, es: `${Math.ceil(c / 2)} módulos` },
    }),
    ask: {
      en: 'Every lighting circuit home-runs to the panel, plus ≥36 free DIN modules and an RJ45 drop.',
      es: 'Cada circuito de iluminación llega en estrella al tablero, más ≥36 módulos DIN libres y un punto RJ45.',
    },
    wiring: {
      en: 'Star topology. 45 home runs of copper and conduit — the real cost, and it lands on the electrician’s bill.',
      es: 'Topología en estrella. 45 acometidas de cobre y tubería — ese es el costo real, y cae en la cuenta del eléctrico.',
    },
    control: {
      en: 'Wired switch at every position; both legs of a conmutable pair land on the same module.',
      es: 'Interruptor cableado en cada punto; los dos puntos de un conmutable llegan al mismo módulo.',
    },
    risk: {
      en: 'Same as in-wall — the switch path is copper.',
      es: 'Igual que el empotrado — el camino del mando es cobre.',
    },
    against: {
      en: 'Fewer watts per circuit than the in-wall part, so the big cove runs need splitting further.',
      es: 'Menos vatios por circuito que el módulo empotrado, así que los tramos largos hay que dividirlos más.',
    },
  },
  {
    key: 'din-wireless',
    ceiling: 100,
    part: 'Pro Dimmer 2PM + Shelly BLU Wall Switch 4',
    name: {
      en: 'DIN rail in the panel, wireless wall controls',
      es: 'Riel DIN en el tablero, mandos inalámbricos',
    },
    cost: (c) => ({
      value: Math.ceil(c / 2) * 104.99,
      qty: {
        en: `${Math.ceil(c / 2)} modules + ${survey.plates} switches`,
        es: `${Math.ceil(c / 2)} módulos + ${survey.plates} mandos`,
      },
      plus: { en: 'switches tbc', es: 'mandos por confirmar' },
    }),
    ask: {
      en: 'Every circuit home-runs to the panel. No switch wiring at all — no conduit to switch positions.',
      es: 'Cada circuito llega en estrella al tablero. Sin cableado de interruptores — ni tubería hasta los puntos de mando.',
    },
    wiring: {
      en: 'Star topology, and the switch legs disappear entirely.',
      es: 'Topología en estrella, y el cableado de mando desaparece por completo.',
    },
    control: {
      en: 'Battery controls that stick anywhere, bound directly to a Shelly over BLE — no hub in the path. Switch positions stay changeable forever.',
      es: 'Mandos a batería que se pegan donde sea, enlazados directamente a un Shelly por BLE — sin hub en el camino. Los puntos de mando quedan reubicables para siempre.',
    },
    risk: {
      en: 'Radio and CR2032s in the critical path for lights. A guest with a flat battery and a down network has no way to turn a lamp on.',
      es: 'Radio y pilas CR2032 en la ruta crítica de la luz. Un invitado con la pila agotada y la red caída no tiene cómo encender una lámpara.',
    },
    against: {
      en: 'Most expensive in parts, most expensive in wiring, and the lowest watts per circuit.',
      es: 'La más cara en partes, la más cara en cableado, y la de menos vatios por circuito.',
    },
  },
];

/**
 * BOM. `qty`/`unit` numeric ⇒ the subtotal and the grand total are computed.
 * `qtyFrom: 'circuits'` tracks the live circuit count.
 */
export const parts = [
  {
    name: 'Shelly Dimmer Gen4 US', lead: true, qtyFrom: 'circuits', unit: 49.99, count: true,
    href: 'https://us.shelly.com/products/shelly-dimmer-gen4',
    spec: {
      en: 'In-wall module, 38.5×43.5×17 mm, UL certified. Trailing-edge, dimmable LED to 150 W, neutral optional, Wi-Fi + Zigbee + Matter + BT, two switch inputs (S1/S2). One per circuit, behind the plate',
      es: 'Módulo empotrado, 38.5×43.5×17 mm, certificado UL. Corte de fase descendente, LED atenuable hasta 150 W, neutro opcional, Wi-Fi + Zigbee + Matter + BT, dos entradas de mando (S1/S2). Uno por circuito, detrás de la placa',
    },
  },
  {
    name: 'Shelly Bypass for Dimmer',
    tag: { en: 'contingency', es: 'contingencia' },
    qtyText: '~10', unitText: { en: 'tbc', es: 'p.c.' }, subtotalText: { en: 'tbc', es: 'p.c.' },
    spec: {
      en: 'Only needed on a circuit wired without neutral whose load is under 20 W — and a lot of these circuits are that small. Avoided entirely if the electrician runs neutral to every box',
      es: 'Solo hace falta en circuitos sin neutro cuya carga sea menor a 20 W — y muchos de estos circuitos lo son. Se evita por completo si el eléctrico lleva neutro a todas las cajas',
    },
  },
  {
    name: 'Shelly Pro Dimmer 2PM',
    tag: { en: 'alternative', es: 'alternativa' },
    qtyText: '—', unit: 104.99, subtotalText: '—',
    href: 'https://us.shelly.com/products/shelly-pro-dimmer-2pm',
    spec: {
      en: 'DIN rail, 2 channels, but only 100 W/ch at 120 V. Worth it only for circuits that do get home-run to the panel — see the comparison above',
      es: 'Riel DIN, 2 canales, pero solo 100 W por canal a 120 V. Vale la pena únicamente para circuitos que sí lleguen en estrella al tablero — ver la comparación de arriba',
    },
  },
  {
    name: 'Shelly BLU Wall Switch 4',
    tag: { en: 'optional', es: 'opcional' },
    qtyText: { en: 'as wanted', es: 'los que se quieran' },
    unitText: { en: 'tbc', es: 'p.c.' }, subtotalText: { en: 'tbc', es: 'p.c.' },
    spec: {
      en: 'Battery (CR2032, ~2 yr), four buttons × multi-click = 16 triggers, binds straight to a Shelly over BLE with no hub. Not the baseline — an addition wherever you want a control with no wire going to it',
      es: 'A batería (CR2032, ~2 años), cuatro botones × multipulsación = 16 acciones, se enlaza directo a un Shelly por BLE sin hub. No es la base — es un añadido donde se quiera un mando sin cable',
    },
  },
  {
    name: 'Shelly Pro 2PM — relay', qty: 1, unit: 119.99, count: true,
    href: 'https://www.amazon.com/dp/B0B4HHMP6B',
    spec: {
      en: '25 A, 2-channel. Jacuzzi mains hard-off, water heater, pumps',
      es: '25 A, 2 canales. Corte total del jacuzzi, calentador de agua, bombas',
    },
  },
  {
    name: 'Shelly 1PM Gen4 — general purpose', qty: 2, unit: 55.99, count: true,
    qtyText: { en: '2 × 2-pack', es: '2 × pack de 2' },
    href: 'https://www.amazon.com/dp/B0F923K4CG',
    spec: {
      en: '16 A with metering, four units bought as stock rather than assigned — the true 4-pack SKU does not ship to this address, so it is two 2-packs',
      es: '16 A con medición, cuatro unidades compradas como repuesto y no asignadas — la referencia de pack de 4 no despacha a esta dirección, así que van dos packs de 2',
    },
  },
  {
    name: 'GL.iNet Flint 2 (GL-MT6000)', qty: 2, unit: 169.99, count: true,
    href: 'https://www.amazon.com/dp/B0CP7S3117',
    spec: {
      en: 'OpenWrt, Wi-Fi 6. One router downstairs, one upstairs in AP mode on wired backhaul — the Flint 2 has no dedicated backhaul radio, so it cannot truly mesh',
      es: 'OpenWrt, Wi-Fi 6. Un router abajo y otro arriba en modo punto de acceso con enlace por cable — el Flint 2 no tiene radio dedicada de retorno, así que no puede hacer malla real',
    },
  },
  {
    name: 'Mac mini (M4)', qty: 1, unit: 599, count: true, plus: true,
    spec: {
      en: 'House server and local AI inference. Direct from Apple — config still open',
      es: 'Servidor de la casa e inferencia local de IA. Directo de Apple — configuración aún por definir',
    },
  },
  {
    name: 'Gigabit switch, 8-port + Zigbee coordinator', qty: 1, unit: 65, count: true, approx: true,
    spec: {
      en: 'The in-wall modules are wireless, so no big panel switch is needed. A Zigbee coordinator on the Mac mini is worth it though — 45 dimmers is a lot of Wi-Fi clients, and Gen4 speaks Zigbee',
      es: 'Los módulos empotrados son inalámbricos, así que no hace falta un switch grande en el tablero. Sí vale un coordinador Zigbee en el Mac mini — 45 atenuadores son muchos clientes Wi-Fi, y el Gen4 habla Zigbee',
    },
  },
  {
    name: 'Cat6, keystones, patch panel',
    qtyText: { en: '1 lot', es: '1 lote' }, unit: 120, count: true, approx: true, qty: 1,
    spec: {
      en: 'Six drops: media centres ×2, Mac mini, upstairs AP, terraza, spare',
      es: 'Seis puntos: centros de entretenimiento ×2, Mac mini, punto de acceso de arriba, terraza, uno de reserva',
    },
  },
  {
    name: 'Shelly Plug US Gen4', qty: 5, unitText: { en: 'tbc', es: 'p.c.' }, subtotalText: { en: 'tbc', es: 'p.c.' },
    spec: {
      en: 'For the five luminaria de mesa con interruptor propio on the plans — lamps switched at the fixture, on a plain outlet',
      es: 'Para las cinco luminarias de mesa con interruptor propio del plano — lámparas que se encienden en la luminaria, sobre un tomacorriente normal',
    },
  },
  {
    name: 'ESP32 kit — shades, jacuzzi, leak sensors',
    qtyText: { en: '1 lot', es: '1 lote' }, qty: 1, unit: 120, count: true, approx: true,
    spec: {
      en: '433 MHz transceiver already owned. Plus an opto board for the jacuzzi topside tap and four DIY water sensors. Parts from didacticaselectronicas.com',
      es: 'El transceptor de 433 MHz ya lo tenemos. Más una tarjeta optoacoplada para intervenir el panel del jacuzzi y cuatro sensores de agua de fabricación propia. Partes de didacticaselectronicas.com',
    },
  },
  {
    name: 'Shelly Pro Dimmer 0/1-10V PM',
    tag: { en: 'conditional', es: 'condicional' },
    qtyText: '2–4', unit: 99.99, subtotalText: '200–400',
    href: 'https://us.shelly.com/products/shelly-pro-dimmer-0-1-10v-pm',
    spec: {
      en: 'Only if the big cove runs move to 24 V tape on remote drivers. The wattage ceiling then belongs to the driver, not the Shelly',
      es: 'Solo si los tramos largos de indirecta pasan a cinta de 24 V con driver remoto. El límite de potencia pasa entonces a ser el del driver, no el del Shelly',
    },
  },
  {
    name: 'GLEDOPTO Elite + Pautix strip samples',
    tag: { en: 'conditional', es: 'condicional' },
    qtyText: '3', unitText: '36–40', subtotalText: '110.53',
    spec: {
      en: 'One of each, to qualify addressable tunable white before any bulk order',
      es: 'Uno de cada uno, para calificar el blanco sintonizable direccionable antes de cualquier pedido en volumen',
    },
  },
];

export const decisions = [
  {
    when: { en: '+LIGHTS · 30-day lead', es: '+LIGHTS · 30 días de producción' },
    title: {
      en: 'Confirm the regletas are trailing-edge dimmable',
      es: 'Confirmar que las regletas admiten corte de fase descendente',
    },
    body: {
      en: 'If they are leading-edge only, or not dimmable at all, the largest line in the parts list changes. Ask before the production run starts. The quote itself is valid 15 days from 27 August.',
      es: 'Si solo admiten corte ascendente, o no son atenuables, cambia la línea más grande de la lista de partes. Hay que preguntarlo antes de que arranque la producción. La cotización tiene vigencia de 15 días desde el 27 de agosto.',
    },
  },
  {
    when: { en: 'Before wiring', es: 'Antes del alambrado' },
    title: {
      en: 'Neutral in every switch box, and deep boxes',
      es: 'Neutro en todas las cajas de interruptor, y cajas profundas',
    },
    body: {
      en: 'A module sits behind each plate, so the box has to hold it: neutral present, and enough depth — particularly at the eight three-gang positions, which take three modules. Without neutral, every circuit under 20 W needs a bypass, and most of these are. Run the neutral everywhere as a matter of course; it is cheap now and impossible later.',
      es: 'Detrás de cada placa va un módulo, así que la caja tiene que alojarlo: con neutro y con profundidad suficiente — sobre todo en los ocho puntos triples, que llevan tres módulos. Sin neutro, todo circuito de menos de 20 W necesita un bypass, y la mayoría lo son. Llevar el neutro a todas partes por norma general: ahora es barato, después es imposible.',
    },
  },
  {
    when: { en: 'Before finishes', es: 'Antes de los acabados' },
    title: {
      en: 'Momentary switches, or conventional?',
      es: '¿Interruptores momentáneos o convencionales?',
    },
    body: {
      en: 'Momentary (pulsador) gives press-to-toggle and hold-to-dim. Conventional latching switches work too but lose hold-to-dim. Either is fine — it just has to be decided before the finish switches are ordered.',
      es: 'El momentáneo (pulsador) permite pulsar para encender/apagar y mantener para atenuar. El convencional de retención también funciona, pero se pierde el mantener para atenuar. Cualquiera sirve — solo hay que decidirlo antes de comprar los acabados.',
    },
  },
  {
    when: { en: 'Before commissioning', es: 'Antes de la puesta en marcha' },
    title: {
      en: 'Wi-Fi or Zigbee for the dimmers',
      es: '¿Wi-Fi o Zigbee para los atenuadores?',
    },
    body: {
      en: 'The Gen4 speaks both, but one at a time. Forty-five Wi-Fi clients is a lot to hang off two routers; Zigbee keeps them off the Wi-Fi entirely and wants a coordinator on the Mac mini. Not urgent for the wiring, but it decides one small purchase.',
      es: 'El Gen4 habla ambos, pero uno a la vez. Cuarenta y cinco clientes Wi-Fi son muchos para dos routers; Zigbee los saca por completo del Wi-Fi y requiere un coordinador en el Mac mini. No urge para el cableado, pero define una compra pequeña.',
    },
  },
];

/** +LIGHTS quote 14074-2026. `w` is qty × the legend wattage. Names quoted verbatim. */
export const schedule = [
  ['L1', 'Bala cónica de incrustar MR16 6W 2700K 35° negro — general', '47 und', 282],
  ['L2', 'Indirecta en cielo, perfil 26×26, Board LED XS 3W — sala', '58 ml', 609],
  ['L3', 'Directa en cielo, perfil 26×26, Board LED XS 9W — cocina', '5 ml', 158],
  ['L4', 'Luminaria lineal, tubo sandblasting con herrajes en madera, 226 cm', '1 und', 72],
  ['L5', 'Bala de incrustar IP65 2700K — duchas y nichos', '7 und', 21],
  ['L6', 'Aplique para pérgola 10×10×10, 7W negro', '3 und', 21],
  ['L7', 'Indirecta en cabeceros, perfil 20×20, Board LED Slim 4W', '10 ml', 140],
  ['L8', 'Indirecta en espejo, sin perfil, Board LED Slim 4W — baños', '21 ml', 294],
  ['L9', 'Indirecta cielo–columna, perfil 20×20, cinta LED 9.6W', '2 ml', 19],
  ['L10', 'Luminaria de pie Ø40, tela madre selva, E27 5W — sala', '1 und', 5],
  ['L11', 'Luminaria de mesa con brazo, Board LED 6W 3000K — escritorio', '1 und', 6],
  ['L12', 'Luminaria de mesa con forma de hongo Ø30, Board LED 4×6W', '2 und', 48],
  ['L13', 'Descolgada con forma de cono Ø20, E27 5W', '1 und', 5],
  ['L14', 'Descolgada circular plana Ø20, Omicron Ring 6W', '2 und', 12],
  ['L15', 'Indirecta en mobiliario, perfil 20×20, Board LED Slim 4W — entrepaños', '17 ml', 238],
  ['L16', 'Aplique de pared cilíndrico arriba/abajo IP65 — baño social', '1 und', 6],
  ['L17', 'Bala LED de incrustar 3W — circulaciones', '7 und', 21],
  ['L18', 'Descolgada cilíndrica Ø7×50, 6W — mesas', '2 und', 12],
  ['L19', 'Bala cónica de incrustar MR16 6W — general, nivel 2', '9 und', 54],
  ['L20', 'Indirecta en mobiliario, perfil 20×20, Slim 4W — vestier', '36 ml', 504],
  ['L21', 'Indirecta en cabeceros, perfil 20×20, Slim 4W', '7 ml', 98],
  ['L22', 'Indirecta en espejo, Slim 4W — baños', '8 ml', 112],
  ['L23', 'Bala de incrustar IP65 — ducha', '1 und', 3],
  ['L24', 'Aplique para pérgola 10×10×10, 7W', '4 und', 28],
  ['L25', 'Aplique de pared tipo Ícaro IP65 — muros en terraza', '3 und', 21],
  ['L26', 'Luminaria de piso tipo farol, Omicron Ring 6W — terraza', '5 und', 30],
  ['L27', 'Luminaria de piso con caperuza Ø40×200, E27 5W — sala', '2 und', 10],
  ['L28', 'Luminaria de mesa con brazo, Board LED 6W — escritorio', '2 und', 12],
  ['L29', 'Bala LED de incrustar 3W — sala, vestier, circulaciones', '11 und', 33],
  ['L30', 'Luminaria exterior tipo estaca, MR16 multivoltaje 2200K — jardines', '3 und', 15],
];
