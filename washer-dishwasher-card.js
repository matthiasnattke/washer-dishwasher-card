/* Washer Dishwasher Card – washing machine, dryer or dishwasher as a live drawing with programme and time left.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const WDC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in washer-dishwasher-card-lang.js (made from translations/*.json) and are loaded when needed.
const WDC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const WDC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const WDC_CARDS = new Set(), WDC_WAIT = {};
const WDC_LOAD = (l) => {
  if (WDC_WAIT[l]) return;
  WDC_WAIT[l] = import(new URL('./washer-dishwasher-card-lang.js?v=' + WDC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    WDC_FORM[l] = x.WDC_FORM; WDC_I18N[l] = x.WDC_I18N;
    WDC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { WDC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('washer-dishwasher-card: language file not loaded, texts stay in English', e));
};
const WDC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = WDC_ALIAS[w] || (WDC_CODES.includes(w) ? w : w.split('-')[0]);
  if (WDC_I18N[l]) return l;
  if (WDC_CODES.includes(l)) WDC_LOAD(l);
  return 'en';
};
const WDC_I18N = {
  en: {
    run: "Running",
    pause: "Paused",
    done: "Finished, please unload",
    off: "Off",
    wait: "Delayed start",
    gone: "not available",
    door: "Door open",
    left: "{0} left",
    until: "ready at {0}",
    salt: "Salt",
    rinse: "Rinse aid",
    power: "Power",
    detergent: "Detergent",
    cycles: "Cycles",
  },
  de: {
    run: "Läuft",
    pause: "Pausiert",
    done: "Fertig, bitte ausräumen",
    off: "Aus",
    wait: "Startzeit gewählt",
    gone: "nicht erreichbar",
    door: "Tür offen",
    left: "noch {0}",
    until: "fertig um {0}",
    salt: "Salz",
    rinse: "Klarspüler",
    power: "Leistung",
    detergent: "Spülmittel",
    cycles: "Durchläufe",
  },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const WDC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[WDC_LANG(el && el.hass)]; };
const WDC_FORM = {
  en: {
    entity: "State of the appliance, or its power sensor",
    kind: "Appliance",
    washer: "Washing machine",
    dryer: "Dryer",
    dishwasher: "Dishwasher",
    title: "Title",
    threshold: "Running above (watts)",
    sensors: "Choose entities yourself",
    program: "Programme",
    phase: "Programme phase",
    remaining: "Time left",
    end: "End",
    progress: "Progress",
    power: "Power",
    door: "Door",
    salt: "Salt",
    rinse: "Rinse aid",
    detergent: "Detergent",
    energy: "⚡ kWh",
    water: "💧 L",
    cycles: "Cycles",
  },
  de: {
    entity: "Zustand des Geräts oder sein Leistungssensor",
    kind: "Gerät",
    washer: "Waschmaschine",
    dryer: "Trockner",
    dishwasher: "Geschirrspüler",
    title: "Titel",
    threshold: "Läuft ab (Watt)",
    sensors: "Entitäten selbst wählen",
    program: "Programm",
    phase: "Programmabschnitt",
    remaining: "Restzeit",
    end: "Ende",
    progress: "Fortschritt",
    power: "Leistung",
    door: "Tür",
    salt: "Salz",
    rinse: "Klarspüler",
    detergent: "Spülmittel",
    energy: "⚡ kWh",
    water: "💧 L",
    cycles: "Durchläufe",
  },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let WDC_F = { n: 'en', t: {} }, WDC_L = null;
const WDC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === WDC_L) return; WDC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  WDC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const WDC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; WDC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const WDC_FILL = (s, ...a) => a.reduce((t, v, i) => t.split(`{${i}}`).join(v), s);
const WDC_ESC = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const WDC_REG = (h, id) => (h && h.entities && h.entities[id]) || {};
const WDC_OK = (s) => !!s && !['unknown', 'unavailable', ''].includes(s.state);
const WDC_NUM = (h, id) => { const s = id && h.states[id], v = WDC_OK(s) ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; };
// All entities of the same device, without hidden ones.
const WDC_SIB = (h, id) => { const d = WDC_REG(h, id).device_id; return d ? Object.keys(h.entities).filter((i) => h.entities[i].device_id === d && h.states[i] && !h.entities[i].hidden) : []; };
// State and name in the user's language, as Home Assistant itself shows them.
const WDC_TXT = (h, id) => { const s = id && h.states[id]; if (!s) return ''; let t = s.state; try { if (h.formatEntityState) t = h.formatEntityState(s); } catch (e) { /* raw state */ } return t === s.state ? t.replace(/_/g, ' ') : t; };
const WDC_MORE = (el, entityId) => entityId && el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
const WDC_NF = (v, d = 0) => (v == null ? '–' : Number(v).toLocaleString(WDC_F.n, { maximumFractionDigits: d }));
const WDC_LOC = (h) => { const l = (h.locale && h.locale.language) || h.language || 'en'; try { new Intl.DateTimeFormat(l); return l; } catch (e) { return 'en'; } };
const WDC_CLOCK = (h, t) => { const l = WDC_LOC(h), h12 = new Intl.DateTimeFormat(l, { hour: 'numeric', ...WDC_F.t }).resolvedOptions().hour12; return new Date(t).toLocaleTimeString(l, { hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', ...WDC_F.t }); };
// Right-to-left languages: number and unit stay together in their order.
const WDC_U = (t) => `\u2066${t}\u2069`;
const WDC_DUR = (m) => { const n = Math.max(0, Math.round(m)); return WDC_U(n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`); };
const WDC_FORMOF = (schema) => { const T = WDC_UI(WDC_FORM); return { schema: schema(T), computeLabel: (s) => T[s.name] || s.title || '' }; };
const WDC_CSS = `ha-card{display:block;padding:16px;container-type:inline-size;box-sizing:border-box;--mut:var(--secondary-text-color,#666);--fg:var(--primary-text-color,#212121);--line:var(--divider-color,#ddd);--soft:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.ti{font-size:19px;overflow-wrap:anywhere}.mu{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:13px;border:0;border-radius:99px;padding:7px 14px;min-height:34px;cursor:pointer;background:var(--soft);color:var(--fg)}button:disabled{cursor:default;opacity:.6}
svg text{font-family:inherit}`;
// Raw states of Home Connect, Miele, SmartThings, LG ThinQ, Electrolux, hOn … brought down to six situations.
const wdcMode = (v) => {
  const s = String(v || '').toLowerCase();
  if (/unavailable|unknown/.test(s) || !s) return 'gone';
  if (/paus|interrupt/.test(s)) return 'pause';
  if (/finish|ended|complete|(^|_)done|^end$|unload/.test(s)) return 'done';
  if (/delay|wait|programmed|scheduled|reserv/.test(s)) return 'wait';
  if (/^(off|idle|stop|stopped|ready|inactive|standby|none|power_off|powered_off|initial|not_connected|no_program|on_idle)$|not_running/.test(s)) return 'off';
  if (/^(on|run|running|in_use|active|start|starting|started|busy)$|running|wash|rins|spin|dry|soak|heat|detect|drain/.test(s)) return 'run';
  return 'off';
};
const wdcKind = (h, id) => { const r = WDC_REG(h, id), d = (h.devices && h.devices[r.device_id]) || {}, s = `${id} ${d.name_by_user || d.name || ''} ${d.model || ''}`.toLowerCase(); return /dish|sp(ü|ue|u)l(maschine|er)|geschirr|lave.?vaisselle|lavavajillas|lavastoviglie|vaatwas/.test(s) ? 'dishwasher' : /dryer|tumble|trockner|s(è|e)che.?linge|secadora|asciugatrice|droger/.test(s) ? 'dryer' : 'washer'; };
const wdcIs = (h, id) => { const s = h && h.states && h.states[id]; return !!s && /^(binary_)?sensor\./.test(id) && /(washer|washing|dryer|dishwasher|waschmaschine|trockner|geschirrsp|spulmaschine)/.test(id) && /(state|status|operation|running|zustand|laeuft|lauft)/.test(id) && !/remote|door|child/.test(id); };
class WasherDishwasherCard extends HTMLElement {
  static getStubConfig(h) { return { entity: Object.keys((h && h.states) || {}).find((i) => wdcIs(h, i)) || '' }; }
  static getConfigForm() {
    return WDC_FORMOF((T) => { const E = (domain) => ({ entity: { filter: { domain } } }); return [
      { name: 'entity', required: true, selector: E(['sensor', 'binary_sensor']) },
      { type: 'grid', name: '', schema: [{ name: 'kind', selector: { select: { mode: 'dropdown', options: ['washer', 'dryer', 'dishwasher'].map((value) => ({ value, label: T[value] })) } } }, { name: 'title', selector: { text: {} } }] },
      { name: 'threshold', selector: { number: { mode: 'box', min: 1, max: 5000 } } },
      { type: 'expandable', name: '', title: T.sensors, schema: ['program', 'phase', 'remaining', 'end', 'progress', 'power', 'door', 'salt', 'rinse', 'detergent', 'energy', 'water', 'cycles'].map((name) => ({ name, selector: E(name === 'door' ? 'binary_sensor' : name === 'program' ? ['sensor', 'select'] : 'sensor') })) },
    ]; });
  }
  setConfig(c) {
    if (!c || !/^(binary_)?sensor\./.test(String(c.entity || ''))) throw new Error('entity (state of the appliance) is required');
    this._c = c; this._sig = null; this._uid = 'w' + Math.random().toString(36).slice(2);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    WDC_A11Y(this, { keys: '.pic', svg: (e, t, card) => card._label });
  }
  connectedCallback() { this._t = setInterval(() => { if (this._mode === 'run') { this._sig = null; this.hass = this._hass; } }, 30e3); }
  disconnectedCallback() { clearInterval(this._t); }
  getCardSize() { return 5; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }

  // The other values come from the same device: by kind of value first, then by the internal (English) key.
  _ids(h) {
    const c = this._c, sib = WDC_SIB(h, c.entity), A = (i) => h.states[i].attributes, key = (i) => `${WDC_REG(h, i).translation_key || ''} ${i.split('.')[1]}`.toLowerCase();
    const f = (re, t, no) => sib.find((i) => i !== c.entity && t(A(i), i) && re.test(key(i)) && !(no && no.test(key(i))));
    const dc = (k) => (a) => a.device_class === k, pct = (a) => a.unit_of_measurement === '%';
    return {
      program: c.program || f(/program|course|cycle/, (a, i) => /^(sensor|select)\./.test(i) && !a.unit_of_measurement && !a.device_class, /phase|finish|state|status|count|type|number|time/) || f(/program|course/, (a, i) => /^(sensor|select)\./.test(i) && a.device_class === 'enum', /phase|finish|state|status|type|abschnitt/),
      phase: c.phase || f(/phase|job_state|abschnitt/, (a, i) => /^sensor\./.test(i)),
      remaining: c.remaining || f(/remain|time_left|verbleib|rest/, dc('duration')),
      end: c.end || f(/finish|completion|end|ready/, dc('timestamp'), /start/),
      progress: c.progress || f(/progress|completion|fortschritt/, pct), power: c.power || f(/./, dc('power')), door: c.door || f(/./, dc('door')),
      salt: c.salt || f(/salt|salz/, pct), rinse: c.rinse || f(/rinse_aid|rinse_level|klarsp/, pct), detergent: c.detergent || f(/power_?disk|detergent|tablet/, pct),
      elapsed: f(/elapsed|verstrich/, dc('duration')), energy: c.energy || f(/consumption|verbrauch/, dc('energy'), /forecast|total|gesamt/), water: c.water || f(/consumption|verbrauch/, dc('water'), /forecast|total|gesamt/),
      cycles: c.cycles || f(/cycles|zyklus|cycle_count/, (a, i) => /^sensor\./.test(i) && WDC_NUM(h, i) != null && !a.device_class, /program/),
    };
  }
  set hass(h) {
    if (!h) return; WDC_SYNC(h); this._hass = h;
    const ids = this._ids(h), sig = WDC_LANG(h) + [this._c.entity, ...Object.values(ids)].map((e) => { const s = e && h.states[e]; return s ? (s.attributes.device_class === 'power' ? Math.round(parseFloat(s.state) / 25) : s.state) : '-'; }).join('|');
    if (sig !== this._sig) { this._sig = sig; this._render(ids); }
  }

  _render(ids) {
    const h = this._hass, c = this._c, T = WDC_I18N[WDC_LANG(h)], main = h.states[c.entity], esc = WDC_ESC, val = (k) => WDC_NUM(h, ids[k]);
    const isW = !!main && main.attributes.device_class === 'power', factor = (id) => (id && h.states[id] && h.states[id].attributes.unit_of_measurement === 'kW' ? 1000 : 1);
    const kind = ['washer', 'dryer', 'dishwasher'].includes(c.kind) ? c.kind : wdcKind(h, c.entity), pid = isW ? c.entity : ids.power, w0 = WDC_NUM(h, pid), W = w0 == null ? null : w0 * factor(pid);
    const mode = this._mode = !main ? 'gone' : isW ? (W == null ? 'gone' : W > (Number(c.threshold) > 0 ? Number(c.threshold) : 10) ? 'run' : 'off') : wdcMode(main.state);
    const on = mode === 'run', act = on || mode === 'pause', raw = (k) => (WDC_OK(h.states[ids[k]]) ? h.states[ids[k]].state.toLowerCase() : ''), ph = `${raw('phase')} ${isW ? '' : String(main && main.state).toLowerCase()}`;
    const step = !on ? mode : kind === 'dryer' ? 'dry' : /spin|schleud/.test(ph) ? 'spin' : /rins|sp[uü]l/.test(ph) ? 'rinse' : /dry|trock/.test(ph) ? 'dry' : /heat|heiz/.test(ph) || (W != null && W > 1200) ? 'heat' : 'wash';
    let left = null; const rs = ids.remaining && h.states[ids.remaining], rv = val('remaining');
    if (rv != null) left = rv * ({ h: 60, s: 1 / 60, d: 1440 }[rs.attributes.unit_of_measurement] || 1);
    const es = ids.end && h.states[ids.end], et = WDC_OK(es) ? new Date(es.state).getTime() : NaN; if (left == null && et > Date.now()) left = (et - Date.now()) / 6e4;
    const end = et > Date.now() ? et : left ? Date.now() + left * 6e4 : null, pr = val('progress'), el = val('elapsed'), ela = el == null ? null : el * ({ h: 60, s: 1 / 60 }[h.states[ids.elapsed].attributes.unit_of_measurement] || 1), pct = pr != null ? Math.min(100, Math.max(0, pr)) : left && ela ? 100 * ela / (ela + left) : null, door = !!ids.door && !!h.states[ids.door] && h.states[ids.door].state === 'on';
    const hm = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`, disp = mode === 'done' ? '✓' : act && left ? hm(left) : act && pct ? `${Math.round(pct)}%` : on ? '•••' : mode === 'pause' ? 'II' : '';
    const led = { run: '#43d17a', pause: '#f2b632', wait: '#f2b632', done: '#4db8ff' }[mode] || '#59616a';
    const status = isW || (main && main.entity_id.startsWith('binary_')) ? T[mode] : mode === 'gone' ? T.gone : mode === 'done' ? T.done : (on && ids.phase && WDC_OK(h.states[ids.phase]) && WDC_TXT(h, ids.phase)) || WDC_TXT(h, c.entity) || T[mode];
    const prog = ids.program && WDC_OK(h.states[ids.program]) && !/^(no_program|none|off|0|-)$/i.test(h.states[ids.program].state) ? WDC_TXT(h, ids.program) : '';
    const sub = [act || mode === 'wait' ? prog : '', act && left ? WDC_FILL(T.left, WDC_DUR(left)) : '', act && end ? WDC_FILL(T.until, WDC_CLOCK(h, end)) : '', door ? T.door : ''].filter(Boolean).join(' · ');
    const dev = (h.devices && h.devices[WDC_REG(h, c.entity).device_id]) || {}, title = c.title != null ? c.title : dev.name_by_user || dev.name || (WDC_UI(WDC_FORM)[kind]);
    this._label = [title, status, sub].filter(Boolean).join(', ');
    const bars = [['salt', T.salt, '#8fa9bf'], ['rinse', T.rinse, '#4db8ff'], ['detergent', T.detergent, '#f2b632']].map(([k, n, col]) => [n, val(k), col, '%', 100, val(k) != null && val(k) < 15]).concat(W == null ? [] : [[T.power, W, W > 1200 ? '#ff8a3d' : '#f2b632', 'W', 2300, false]]).filter((b) => b[1] != null);
    const lv = bars.map(([n, v, col, u, mx, low]) => `<div class="lv"><em>${WDC_U(`${WDC_NF(v, v < 10 ? 1 : 0)} ${u}`)}</em><i><b style="height:${Math.min(100, Math.max(v > 0 ? 3 : 0, 100 * v / mx)).toFixed(0)}%;background:${low ? 'var(--error-color,#d32f2f)' : col}"></b></i><span>${esc(n)}</span></div>`).join('');
    const use = [['energy', '⚡', 'kWh'], ['water', '💧', 'L']].filter(([k]) => val(k) != null).map(([k, ic, u]) => `<div>${ic} ${WDC_U(`${WDC_NF(val(k), 1)} ${esc(h.states[ids[k]].attributes.unit_of_measurement || u)}`)}</div>`).join('') + (val('cycles') != null ? `<div><b>${WDC_NF(val('cycles'))}</b> ${T.cycles}</div>` : ''), side = lv || use ? `<div class="side"><div class="lvs">${lv}</div>${use ? `<div class="us">${use}</div>` : ''}</div>` : '';
    this.shadowRoot.innerHTML = `<style>${WDC_CSS}
.sc{display:flex;justify-content:center;align-items:center;gap:16px;margin-top:10px}.pic{display:block;flex:0 1 195px;min-width:0;height:auto;cursor:pointer}.side{flex:0 1 auto;min-width:0}.bd{fill:var(--secondary-background-color,#e9e9e9);stroke:var(--line);stroke-width:1.5}.pn{fill:#444b54}.kn{fill:#9aa3ab}.dp{font:700 10px ui-monospace,Menlo,Consolas,monospace;fill:#7fe3ff}
.st{font-size:16px;font-weight:500;text-align:center;margin-top:8px;overflow-wrap:anywhere}.sb{text-align:center;min-height:18px}.st::first-letter{text-transform:uppercase}
.pb{display:block;height:7px;border-radius:4px;background:var(--soft);overflow:hidden;margin:8px 0 0}.pb b{display:block;height:100%;background:var(--primary-color,#03a9f4)}
.lvs{display:flex;justify-content:center;gap:4px}.lv{display:flex;flex-direction:column;align-items:center;font-size:12px;width:60px}.lv span{color:var(--mut);text-align:center;overflow-wrap:anywhere;hyphens:auto;line-height:1.2}.lv i{display:flex;align-items:flex-end;width:20px;height:104px;margin:4px 0;border-radius:6px;background:var(--soft);border:1px solid var(--line);overflow:hidden}.lv b{width:100%;border-radius:4px}.lv em{font-style:normal;font-weight:700;white-space:nowrap}.us{margin-top:12px;font-size:13px;text-align:center;line-height:1.7}
.gs{stroke:#e6f5ff;stroke-opacity:.7;stroke-width:.8}.bu{fill:#fff;fill-opacity:.5;animation:bub 3.6s ease-in infinite}@keyframes bub{0%{transform:translateY(0);opacity:0}20%{opacity:.7}100%{transform:translateY(-70px);opacity:0}}.su{fill:#fff;fill-opacity:.75;animation:suds 2.2s ease-in-out infinite alternate}@keyframes suds{to{transform:translateY(-4px)}}.sk{fill:#fff7c2;animation:tw 1.8s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}.gw{animation:glow 1.8s ease-in-out infinite alternate}@keyframes glow{from{opacity:.35}}
@container (max-width:270px){.sc{flex-wrap:wrap}.lv i{height:60px}}
.dr{fill:#7fd4ff;animation:spray 1.3s ease-out infinite}@keyframes spray{0%{transform:translateY(0);opacity:0}15%{opacity:.95}100%{transform:translateY(-104px);opacity:0}}
.sm{fill:none;stroke:#ffebd7;stroke-width:2.4;stroke-linecap:round;opacity:.8;animation:steam 2.4s ease-in-out infinite}@keyframes steam{0%{transform:translateY(8px);opacity:0}40%{opacity:.9}100%{transform:translateY(-14px);opacity:0}}
.tu{animation:tumble 3.2s ease-in-out infinite alternate}@keyframes tumble{from{transform:rotate(-150deg)}to{transform:rotate(150deg)}}.sp{animation:spin .5s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.wv{animation:wave 2.4s linear infinite}@keyframes wave{to{transform:translateX(40px)}}
.gone .pic{opacity:.5}
</style><ha-card class="${mode}">${title === '' ? '' : `<div class="ti">${esc(title)}</div>`}<div class="sc"><svg viewBox="4 0 132 200" class="pic">${kind === 'dishwasher' ? this._dish(step, door, disp, led) : this._drum(step, kind, disp, led)}</svg>${side}</div>
<div class="st">${esc(status)}</div><div class="mu sb">${esc(sub)}</div>${pct != null && act ? `<div class="pb"><b style="width:${pct.toFixed(0)}%"></b></div>` : ''}</ha-card>`;
    this.shadowRoot.querySelector('.pic').addEventListener('click', () => WDC_MORE(this, c.entity));
  }

  _dish(m, door, disp, led) {
    const inner = { wash: '#1d3442', heat: '#1d3442', rinse: '#1b3a4d', dry: '#3a2c24', done: '#24313a' }[m] || '#1c2329', dim = ['off', 'gone', 'wait'].includes(m) ? 0.55 : 1;
    let s = `<rect x="10" y="6" width="120" height="188" rx="9" class="bd"/><path d="M10,32V15a9,9 0 0 1 9,-9h102a9,9 0 0 1 9,9V32Z" class="pn"/><circle cx="24" cy="19" r="3.2" fill="${led}"/><rect x="46" y="11" width="48" height="16" rx="3" fill="#0b0f12"/><text x="70" y="23" text-anchor="middle" class="dp">${disp}</text><circle cx="115" cy="19" r="5" class="kn"/><rect x="20" y="40" width="100" height="${door ? 116 : 120}" rx="6" fill="${inner}"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${29 + i * 18},70h11l-2,20h-7Z" fill="#bee1fa" fill-opacity="${0.55 * dim}" class="gs"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${31 + i * 13}" y="121" width="4.5" height="27" rx="2.2" fill="#eef3f7" fill-opacity="${dim}"/>`;
    s += '<path d="M24,92H116M24,149H116" stroke="#8d99a3" stroke-width="2"/><circle cx="30" cy="152" r="2" fill="#8d99a3"/><circle cx="110" cy="152" r="2" fill="#8d99a3"/>';
    if (['wash', 'heat'].includes(m)) for (let i = 0; i < 6; i++) s += `<circle cx="${32 + i * 15}" cy="146" r="${2.5 + (i % 3)}" class="bu" style="animation-delay:${(i * 0.6).toFixed(1)}s"/>`;
    if (m === 'done') s += this._stars([[34, 60], [96, 66], [62, 108], [104, 126], [40, 132]]);
    if (['wash', 'heat', 'rinse'].includes(m)) for (let i = 0; i < 9; i++) s += `<circle cx="${28 + i * 10.5}" cy="150" r="1.8" class="dr" style="animation-delay:${((i * 0.37) % 1.3).toFixed(2)}s"/>`;
    if (m === 'dry') for (let i = 0; i < 4; i++) s += `<path d="M${38 + i * 22},146c-6,-10 6,-16 0,-26s6,-16 0,-26" class="sm" style="animation-delay:${i * 0.5}s"/>`;
    return s + (door ? '<path d="M16,160H124L138,194H2Z" class="bd"/><rect x="45" y="174" width="50" height="5" rx="2.5" class="kn"/>' : '<rect x="20" y="40" width="100" height="120" rx="6" fill="none" stroke="#8c96a0" stroke-width="1.5"/><rect x="42" y="168" width="56" height="6" rx="3" class="kn"/><path d="M16,183H124" stroke="var(--line)" stroke-width="1.5"/>');
  }
  _stars(l) { return l.map((p, i) => `<path d="M${p[0]},${p[1] - 6}l1.6,4.4l4.4,1.6l-4.4,1.6l-1.6,4.4l-1.6,-4.4l-4.4,-1.6l4.4,-1.6Z" class="sk" style="animation-delay:${(i * 0.35).toFixed(2)}s"/>`).join(''); }
  _drum(m, kind, disp, led) {
    const X = 70, Y = 114, R = 43, id = this._uid, lvl = { wash: 0.42, heat: 0.42, rinse: 0.34, spin: 0.08 }[m] || 0, wy = Y + R - 2 * R * lvl, still = ['off', 'gone', 'done', 'wait', 'pause'].includes(m);
    const cloth = [['#e57373', -20, 8, 15], ['#fff3e0', 4, 20, 14], ['#64b5f6', 22, 4, 13], ['#81c784', -6, -18, 12], ['#ffd54f', 16, -16, 10]];
    let s = `<rect x="5" y="6" width="130" height="188" rx="9" class="bd"/><path d="M5,42V15a9,9 0 0 1 9,-9h112a9,9 0 0 1 9,9V42Z" class="pn"/><rect x="13" y="14" width="34" height="18" rx="3" fill="#69717b"/><rect x="57" y="14" width="46" height="18" rx="3" fill="#0b0f12"/><text x="80" y="27" text-anchor="middle" class="dp">${disp}</text><circle cx="119" cy="23" r="9" class="kn"/><path d="M119,23V16" stroke="#3a4047" stroke-width="2" stroke-linecap="round" transform="rotate(${still ? 0 : 130} 119 23)"/><rect x="15" y="194" width="16" height="4" rx="1.5" class="kn"/><rect x="109" y="194" width="16" height="4" rx="1.5" class="kn"/><circle cx="51" cy="37" r="2.4" fill="${led}"/>`;
    if (m === 'heat' || m === 'dry') s += `<circle cx="${X}" cy="${Y}" r="56" fill="none" stroke="#ff8c3c" stroke-opacity=".4" stroke-width="7" class="gw"/>`;
    s += `<circle cx="${X}" cy="${Y}" r="51" fill="#c9cfd5" stroke="#8d99a3" stroke-width="1.5"/><circle cx="${X}" cy="${Y}" r="${R}" fill="${kind === 'dryer' && m === 'dry' ? '#3a2c24' : '#1f2a33'}"/><clipPath id="${id}"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath><g clip-path="url(#${id})">`;
    if (still) cloth.forEach((q, i) => { s += `<ellipse cx="${X - 24 + i * 12}" cy="${Y + 30 - (i % 2) * 7}" rx="${q[3]}" ry="${(q[3] * 0.62).toFixed(1)}" fill="${q[0]}" opacity="${m === 'done' || m === 'pause' ? 1 : 0.5}"/>`; });
    else s += `<g class="${m === 'spin' ? 'sp' : 'tu'}" style="transform-origin:${X}px ${Y}px">${cloth.map((q) => `<ellipse cx="${X + q[1]}" cy="${Y + q[2]}" rx="${q[3]}" ry="${(q[3] * 0.7).toFixed(1)}" fill="${q[0]}"/>`).join('')}${[0, 120, 240].map((a) => `<rect x="${X - 2}" y="${Y - R}" width="4" height="9" fill="#8d99a3" transform="rotate(${a} ${X} ${Y})"/>`).join('')}</g>`;
    if (lvl) s += `<path class="wv" d="M${X - R - 40},${wy.toFixed(1)}q10,-5 20,0t20,0t20,0t20,0t20,0t20,0t20,0t20,0V${Y + R + 2}H${X - R - 40}Z" fill="#78beeb" fill-opacity=".7"/>`;
    if (m === 'wash' || m === 'heat') for (let i = 0; i < 7; i++) s += `<circle cx="${X - 30 + i * 10}" cy="${(wy - 1 - (i % 3) * 3).toFixed(1)}" r="${3 + (i % 3)}" class="su" style="animation-delay:${(i * 0.3).toFixed(1)}s"/>`;
    if (m === 'done') s += this._stars([[55, 96], [89, 104], [69, 128]]);
    return s + `</g><circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="#59616a" stroke-width="2"/><path d="M${X - 28},${Y - 22}a36,36 0 0 1 22,-14" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/><rect x="124" y="${Y - 9}" width="6" height="18" rx="3" class="kn"/>`;
  }
}
if (!customElements.get('washer-dishwasher-card')) customElements.define('washer-dishwasher-card', WasherDishwasherCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'washer-dishwasher-card')) window.customCards.push({ type: 'washer-dishwasher-card', name: 'Washer Dishwasher Card', description: 'Washing machine, dryer or dishwasher as a live drawing with programme and time left', preview: true, documentationURL: 'https://github.com/matthiasnattke/washer-dishwasher-card', getEntitySuggestion: (h, id) => (wdcIs(h, id) ? { config: { type: 'custom:washer-dishwasher-card', entity: id } } : null) });
console.info(`%c WASHER-DISHWASHER-CARD %c ${WDC_VERSION} `, 'color:#fff;background:#2b7fb8;font-weight:700', 'color:#2b7fb8;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) WDC_LANG(el.hass); }
