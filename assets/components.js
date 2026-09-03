// Buildless Lit — no bundler, no npm, straight from the CDN as an ES module.
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { survey, counts, loads, ceilings, architectures, parts, decisions, schedule } from './data.js';

/* -------------------------------------------------------------------------
   One shared reactive value: how many dimmable circuits this house has.
   It is our biggest uncertainty (≈45, counted off the switch symbols), and it
   drives the module count, the architecture costs and the grand total — so it
   is worth being able to move it and watch everything follow.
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

/** Mixin: re-render whenever the shared circuit count changes. */
class StoreElement extends LitElement {
  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe(() => this.requestUpdate());
  }
  disconnectedCallback() {
    this._unsub?.();
    super.disconnectedCallback();
  }
}

const usd = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd0 = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

/* ---------------------------------------------------------------- counts -- */
class AfCounts extends LitElement {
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
        <span class="k">${c.k}</span>
      </div>`)}</div>`;
  }
}
customElements.define('af-counts', AfCounts);

/* ----------------------------------------------------------------- loads -- */
class AfLoads extends StoreElement {
  static properties = { ceiling: { type: Number } };
  constructor() { super(); this.ceiling = ceilings.inwall; }
  static styles = css`
    :host { display:block; }
    .head { font-family:Archivo,sans-serif; font-size:.85rem; color:var(--ink-3); margin:0 0 20px; }
    .loads { display:grid; gap:11px; }
    .load { display:grid; grid-template-columns:minmax(112px,1fr) 3fr auto auto;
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
         color:var(--conm); min-width:6.5em; text-align:right; }
    .n.ok { color:var(--ink-3); }
    .ceiling { display:grid; grid-template-columns:minmax(112px,1fr) 3fr auto auto; gap:14px; margin-top:2px; }
    .track { position:relative; height:1.4em; }
    .mark { position:absolute; left:var(--mark); top:0; padding-left:7px;
            font-family:"IBM Plex Mono",monospace; font-size:.7rem; color:var(--conm); white-space:nowrap; }
    .spacer { visibility:hidden; }
    @media (max-width:640px) {
      .load { grid-template-columns:1fr auto; gap:5px; }
      .bar { grid-column:1/-1; height:16px; }
      .w { justify-self:end; }
      .n { text-align:left; }
      .ceiling { grid-template-columns:1fr; }
      .ceiling .spacer { display:none; }
    }
  `;
  render() {
    const max = Math.max(...loads.map((l) => l.w));
    const markPct = (this.ceiling / max) * 100;
    return html`
      <p class="head">A Shelly Dimmer Gen4 carries ${this.ceiling} W of dimmable LED per circuit.
        Bars are one fixture <em>type</em>, so the figure on the right is the minimum number of
        circuits that type has to be split across.</p>
      <div class="loads" style="--mark:${markPct.toFixed(2)}%">
        ${loads.map((l) => {
          const need = Math.ceil(l.w / this.ceiling);
          const ok = need <= 1;
          return html`
            <div class="load ${ok ? 'ok' : ''}">
              <span class="name">${l.name} <span class="ref">${l.ref}</span></span>
              <span class="bar"><span class="fill" style="width:${((l.w / max) * 100).toFixed(1)}%"></span></span>
              <span class="w">${l.w} W</span>
              <span class="n ${ok ? 'ok' : ''}">${ok ? 'one circuit' : `≥ ${need} circuits`}</span>
            </div>`;
        })}
        <div class="ceiling">
          <span class="spacer"></span>
          <span class="track"><span class="mark">${this.ceiling} W / circuit</span></span>
          <span class="w spacer">609 W</span><span class="n spacer">≥ 5 circuits</span>
        </div>
      </div>`;
  }
}
customElements.define('af-loads', AfLoads);

/* ---------------------------------------------------- architecture compare -- */
class AfArch extends StoreElement {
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
            border-top:1px solid var(--rule-2); padding-top:10px; }
    .ctl { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:22px;
           font-family:Archivo,sans-serif; font-size:.82rem; color:var(--ink-2); }
    button { font:inherit; font-weight:600; width:30px; height:30px; cursor:pointer;
             background:var(--sheet); color:var(--ink); border:1px solid var(--rule); border-radius:4px; }
    button:hover { border-color:var(--accent); color:var(--accent); }
    .val { font-family:"IBM Plex Mono",monospace; font-size:1rem; font-weight:600;
           min-width:2.4em; text-align:center; color:var(--ink); font-variant-numeric:tabular-nums; }
    .hint { color:var(--ink-3); font-size:.78rem; }
  `;
  render() {
    const c = store.circuits;
    return html`
      <div class="ctl">
        <span>Circuits</span>
        <button @click=${() => store.set(store.circuits - 1)} aria-label="One fewer circuit">−</button>
        <span class="val" role="status" aria-live="polite">${c}</span>
        <button @click=${() => store.set(store.circuits + 1)} aria-label="One more circuit">+</button>
        <span class="hint">counted ≈${survey.circuits} off the control sheets
          (${survey.circuitsRange[0]}–${survey.circuitsRange[1]}) — +LIGHTS' schedule is authoritative</span>
      </div>
      <div class="grid">
        ${architectures.map((a) => {
          const { value, qty, plus } = a.cost(c);
          return html`
            <div class="opt ${a.recommended ? 'pick' : ''}">
              ${a.recommended ? html`<span class="badge">Recommended</span>` : nothing}
              <h3>${a.name}</h3>
              <span class="part">${a.part}</span>
              <span class="cost">$${usd0(value)}${plus ? html` +` : nothing}
                <small>${qty}${plus ? ` · ${plus}` : ''}</small></span>
              <dl>
                <dt>Asks of the electrician</dt><dd>${a.ask}</dd>
                <dt>Wiring</dt><dd>${a.wiring}</dd>
                <dt>Control</dt><dd>${a.control}</dd>
                <dt>When things are down</dt><dd>${a.risk}</dd>
                <dt>Against it</dt><dd class="against">${a.against}</dd>
              </dl>
              <span class="ceil">${a.ceiling} W per circuit
                &middot; sala cove needs ≥ ${Math.ceil(609 / a.ceiling)}</span>
            </div>`;
        })}
      </div>`;
  }
}
customElements.define('af-arch', AfArch);

/* ------------------------------------------------------------ parts table -- */
class AfParts extends StoreElement {
  static styles = css`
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
          <caption>USD, verified 3 September 2026. 110 V / 60 Hz, so US-market Shelly SKUs are the
            correct ones. The dimmer line and the total follow the circuit count set above.</caption>
          <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Unit</th><th class="num">Subtotal</th></tr></thead>
          <tbody>${rows.map((r) => html`
            <tr class=${r.qtyFrom ? 'live' : ''}>
              <td>
                ${r.lead ? html`<strong>${r.name}</strong>` : r.name}
                ${r.tag ? html` <span class="ref">${r.tag}</span>` : nothing}
                <span class="spec">${r.spec}${r.href ? html` · <a href=${r.href} rel="noopener">product page</a>` : nothing}</span>
              </td>
              <td class="num">${r.qtyText ?? r.qty ?? '—'}</td>
              <td class="num">${r.unitText ?? (r.unit != null ? usd(r.unit) : '—')}</td>
              <td class="num">${r.subtotalText ?? (r.sub != null ? usd(r.sub) + (r.plus ? '+' : '') : '—')}</td>
            </tr>`)}
          </tbody>
          <tfoot><tr>
            <td colspan="3">Core scope, before shipping and import duty</td>
            <td class="num">≈ $${usd0(Math.round(total / 10) * 10)}</td>
          </tr></tfoot>
        </table>
      </div>`;
  }
}
customElements.define('af-parts', AfParts);

/* -------------------------------------------------------------- decisions -- */
class AfDecisions extends LitElement {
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
        <h3>${d.title}</h3><span class="when">${d.when}</span><p>${d.body}</p>
      </div>`)}</div>`;
  }
}
customElements.define('af-decisions', AfDecisions);

/* --------------------------------------------------------------- schedule -- */
class AfSchedule extends LitElement {
  static styles = AfParts.styles;
  render() {
    const total = schedule.reduce((s, r) => s + r[3], 0);
    return html`
      <div class="scroll">
        <table>
          <caption>Thirty types across two levels, from the +LIGHTS quote 14074-2026. Load is quantity ×
            the wattage on the I01 / I03 legends. Quote total COP $65,862,161 including installation —
            the automation layer is roughly a quarter of the lighting spend.</caption>
          <thead><tr><th>Ref</th><th>Fixture</th><th class="num">Qty</th><th class="num">Load</th></tr></thead>
          <tbody>${schedule.map(([ref, name, qty, w]) => html`
            <tr><td class="ref">${ref}</td><td>${name}</td>
                <td class="num">${qty}</td><td class="num">${w} W</td></tr>`)}
          </tbody>
          <tfoot><tr><td colspan="2">Plus 279 installation points (line I1)</td>
            <td class="num">—</td><td class="num">≈ ${usd0(total)} W</td></tr></tfoot>
        </table>
      </div>`;
  }
}
customElements.define('af-schedule', AfSchedule);
