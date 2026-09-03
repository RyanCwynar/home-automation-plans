// Apto Forever — the numbers the page derives from.
// Everything visible on the site is computed from here; nothing is typed twice.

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
  { n: '27', k: 'switch plates' },
  { n: '57', k: 'gangs · 24 conmutable' },
  { n: '≈45', k: 'lighting circuits' },
  { n: '82', k: 'recessed downlights' },
  { n: '164', unit: ' ml', k: 'cove & indirect LED' },
  { n: '2.9', unit: ' kW', k: 'connected lighting' },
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
  { name: 'Sala, indirecta en cielo', ref: 'L2', w: 609 },
  { name: 'Vestier, entrepaños', ref: 'L20', w: 504 },
  { name: 'Espejos, baños N1', ref: 'L8', w: 294 },
  { name: 'Balas MR16 N1', ref: 'L1', w: 282 },
  { name: 'Mobiliario N1', ref: 'L15', w: 238 },
  { name: 'Cocina, directa', ref: 'L3', w: 158 },
  { name: 'Cabeceros N1', ref: 'L7', w: 140 },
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
    name: 'In-wall module behind each plate',
    part: 'Shelly Dimmer Gen4 US · $49.99',
    recommended: true,
    ceiling: 150,
    cost: (c) => ({ value: c * 49.99, qty: `${c} modules` }),
    ask: 'Neutral in every switch box, and boxes deep enough to take a module behind the plate.',
    wiring: 'Conventional. Nothing changes about how the electricians were going to wire it.',
    control: 'Wired switch at every position, exactly as drawn. S1/S2 make the conmutable pairs free.',
    risk: 'A dead network still leaves every switch working the light it is wired to.',
    against: 'Three modules in a three-gang box is tight, and service means opening plates around the house.',
  },
  {
    key: 'din-wired',
    name: 'DIN rail in the panel, wired switch legs',
    part: 'Shelly Pro Dimmer 2PM · $104.99 / 2 ch',
    ceiling: 100,
    cost: (c) => ({ value: Math.ceil(c / 2) * 104.99, qty: `${Math.ceil(c / 2)} modules` }),
    ask: 'Every lighting circuit home-runs to the panel, plus ≥36 free DIN modules and an RJ45 drop.',
    wiring: 'Star topology. 45 home runs of copper and conduit — the real cost, and it lands on the electrician’s bill.',
    control: 'Wired switch at every position; both legs of a conmutable pair land on the same module.',
    risk: 'Same as in-wall — the switch path is copper.',
    against: 'Fewer watts per circuit than the in-wall part, so the big cove runs need splitting further.',
  },
  {
    key: 'din-wireless',
    name: 'DIN rail in the panel, wireless wall controls',
    part: 'Pro Dimmer 2PM + Shelly BLU Wall Switch 4',
    ceiling: 100,
    cost: (c) => ({
      value: Math.ceil(c / 2) * 104.99,
      qty: `${Math.ceil(c / 2)} modules + ${survey.plates} switches`,
      plus: 'switches tbc',
    }),
    ask: 'Every circuit home-runs to the panel. No switch wiring at all — no conduit to switch positions.',
    wiring: 'Star topology, and the switch legs disappear entirely.',
    control: 'Battery controls that stick anywhere, bound directly to a Shelly over BLE — no hub in the path. Switch positions stay changeable forever.',
    risk: 'Radio and CR2032s in the critical path for lights. A guest with a flat battery and a down network has no way to turn a lamp on.',
    against: 'Most expensive in parts, most expensive in wiring, and the lowest watts per circuit.',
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
    spec: 'In-wall module, 38.5×43.5×17 mm, UL certified. Trailing-edge, dimmable LED to 150 W, neutral optional, Wi-Fi + Zigbee + Matter + BT, two switch inputs (S1/S2). One per circuit, behind the plate',
  },
  {
    name: 'Shelly Bypass for Dimmer', tag: 'contingency', qtyText: '~10', unitText: 'tbc', subtotalText: 'tbc',
    spec: 'Only needed on a circuit wired without neutral whose load is under 20 W — and a lot of these circuits are that small. Avoided entirely if the electrician runs neutral to every box',
  },
  {
    name: 'Shelly Pro Dimmer 2PM', tag: 'alternative', qtyText: '—', unit: 104.99, subtotalText: '—',
    href: 'https://us.shelly.com/products/shelly-pro-dimmer-2pm',
    spec: 'DIN rail, 2 channels, but only 100 W/ch at 120 V. Worth it only for circuits that do get home-run to the panel — see the comparison above',
  },
  {
    name: 'Shelly BLU Wall Switch 4', tag: 'optional', qtyText: 'as wanted', unitText: 'tbc', subtotalText: 'tbc',
    spec: 'Battery (CR2032, ~2 yr), four buttons × multi-click = 16 triggers, binds straight to a Shelly over BLE with no hub. Not the baseline — an addition wherever you want a control with no wire going to it',
  },
  {
    name: 'Shelly Pro 2PM — relay', qty: 1, unit: 119.99, count: true,
    href: 'https://www.amazon.com/dp/B0B4HHMP6B',
    spec: '25 A, 2-channel. Jacuzzi mains hard-off, water heater, pumps',
  },
  {
    name: 'Shelly 1PM Gen4 — general purpose', qty: 2, unit: 55.99, count: true,
    qtyText: '2 × 2-pack', href: 'https://www.amazon.com/dp/B0F923K4CG',
    spec: '16 A with metering, four units bought as stock rather than assigned — the true 4-pack SKU does not ship to this address, so it is two 2-packs',
  },
  {
    name: 'GL.iNet Flint 2 (GL-MT6000)', qty: 2, unit: 169.99, count: true,
    href: 'https://www.amazon.com/dp/B0CP7S3117',
    spec: 'OpenWrt, Wi-Fi 6. One router downstairs, one upstairs in AP mode on wired backhaul — the Flint 2 has no dedicated backhaul radio, so it cannot truly mesh',
  },
  {
    name: 'Mac mini (M4)', qty: 1, unit: 599, count: true, plus: true,
    spec: 'House server and local AI inference. Direct from Apple — config still open',
  },
  {
    name: 'Gigabit switch, 8-port + Zigbee coordinator', qty: 1, unit: 65, count: true, approx: true,
    spec: 'The in-wall modules are wireless, so no big panel switch is needed. A Zigbee coordinator on the Mac mini is worth it though — 45 dimmers is a lot of Wi-Fi clients, and Gen4 speaks Zigbee',
  },
  {
    name: 'Cat6, keystones, patch panel', qtyText: '1 lot', unit: 120, count: true, approx: true, qty: 1,
    spec: 'Six drops: media centres ×2, Mac mini, upstairs AP, terraza, spare',
  },
  {
    name: 'Shelly Plug US Gen4', qty: 5, unitText: 'tbc', subtotalText: 'tbc',
    spec: 'For the five luminaria de mesa con interruptor propio on the plans — lamps switched at the fixture, on a plain outlet',
  },
  {
    name: 'ESP32 kit — shades, jacuzzi, leak sensors', qtyText: '1 lot', qty: 1, unit: 120, count: true, approx: true,
    spec: '433 MHz transceiver already owned. Plus an opto board for the jacuzzi topside tap and four DIY water sensors. Parts from didacticaselectronicas.com',
  },
  {
    name: 'Shelly Pro Dimmer 0/1-10V PM', tag: 'conditional', qtyText: '2–4', unit: 99.99, subtotalText: '200–400',
    href: 'https://us.shelly.com/products/shelly-pro-dimmer-0-1-10v-pm',
    spec: 'Only if the big cove runs move to 24 V tape on remote drivers. The wattage ceiling then belongs to the driver, not the Shelly',
  },
  {
    name: 'GLEDOPTO Elite + Pautix strip samples', tag: 'conditional', qtyText: '3', unitText: '36–40', subtotalText: '110.53',
    spec: 'One of each, to qualify addressable tunable white before any bulk order',
  },
];

export const decisions = [
  {
    title: 'Confirm the regletas are trailing-edge dimmable',
    when: '+LIGHTS · 30-day lead',
    body: 'If they are leading-edge only, or not dimmable at all, the largest line in the parts list changes. Ask before the production run starts. The quote itself is valid 15 days from 27 August.',
  },
  {
    title: 'Neutral in every switch box, and deep boxes',
    when: 'Before wiring',
    body: 'A module sits behind each plate, so the box has to hold it: neutral present, and enough depth — particularly at the eight three-gang positions, which take three modules. Without neutral, every circuit under 20 W needs a bypass, and most of these are. Run the neutral everywhere as a matter of course; it is cheap now and impossible later.',
  },
  {
    title: 'Momentary switches, or conventional?',
    when: 'Before finishes',
    body: 'Momentary (pulsador) gives press-to-toggle and hold-to-dim. Conventional latching switches work too but lose hold-to-dim. Either is fine — it just has to be decided before the finish switches are ordered.',
  },
  {
    title: 'Wi-Fi or Zigbee for the dimmers',
    when: 'Before commissioning',
    body: 'The Gen4 speaks both, but one at a time. Forty-five Wi-Fi clients is a lot to hang off two routers; Zigbee keeps them off the Wi-Fi entirely and wants a coordinator on the Mac mini. Not urgent for the wiring, but it decides one small purchase.',
  },
];

/** +LIGHTS quote 14074-2026. `w` is qty × the legend wattage. */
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
