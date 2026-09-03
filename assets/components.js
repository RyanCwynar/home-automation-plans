// Buildless Lit — no bundler, no npm, straight from the CDN as an ES module.
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { survey, counts, loads, ceilings, architectures, parts, decisions, schedule } from './data.js';
import { locale, t, ui, applyStatic } from './i18n.js';

/* -------------------------------------------------------------------------
   Two shared reactive values.

   `store.circuits` — how many dimmable circuits this house has. It is our
   biggest uncertainty (≈45, counted off the switch symbols) and it drives the
   module count, the architecture costs and the grand total, so it is worth
   being able to move it and watch everything follow.

   `locale` (from i18n.js) — which language the page is in.
   ------------------------------------------------------------------------- */
const store = {
  circuits: survey.circuits,
  _subs: new Set(),
  set(n) {
    const [lo, hi] = [20, 80];
    this.circuits = Math.min(hi, Math.max(lo, n));
    this._subs.forEach((fn) => fn());
  },
  subscribe(fn) { this._subs.add(fn); return () => this._subs.delete(fn); },
};

/** Base: re-render on a circuit-count change and on a language change. */
class ReactiveElement extends LitElement {
  connectedCallback() {
    super.connectedCallback();
    const rerender = () => this.requestUpdate();
    this._unsubs = [store.subscribe(rerender), locale.subscribe(rerender)];
  }
  disconnectedCallback() {
    this._unsubs?.forEach((fn) => fn());
    super.disconnectedCallback();
  }
}

const usd = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd0 = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

/* ------------------------------------------------------------ language -- */
class AfLang extends ReactiveElement {
  static styles = css`
    :host { display:flex; justify-content:flex-end; padding-top:22px; }
    .switcher { display:inline-flex; border:1px solid var(--rule); border-radius:4px; overflow:hidden; }
    button {
      font-family:Archivo,sans-serif; font-size:.72rem; font-weight:600; letter-spacing:.06em;
      text-transform:uppercase; padding:6px 13px; cursor:pointer; border:0;
      background:var(--sheet); color:var(--ink-3);
    }
    button + button { border-left:1px solid var(--rule); }
    button:hover { color:var(--ink); }
    button[aria-pressed="true"] { background:var(--accent); color:#fff; }
    :focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  `;
  render() {
    const cur = locale.current;
    return html`
      <div class="switcher" role="group" aria-label=${t(ui.langLabel)}>
        <button @click=${() => locale.set('en')} aria-pressed=${cur === 'en'} lang="en">English</button>
        <button @click=${() => locale.set('es')} aria-pressed=${cur === 'es'} lang="es">Español</button>
      </div>`;
  }
}
customElements.define('af-lang', AfLang);

/* ---------------------------------------------------------------- counts -- */
class AfCounts extends ReactiveElement {
  static styles = css`
    :host { display: block; }
    .counts { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
              gap:1px; background:var(--rule); border:1px solid var(--rule); }
    .count { background:var(--sheet); padding:18px 16px 16px; }
    .n { font-family:Archivo,sans-serif; font-size:1.9rem; font-weight:700; letter-spacing:-.03em;
         line-height:1; font-variant-numeric:tabular-nums; display:block; color:var(--ink); }
    .n small { font-size:.9rem; font-weight:500; letter-spacing:0; color:var(--ink-3); }
    .k { display:block; margin-top:8px; font-family:Archivo,sans-serif; font-size:.72rem;
         font-weight:500; line-height:1.35; color:var(--ink-3); text-transform:uppercase; letter-spacing:.07em; }
  `;
  render() {
    return html`<div class="counts">${counts.map((c) => html`
      <div class="count">
        <span class="n">${c.n}${c.unit ? html`<small>${c.unit}</small>` : nothing}</span>
        <span class="k">${t(c.k)}</span>
      </div>`)}</div>`;
  }
}
customElements.define('af-counts', AfCounts);

/* ----------------------------------------------------------------- loads -- */
class AfLoads extends ReactiveElement {
  static properties = { ceiling: { type: Number } };
  constructor() { super(); this.ceiling = ceilings.inwall; }
  static styles = css`
    :host { display:block; }
    .head { font-family:Archivo,sans-serif; font-size:.85rem; color:var(--ink-3); margin:0 0 20px; }
    .loads { display:grid; gap:11px; }
    .load { display:grid; grid-template-columns:minmax(120px,1fr) 3fr auto auto;
            gap:14px; align-items:center; font-size:.87rem; }
    .name { color:var(--ink-2); }
    .ref { font-family:"IBM Plex Mono",monospace; font-size:.8rem; color:var(--ink-3); white-space:nowrap; }
    .bar { position:relative; height:20px; background:var(--rule-2); }
    .fill { position:absolute; inset:0 auto 0 0; background:var(--cielo); opacity:.82; }
    .load.ok .fill { background:var(--mobil); }
    .bar::after { content:""; position:absolute; top:-2px; bottom:-2px;
                  left:var(--mark); border-left:1px dashed var(--conm); }
    .w { font-family:"IBM Plex Mono",monospace; font-size:.8rem; font-variant-numeric:tabular-nums;
         color:var(--ink-2); white-space:nowrap; }
    .n { font-family:"IBM Plex Mono",monospace; font-size:.74rem; white-space:nowrap;
         color:var(--conm); min-width:7.5em; text-align:right; }
    .n.ok { color:var(--ink-3); }
    .ceiling { display:grid; grid-template-columns:minmax(120px,1fr) 3fr auto auto; gap:14px; margin-top:2px; }
    .track { position:relative; height:1.4em; }
    .mark { position:absolute; left:var(--mark); top:0; padding-left:7px;
            font-family:"IBM Plex Mono",monospace; font-size:.7rem; color:var(--conm); white-space:nowrap; }
    .spacer { visibility:hidden; }
    @media (max-width:640px) {
      .load { grid-template-columns:1fr auto; gap:5px; }
      .bar { grid-column:1/-1; height:16px; }
      .w { justify-self:end; }
      .n { text-align:left; min-width:0; }
      .ceiling { grid-template-columns:1fr; }
      .ceiling .spacer { display:none; }
    }
  `;
  render() {
    const max = Math.max(...loads.map((l) => l.w));
    const markPct = (this.ceiling / max) * 100;
    return html`
      <p class="head">${t(ui.loadsHead)}</p>
      <div class="loads" style="--mark:${markPct.toFixed(2)}%">
        ${loads.map((l) => {
          const need = Math.ceil(l.w / this.ceiling);
          const ok = need <= 1;
          return html`
            <div class="load ${ok ? 'ok' : ''}">
              <span class="name">${t(l.name)} <span class="ref">${l.ref}</span></span>
              <span class="bar"><span class="fill" style="width:${((l.w / max) * 100).toFixed(1)}%"></span></span>
              <span class="w">${l.w} W</span>
              <span class="n ${ok ? 'ok' : ''}">${ok ? t(ui.oneCircuit) : t(ui.nCircuits)(need)}</span>
            </div>`;
        })}
        <div class="ceiling">
          <span class="spacer"></span>
          <span class="track"><span class="mark">${t(ui.perCircuit)(this.ceiling)}</span></span>
          <span class="w spacer">609 W</span><span class="n spacer">≥ 5</span>
        </div>
      </div>`;
  }
}
customElements.define('af-loads', AfLoads);

/* ---------------------------------------------------- architecture compare -- */
class AfArch extends ReactiveElement {
  static styles = css`
    :host { display:block; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; }
    .opt { background:var(--sheet); border:1px solid var(--rule); padding:20px 20px 22px;
           display:flex; flex-direction:column; gap:12px; box-shadow:var(--shadow); }
    .opt.pick { border-color:var(--mobil); border-top:3px solid var(--mobil); }
    .badge { font-family:Archivo,sans-serif; font-size:.64rem; font-weight:600; text-transform:uppercase;
             letter-spacing:.1em; color:var(--mobil); }
    h3 { font-family:Archivo,sans-serif; font-size:1rem; font-weight:600; line-height:1.28;
         margin:0; color:var(--ink); text-wrap:balance; }
    .part { font-family:"IBM Plex Mono",monospace; font-size:.72rem; color:var(--ink-3); }
    .cost { font-family:Archivo,sans-serif; font-size:1.5rem; font-weight:700; letter-spacing:-.025em;
            font-variant-numeric:tabular-nums; color:var(--ink); line-height:1; }
    .cost small { display:block; margin-top:5px; font-size:.72rem; font-weight:500;
                  letter-spacing:0; color:var(--ink-3); font-family:"IBM Plex Mono",monospace; }
    dl { margin:0; display:grid; gap:9px; }
    dt { font-family:Archivo,sans-serif; font-size:.63rem; font-weight:600; text-transform:uppercase;
         letter-spacing:.09em; color:var(--ink-3); }
    dd { margin:2px 0 0; font-size:.87rem; line-height:1.45; color:var(--ink-2); }
    dd.against { color:var(--conm); }
    .ceil { font-family:"IBM Plex Mono",monospace; font-size:.74rem; color:var(--ink-2);
            border-top:1px solid var(--rule-2); padding-top:10px; margin-top:auto; }
    .ctl { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:22px;
           font-family:Archivo,sans-serif; font-size:.82rem; color:var(--ink-2); }
    button { font:inherit; font-weight:600; width:30px; height:30px; cursor:pointer;
             background:var(--sheet); color:var(--ink); border:1px solid var(--rule); border-radius:4px; }
    button:hover { border-color:var(--accent); color:var(--accent); }
    .val { font-family:"IBM Plex Mono",monospace; font-size:1rem; font-weight:600;
           min-width:2.4em; text-align:center; color:var(--ink); font-variant-numeric:tabular-nums; }
    .hint { color:var(--ink-3); font-size:.78rem; }
    :focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  `;
  render() {
    const c = store.circuits;
    return html`
      <div class="ctl">
        <span>${t(ui.circuits)}</span>
        <button @click=${() => store.set(store.circuits - 1)} aria-label=${t(ui.fewer)}>−</button>
        <span class="val" role="status" aria-live="polite">${c}</span>
        <button @click=${() => store.set(store.circuits + 1)} aria-label=${t(ui.more)}>+</button>
        <span class="hint">${t(ui.circuitsHint)}</span>
      </div>
      <div class="grid">
        ${architectures.map((a) => {
          const { value, qty, plus } = a.cost(c);
          return html`
            <div class="opt ${a.recommended ? 'pick' : ''}">
              ${a.recommended ? html`<span class="badge">${t(ui.recommended)}</span>` : nothing}
              <h3>${t(a.name)}</h3>
              <span class="part">${a.part}</span>
              <span class="cost">$${usd0(value)}${plus ? html` +` : nothing}
                <small>${t(qty)}${plus ? ` · ${t(plus)}` : ''}</small></span>
              <dl>
                <dt>${t(ui.askLabel)}</dt><dd>${t(a.ask)}</dd>
                <dt>${t(ui.wiringLabel)}</dt><dd>${t(a.wiring)}</dd>
                <dt>${t(ui.controlLabel)}</dt><dd>${t(a.control)}</dd>
                <dt>${t(ui.riskLabel)}</dt><dd>${t(a.risk)}</dd>
                <dt>${t(ui.againstLabel)}</dt><dd class="against">${t(a.against)}</dd>
              </dl>
              <span class="ceil">${t(ui.ceilLine)(a.ceiling, Math.ceil(609 / a.ceiling))}</span>
            </div>`;
        })}
      </div>`;
  }
}
customElements.define('af-arch', AfArch);

/* ------------------------------------------------------------ parts table -- */
const tableStyles = css`
  :host { display:block; }
  .scroll { overflow-x:auto; -webkit-overflow-scrolling:touch; }
  table { border-collapse:collapse; width:100%; min-width:560px; font-size:.92rem; color:var(--ink); }
  caption { caption-side:bottom; text-align:left; padding-top:10px; font-size:.8rem;
            color:var(--ink-3); font-family:Archivo,sans-serif; }
  th,td { text-align:left; padding:9px 14px 9px 0; border-bottom:1px solid var(--rule-2); vertical-align:top; }
  thead th { font-family:Archivo,sans-serif; font-size:.68rem; font-weight:600; text-transform:uppercase;
             letter-spacing:.1em; color:var(--ink-3); border-bottom:1px solid var(--rule); padding-bottom:8px; }
  tbody tr:last-child td { border-bottom:1px solid var(--rule); }
  tfoot td { padding-top:11px; font-family:Archivo,sans-serif; font-weight:600; border-bottom:none; }
  .num { text-align:right; font-variant-numeric:tabular-nums; font-family:"IBM Plex Mono",monospace;
         font-size:.86rem; white-space:nowrap; }
  .ref { font-family:"IBM Plex Mono",monospace; font-size:.8rem; color:var(--ink-3); white-space:nowrap; }
  .spec { color:var(--ink-2); font-size:.88rem; display:block; margin-top:2px; }
  a { color:var(--accent); }
  strong { font-weight:600; }
  tr.live td { background:var(--tint); }
`;

class AfParts extends ReactiveElement {
  static styles = tableStyles;
  render() {
    const c = store.circuits;
    const rows = parts.map((p) => {
      const qty = p.qtyFrom === 'circuits' ? c : p.qty;
      const sub = p.count && qty != null && p.unit != null ? qty * p.unit : null;
      return { ...p, qty, sub };
    });
    const total = rows.filter((r) => r.count).reduce((s, r) => s + (r.sub ?? 0), 0);
    return html`
      <div class="scroll">
        <table>
          <caption>${t(ui.partsCaption)}</caption>
          <thead><tr>
            <th>${t(ui.colItem)}</th><th class="num">${t(ui.colQty)}</th>
            <th class="num">${t(ui.colUnit)}</th><th class="num">${t(ui.colSubtotal)}</th>
          </tr></thead>
          <tbody>${rows.map((r) => html`
            <tr class=${r.qtyFrom ? 'live' : ''}>
              <td>
                ${r.lead ? html`<strong>${r.name}</strong>` : r.name}
                ${r.tag ? html` <span class="ref">${t(r.tag)}</span>` : nothing}
                <span class="spec">${t(r.spec)}${r.href
                  ? html` · <a href=${r.href} rel="noopener">${t(ui.productPage)}</a>` : nothing}</span>
              </td>
              <td class="num">${t(r.qtyText) ?? r.qty ?? '—'}</td>
              <td class="num">${t(r.unitText) ?? (r.unit != null ? usd(r.unit) : '—')}</td>
              <td class="num">${t(r.subtotalText) ?? (r.sub != null ? usd(r.sub) + (r.plus ? '+' : '') : '—')}</td>
            </tr>`)}
          </tbody>
          <tfoot><tr>
            <td colspan="3">${t(ui.totalRow)}</td>
            <td class="num">≈ $${usd0(Math.round(total / 10) * 10)}</td>
          </tr></tfoot>
        </table>
      </div>`;
  }
}
customElements.define('af-parts', AfParts);

/* -------------------------------------------------------------- decisions -- */
class AfDecisions extends ReactiveElement {
  static styles = css`
    :host { display:block; }
    .decisions { display:grid; gap:14px; }
    .decision { background:var(--sheet); border:1px solid var(--rule); border-left:3px solid var(--conm);
                padding:16px 18px; display:grid; grid-template-columns:1fr auto; gap:6px 20px;
                align-items:start; box-shadow:var(--shadow); }
    h3 { font-family:Archivo,sans-serif; font-size:1.02rem; font-weight:600; line-height:1.3;
         margin:0; color:var(--ink); }
    p { grid-column:1/-1; margin:0; color:var(--ink-2); font-size:.94rem; line-height:1.5; }
    .when { font-family:Archivo,sans-serif; font-size:.68rem; font-weight:600; text-transform:uppercase;
            letter-spacing:.08em; color:var(--conm); white-space:nowrap; padding-top:.28em; }
    @media (max-width:640px) { .decision { grid-template-columns:1fr; } }
  `;
  render() {
    return html`<div class="decisions">${decisions.map((d) => html`
      <div class="decision">
        <h3>${t(d.title)}</h3><span class="when">${t(d.when)}</span><p>${t(d.body)}</p>
      </div>`)}</div>`;
  }
}
customElements.define('af-decisions', AfDecisions);

/* --------------------------------------------------------------- schedule -- */
class AfSchedule extends ReactiveElement {
  static styles = tableStyles;
  render() {
    const total = schedule.reduce((s, r) => s + r[3], 0);
    return html`
      <div class="scroll">
        <table>
          <caption>${t(ui.scheduleCaption)}</caption>
          <thead><tr>
            <th>${t(ui.colRef)}</th><th>${t(ui.colFixture)}</th>
            <th class="num">${t(ui.colQty)}</th><th class="num">${t(ui.colLoad)}</th>
          </tr></thead>
          <tbody>${schedule.map(([ref, name, qty, w]) => html`
            <tr><td class="ref">${ref}</td><td lang="es">${name}</td>
                <td class="num">${qty}</td><td class="num">${w} W</td></tr>`)}
          </tbody>
          <tfoot><tr><td colspan="2">${t(ui.scheduleFoot)}</td>
            <td class="num">—</td><td class="num">≈ ${usd0(total)} W</td></tr></tfoot>
        </table>
      </div>`;
  }
}
customElements.define('af-schedule', AfSchedule);

/* Paint the light-DOM prose in the detected language on first load. */
applyStatic();
