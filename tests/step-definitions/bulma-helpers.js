'use strict';

// Shared helpers for the step files of this pack.
//
// Not a step file: it registers no step definitions and no hooks. It holds the plumbing the steps
// use, and that a project can require for its own steps: the wait budgets, the poll on the page,
// the page side's library (finding a component by the name a person reads and reading its state),
// clicking, pressing Escape, clicking outside, and the failure messages.
//
// Bulma is a style sheet only: it ships no JavaScript, sends no events and animates none of its
// components. A page that uses its dialogs, menus, burger or tabs carries a script of its own that
// sets their classes (`is-active`) and, on a careful page, their ARIA (`aria-expanded`). So the
// steps wait on what that script leaves on the page, the class, the ARIA and the style Bulma draws
// for them (a dialog is `display: none` until `is-active` makes it `flex`), and never on a time.
//
// Everything builds on webship-js's own helpers (`friendly`, `failure`) so the steps fail the way
// the core webship-js steps do.

const webship = require('webship-js/tests/step-definitions/webship');

const { failure } = webship;

/**
 * The page side: a function that builds the library the probes of `poll` and `call` receive. It
 * runs in the page, a fresh copy at every look, so it needs no script put into the page and holds
 * no state between looks: an element is passed back and forth as a reference, a number it keeps
 * in a `data-webship-ref` attribute.
 */
function pageLibrary() {
  const norm = (t) => String(t === null || t === undefined ? '' : t)
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const lower = (t) => norm(t).toLowerCase();
  const all = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function ref(el) {
    if (!el) return 0;
    let id = el.getAttribute('data-webship-ref');
    if (!id) {
      window.__webshipBulmaRef = (window.__webshipBulmaRef || 0) + 1;
      id = String(window.__webshipBulmaRef);
      el.setAttribute('data-webship-ref', id);
    }
    return Number(id);
  }
  function deref(r) {
    return r ? document.querySelector(`[data-webship-ref="${r}"]`) : null;
  }

  /** Drawn on the page: connected, not display none or visibility hidden, with a box. */
  function rendered(el) {
    if (!el || !el.isConnected) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return el.getClientRects().length > 0;
  }

  /** The visible text of an element, without what a style sheet hides. */
  function text(el) {
    return el ? norm(el.innerText !== undefined ? el.innerText : el.textContent) : '';
  }

  /** The text of an element's aria-labelledby, if any. */
  function labelledBy(el) {
    const ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    return norm(ids.map((id) => { const t = document.getElementById(id); return t ? t.textContent : ''; }).join(' '));
  }

  /** Pick the item named `name` among `items` ({ names: [...] }): exactly, without regard to case,
   * then by its start. */
  function pick(items, name) {
    const want = norm(name);
    const wantLow = want.toLowerCase();
    return items.find((i) => i.names.some((n) => norm(n) === want))
      || items.find((i) => i.names.some((n) => lower(n) === wantLow))
      || items.find((i) => i.names.some((n) => lower(n).startsWith(wantLow)))
      || null;
  }

  // Dialogs: Bulma's `.modal`. Named by its aria-labelledby, its card's title, its aria-label.
  function dialogs() {
    return all('.modal').map((el) => {
      const title = el.querySelector('.modal-card-title');
      const names = [labelledBy(el), title ? title.textContent : '', el.getAttribute('aria-label') || '', el.id || ''].map(norm).filter(Boolean);
      return { ref: ref(el), names, kind: 'dialog' };
    });
  }
  function dialogState(el) {
    const active = el.classList.contains('is-active');
    const shown = active && rendered(el);
    return { shown, active, classes: norm(el.className), display: getComputedStyle(el).display, aria: '' };
  }

  // Drop-down menus: Bulma's `.dropdown`, named by the text (or aria-label) of its button; and a
  // menu of the navigation bar, `.navbar-item.has-dropdown`, named by its `.navbar-link`.
  function dropdownParts(el) {
    if (el.classList.contains('dropdown')) {
      return { trigger: el.querySelector('.dropdown-trigger button, .dropdown-trigger a, .dropdown-trigger [role=button]'), menu: el.querySelector('.dropdown-menu') };
    }
    return { trigger: el.querySelector('.navbar-link'), menu: el.querySelector('.navbar-dropdown') };
  }
  function dropdowns() {
    return all('.dropdown, .navbar-item.has-dropdown').map((el) => {
      const { trigger } = dropdownParts(el);
      const names = [trigger ? trigger.textContent : '', trigger ? trigger.getAttribute('aria-label') : '', el.id || ''].map(norm).filter(Boolean);
      return { ref: ref(el), names, kind: 'drop-down menu', hoverable: el.classList.contains('is-hoverable') };
    });
  }
  function dropdownState(el) {
    const { trigger, menu } = dropdownParts(el);
    const menuShown = rendered(menu);
    const aria = trigger ? trigger.getAttribute('aria-expanded') : null;
    // The page's script keeps aria-expanded on the button with the menu; a button without the
    // attribute (a menu opened on hover) is judged by the menu alone.
    const ariaAgrees = aria === null || (aria === 'true') === menuShown;
    return { shown: menuShown && ariaAgrees, menuShown, active: el.classList.contains('is-active'), classes: norm(el.className), aria: aria === null ? '' : aria, ariaAgrees };
  }

  function find(kind, name) {
    const items = kind === 'dialog' ? dialogs() : dropdowns();
    const hit = pick(items, name);
    return { ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0] || '(unnamed)') };
  }
  function state(kind, r) {
    const el = deref(r);
    if (!el) return { gone: true, shown: false };
    return kind === 'dialog' ? dialogState(el) : dropdownState(el);
  }

  /** The visible control that opens a component: for a dialog, a button or link whose data-target,
   * aria-controls or #address names it; for a drop-down menu, its button. */
  function opener(kind, r) {
    const el = deref(r);
    if (!el) return 0;
    if (kind !== 'dialog') { const t = dropdownParts(el).trigger; return t && rendered(t) ? ref(t) : 0; }
    if (!el.id) return 0;
    const id = CSS.escape(el.id);
    const hit = all(`[data-target="${id}"], [aria-controls="${id}"], a[href="#${id}"]`).find((t) => !el.contains(t) && rendered(t));
    return hit ? ref(hit) : 0;
  }

  /** The control that closes a component: a dialog's × (its card head's .delete, its .modal-close),
   * else nothing; a drop-down menu's button. */
  function closer(kind, r) {
    const el = deref(r);
    if (!el) return 0;
    if (kind !== 'dialog') { const t = dropdownParts(el).trigger; return t ? ref(t) : 0; }
    const hit = all('.modal-card-head .delete, .modal-close', el).find(rendered);
    return hit ? ref(hit) : 0;
  }

  /** The items of a drop-down menu: named by their text; active (`is-active`) or disabled
   * (`is-disabled`, `disabled`, `aria-disabled="true"`). */
  function menuItems(r) {
    const el = deref(r);
    if (!el) return [];
    return all('.dropdown-item, .navbar-dropdown .navbar-item', el).filter((i) => i.tagName !== 'HR').map((i) => ({
      ref: ref(i), names: [i.textContent, i.getAttribute('aria-label') || ''].map(norm).filter(Boolean),
      active: i.classList.contains('is-active') || i.getAttribute('aria-current') === 'true' || i.getAttribute('aria-checked') === 'true',
      disabled: i.classList.contains('is-disabled') || i.hasAttribute('disabled') || i.getAttribute('aria-disabled') === 'true',
    }));
  }

  // The navigation bar: `.navbar`, named by its aria-label or the text of its brand.
  function navbars() {
    return all('.navbar').map((el) => {
      const brand = el.querySelector('.navbar-brand');
      const names = [el.getAttribute('aria-label') || '', brand ? brand.textContent : ''].map(norm).filter(Boolean);
      return { ref: ref(el), names };
    });
  }
  function findNavbar(name) {
    const items = navbars();
    if (!name) return { ref: items.length ? items[0].ref : 0, names: items.map((i) => i.names[0] || '(unnamed)') };
    const hit = pick(items, name);
    return { ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0] || '(unnamed)') };
  }
  function navbarState(r) {
    const el = deref(r);
    if (!el) return { gone: true };
    const burger = el.querySelector('.navbar-burger');
    const target = burger && burger.dataset.target ? document.getElementById(burger.dataset.target) : null;
    const menu = target || el.querySelector('.navbar-menu');
    const burgerShown = rendered(burger);
    const menuShown = rendered(menu);
    const aria = burger ? burger.getAttribute('aria-expanded') : null;
    const burgerActive = !!burger && burger.classList.contains('is-active');
    // At a narrow width the menu is shown only with is-active; at a wide one it is always shown.
    const ariaAgrees = !burgerShown || aria === null || (aria === 'true') === menuShown;
    return {
      burger: burger ? ref(burger) : 0, burgerShown, burgerActive, menuShown, aria: aria === null ? '' : aria, ariaAgrees,
      menuActive: !!menu && menu.classList.contains('is-active'), width: window.innerWidth,
    };
  }

  // Tabs: the items of a `.tabs` list, named by the text of their link; the panel of a tab is the
  // element its aria-controls, its data-panel or the #id of its link's address names.
  function tabs() {
    return all('.tabs li').map((li) => {
      const a = li.querySelector('a') || li;
      return { ref: ref(li), names: [a.textContent, a.getAttribute('aria-label') || ''].map(norm).filter(Boolean) };
    });
  }
  function tabPanel(li) {
    const a = li.querySelector('a');
    const id = (a && a.getAttribute('aria-controls')) || li.getAttribute('aria-controls') || li.dataset.panel || li.dataset.target
      || (a && /^#[\w-]+$/.test(a.getAttribute('href') || '') ? a.getAttribute('href').slice(1) : '');
    return id ? document.getElementById(id) : null;
  }
  function tabState(r) {
    const li = deref(r);
    if (!li) return { gone: true };
    const a = li.querySelector('a');
    const panel = tabPanel(li);
    const selected = a ? a.getAttribute('aria-selected') : null;
    return { active: li.classList.contains('is-active') && (selected === null || selected === 'true'), selected: selected === null ? '' : selected, classes: norm(li.className), panel: panel ? ref(panel) : 0, panelShown: rendered(panel), panelText: panel ? text(panel) : '' };
  }
  function activeTabs() {
    return all('.tabs li.is-active').map((li) => text(li));
  }

  // Alerts: Bulma's notifications and messages. The kind is the colour class (`is-success`).
  const KINDS = ['primary', 'link', 'info', 'success', 'warning', 'danger', 'dark', 'light', 'white', 'black'];
  function alertInfo(el) {
    const kind = KINDS.find((k) => el.classList.contains(`is-${k}`)) || '';
    const del = el.querySelector(':scope > .delete, :scope > .message-header > .delete');
    return { ref: ref(el), kind, text: text(el), dismissible: !!del, deleteRef: del ? ref(del) : 0, rendered: rendered(el) };
  }
  function alerts(wanted, kind) {
    const want = lower(wanted);
    return all('.notification, .message').map(alertInfo)
      .filter((a) => a.rendered && a.text.toLowerCase().includes(want) && (!kind || a.kind === kind));
  }
  function allAlerts() {
    return all('.notification, .message').map(alertInfo).filter((a) => a.rendered);
  }

  // Fields: a control named by its label (for/id, a wrapping label, the label of its `.field`) or
  // its aria-label. Bulma draws the states with `is-success` and `is-danger`, on the control (or on
  // the `.select` around a select), and the message as a `.help` in the same `.field`.
  function controls() {
    return all('input:not([type=hidden]):not([type=file]), textarea, select').map((el) => {
      const names = [];
      if (el.id) all(`label[for="${CSS.escape(el.id)}"]`).forEach((l) => names.push(l.textContent));
      const wrap = el.closest('label');
      if (wrap) names.push(wrap.textContent);
      const field = el.closest('.field');
      if (field && !names.length) { const l = field.querySelector('.label'); if (l) names.push(l.textContent); }
      names.push(el.getAttribute('aria-label') || '', el.getAttribute('placeholder') || '', el.getAttribute('name') || '');
      return { ref: ref(el), names: names.map(norm).filter(Boolean) };
    });
  }
  function fieldState(r) {
    const el = deref(r);
    if (!el) return { gone: true };
    const holder = el.tagName === 'SELECT' && el.closest('.select') ? el.closest('.select') : el;
    const field = el.closest('.field');
    const state = holder.classList.contains('is-danger') ? 'invalid' : holder.classList.contains('is-success') ? 'valid' : 'neither';
    const helps = field ? all('.help', field).filter(rendered).map(text) : [];
    return { state, classes: norm(holder.className), helps, ariaInvalid: el.getAttribute('aria-invalid') || '' };
  }
  function invalidFields() {
    return all('.input.is-danger, .textarea.is-danger, .select.is-danger').filter(rendered).map((el) => {
      const c = el.matches('.select') ? el.querySelector('select') : el;
      const info = controls().find((x) => x.ref === ref(c));
      return info ? info.names[0] : norm(el.className);
    });
  }

  // The file input: `.file`, named by its call to action (`.file-label` text) or its input's label.
  function files() {
    return all('.file').map((el) => {
      const input = el.querySelector('input[type=file]');
      const cta = el.querySelector('.file-cta .file-label') || el.querySelector('.file-cta');
      const names = [cta ? cta.textContent : '', input ? input.getAttribute('aria-label') : '', input ? input.name : '', input && input.id ? (all(`label[for="${CSS.escape(input.id)}"]`).map((l) => l.textContent).join(' ')) : ''];
      return { ref: ref(el), input: input ? ref(input) : 0, names: names.map(norm).filter(Boolean) };
    });
  }
  function fileState(r) {
    const el = deref(r);
    if (!el) return { gone: true };
    const nameEl = el.querySelector('.file-name');
    const input = el.querySelector('input[type=file]');
    return { hasName: !!nameEl, name: nameEl ? text(nameEl) : '', chosen: input && input.files ? Array.from(input.files).map((f) => f.name) : [] };
  }

  // Pagination and breadcrumb: `nav.pagination` and `nav.breadcrumb`, named by their aria-label.
  function containers(sel) {
    return all(sel).map((el) => ({ ref: ref(el), names: [el.getAttribute('aria-label') || '', el.id || ''].map(norm).filter(Boolean) }));
  }
  function pagination(r) {
    const el = deref(r);
    if (!el) return null;
    const links = all('.pagination-previous, .pagination-next, .pagination-link', el).map((a) => ({
      names: [a.textContent, a.getAttribute('aria-label') || ''].map(norm).filter(Boolean),
      disabled: a.classList.contains('is-disabled') || a.hasAttribute('disabled') || a.getAttribute('aria-disabled') === 'true',
      current: a.classList.contains('is-current') || a.getAttribute('aria-current') === 'page',
    }));
    const current = links.filter((l) => l.current);
    return { links, current: current.length ? current[0].names[0] : '', currentNames: current.flatMap((l) => l.names) };
  }
  function trail(r) {
    const el = deref(r);
    if (!el) return null;
    const lis = all('li', el);
    const items = lis.map(text);
    const active = lis.filter((li) => li.classList.contains('is-active') || li.querySelector('[aria-current=page]'));
    const current = active.length ? text(active[active.length - 1]) : '';
    return { items, current, currentNames: current ? [current] : [] };
  }

  // Loading: a button, a control or a select with `is-loading`, and Bulma's `.loader`.
  function spinners() {
    return all('.is-loading, .loader').filter(rendered).map((el) => text(el) || norm(el.className));
  }
  function progressBars() {
    return all('progress.progress, progress').map((el) => {
      const names = [el.getAttribute('aria-label') || '', labelledBy(el), el.id || ''];
      if (el.id) all(`label[for="${CSS.escape(el.id)}"]`).forEach((l) => names.push(l.textContent));
      const max = Number(el.getAttribute('max')) || 1;
      const hasValue = el.hasAttribute('value');
      return { ref: ref(el), names: names.map(norm).filter(Boolean), percent: hasValue ? (Number(el.value) / max) * 100 : null };
    });
  }

  /** A point of the viewport outside the element's box that the page itself would receive. */
  function pointOutside(r) {
    const el = deref(r);
    if (!el) return null;
    const inner = el.querySelector('.modal-card, .modal-content') || el;
    const box = inner.getBoundingClientRect();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const candidates = [[w - 8, h - 8], [8, h - 8], [w - 8, Math.round(h / 2)], [8, Math.round(h / 2)], [Math.round(w / 2), h - 8], [w - 8, 8], [8, 8]];
    for (const [x, y] of candidates) {
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) continue;
      const hit = document.elementFromPoint(x, y);
      if (!hit) continue;
      if (el.classList.contains('modal') ? !inner.contains(hit) : !el.contains(hit)) return { x, y };
    }
    return null;
  }

  /** The style sheets the page loads, by their addresses. */
  function styleSheets() {
    return all('link[rel~="stylesheet"][href]').map((l) => l.href);
  }

  return {
    norm, lower, ref, deref, rendered, text, pick, find, state, dialogs, dropdowns, opener, closer, menuItems, findNavbar, navbarState,
    tabs, tabState, activeTabs, alerts, allAlerts, controls, fieldState, invalidFields, files, fileState,
    containers, pagination, trail, spinners, progressBars, pointOutside, styleSheets,
  };
}

const LIBRARY = pageLibrary.toString();

/**
 * The per-assertion wait budget: `minWaitTime.page` from cucumber.js, at least 10 seconds. Kept
 * below webship-js's 45 second step timeout. COMPONENT_WAIT_MS sets it outright (the run of the
 * assertions that must fail uses a short one: each of them waits its whole budget).
 *
 * @param {object} world
 * @returns {number}
 */
function budget(world) {
  const fixed = Number(process.env.COMPONENT_WAIT_MS);
  if (Number.isFinite(fixed) && fixed > 0) return Math.min(fixed, 40000);
  const page = world && world.minWaitTime && world.minWaitTime.page;
  return Math.min(Math.max(page || 0, 10000), 40000);
}

/** The budget of the waits for something the page does by itself: a spinner that goes, a bar that
 * fills (at least 30 seconds). */
function longBudget(world) {
  const fixed = Number(process.env.COMPONENT_WAIT_MS);
  if (Number.isFinite(fixed) && fixed > 0) return Math.min(fixed * 3, 40000);
  return Math.min(Math.max(budget(world), 30000), 40000);
}

/** White space collapsed, typographic quotes made plain: the way the page side compares texts. */
function norm(text) {
  return String(text === null || text === undefined ? '' : text)
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A list for a failure message: `"a", "b"` or `(none)`. */
function listed(values, max) {
  const items = [...new Set((values || []).map(norm).filter(Boolean))];
  const limit = max || 12;
  if (!items.length) return '(none)';
  const shown = items.slice(0, limit).map((v) => `"${v}"`).join(', ');
  return items.length > limit ? `${shown} and ${items.length - limit} more` : shown;
}

/** Shorten a text for a message. */
function excerpt(text, max) {
  const clean = norm(text);
  const limit = max || 160;
  return clean.length > limit ? `${clean.slice(0, limit)}…` : clean;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Run a function of the page side's library: `call(world, 'find', 'dialog', 'New note')`.
 *
 * @returns {Promise<*>}
 */
async function call(world, name, ...args) {
  return world.page.evaluate(([lib, fn, list]) => {
    // eslint-disable-next-line no-new-func
    const L = (new Function(`return (${lib})`))()();
    return L[fn](...list);
  }, [LIBRARY, name, args]);
}

/**
 * Look at the page every 50 ms, from Node (a timer in the page would be counted by webship-js as
 * pending work), until `probe` returns a value with `done: true` or the time is up. The probe runs
 * in the page with `lib` (the page side's library) and `arg`. Returns the last value it gave.
 *
 * @param {object} world
 * @param {Function} probe - (lib, arg) => ({ done, ... }), run in the page.
 * @param {*} arg
 * @param {number} timeout
 * @returns {Promise<object>}
 */
async function poll(world, probe, arg, timeout) {
  const deadline = Date.now() + timeout;
  const source = probe.toString();
  let last = { done: false };
  for (;;) {
    let value;
    try {
      value = await world.page.evaluate(([lib, src, a]) => {
        // eslint-disable-next-line no-new-func
        const L = (new Function(`return (${lib})`))()();
        // eslint-disable-next-line no-new-func
        return (new Function(`return (${src})`))()(L, a);
      }, [LIBRARY, source, arg]);
    } catch (e) {
      value = { done: false, error: e.message };
    }
    if (value && typeof value === 'object') last = value;
    if (last.done || Date.now() >= deadline) return last;
    await sleep(50);
  }
}

/**
 * Let the page's own script answer an action: two frames of the page and a short look until the
 * page stops changing the classes of the component (Bulma's script is synchronous, so this is
 * quick; a page that sets them a little later is given a moment).
 */
async function settle(world) {
  try {
    await world.page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  } catch (e) { /* the page is navigating */ }
  await sleep(50);
}

const KIND_WORDS = { dialog: 'dialog', 'drop-down menu': 'drop-down menu', 'dropdown menu': 'drop-down menu' };

/** The kind of component a word of a step names. */
function kindOf(word) {
  return KIND_WORDS[String(word).toLowerCase().replace(/-?down/, '-down')] || 'dialog';
}

/**
 * Find a dialog or a drop-down menu by its name, waiting for it to be on the page; fails with the
 * names that are there.
 *
 * @returns {Promise<number>} the reference of the component.
 */
async function resolve(world, kind, name) {
  const result = await poll(world, (lib, a) => { const f = lib.find(a.kind, a.name); return { done: !!f.ref, ...f }; }, { kind, name }, budget(world));
  if (result.ref) return result.ref;
  throw failure(world.page, `Expected a ${kind} "${name}" on the page, but there is none.`, {
    found: `the ${kind}s on the page: ${listed(result.names)}`,
    hint: kind === 'dialog'
      ? 'a dialog (a Bulma .modal) is named by its aria-labelledby, its .modal-card-title or its aria-label.'
      : 'a drop-down menu (a Bulma .dropdown, or a .has-dropdown item of the navigation bar) is named by the text of its button.',
  });
}

/** The state of a component, read once. */
async function stateOf(world, kind, ref) {
  return call(world, 'state', kind, ref);
}

/** A state for a failure message. */
function describe(state) {
  if (!state || state.gone) return 'it is no longer on the page';
  const parts = [state.shown ? 'it is shown' : 'it is not shown', `classes "${state.classes}"`];
  if (state.display) parts.push(`display ${state.display}`);
  if (state.aria) parts.push(`aria-expanded "${state.aria}"`);
  return parts.join(', ');
}

/** Wait until a component is shown (want true) or not (want false). */
async function waitShown(world, kind, ref, want, timeout) {
  return poll(world, (lib, a) => { const s = lib.state(a.kind, a.ref); return { done: !!s.shown === a.want, state: s }; }, { kind, ref, want }, timeout);
}

/** A locator of an element the page side holds a reference to. */
function locatorOf(world, ref) {
  return world.page.locator(`[data-webship-ref="${ref}"]`);
}

/** Click an element by its reference, as a person would. */
async function clickRef(world, ref, what) {
  try {
    await locatorOf(world, ref).click({ timeout: budget(world) });
  } catch (e) {
    throw failure(world.page, `Could not click ${what}.`, { found: excerpt(e.message.split('\n')[0], 200), hint: 'it must be visible and enabled, and not covered by another element.' });
  }
  await settle(world);
}

/**
 * Click a control named by what a person reads (its text, its aria-label), among buttons and
 * links, inside the element of `scopeRef` when given.
 */
async function clickNamed(world, name, scopeRef, what) {
  const scope = scopeRef ? locatorOf(world, scopeRef) : world.page;
  const candidates = [
    scope.getByRole('button', { name, exact: true }),
    scope.getByRole('link', { name, exact: true }),
    scope.getByRole('button', { name }),
    scope.getByRole('link', { name }),
  ];
  for (const loc of candidates) {
    const count = await loc.count();
    for (let i = 0; i < count; i += 1) {
      const one = loc.nth(i);
      if (await one.isVisible()) {
        try {
          await one.click({ timeout: budget(world) });
        } catch (e) {
          throw failure(world.page, `Could not click ${what}.`, { found: excerpt(e.message.split('\n')[0], 200), hint: 'it must be visible and enabled, and not covered by another element.' });
        }
        await settle(world);
        return;
      }
    }
  }
  const names = await scope.locator('button:visible, a:visible, [role=button]:visible').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
  throw failure(world.page, `Expected ${what} to click, but there is none.`, {
    found: `the buttons and links there: ${listed(names)}`,
    hint: 'a button or a link is named by its text or its aria-label.',
  });
}

/** Press Escape as a person does, on whatever has the keyboard focus. */
async function pressEscape(world) {
  await world.page.keyboard.press('Escape');
  await settle(world);
}

/** Click the page outside a component (on a dialog's background, beside a menu). */
async function clickOutside(world, kind, ref, name) {
  const point = await call(world, 'pointOutside', ref);
  if (!point) {
    throw failure(world.page, `Could not find a point outside the "${name}" ${kind} to click.`, { hint: 'the component covers the whole window.' });
  }
  await world.page.mouse.click(point.x, point.y);
  await settle(world);
}

/** Find a tab by its label. */
async function resolveTab(world, name) {
  const result = await poll(world, (lib, a) => { const items = lib.tabs(); const hit = lib.pick(items, a.name); return { done: !!hit, ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0]) }; }, { name }, budget(world));
  if (result.ref) return result.ref;
  throw failure(world.page, `Expected a tab "${name}" on the page, but there is none.`, {
    found: `the tabs on the page: ${listed(result.names)}`,
    hint: 'a tab is an item of a Bulma .tabs list, named by the text of its link.',
  });
}

module.exports = {
  resolveTab, budget, longBudget, norm, listed, excerpt, sleep, call, poll, settle, kindOf, resolve, stateOf, describe,
  waitShown, locatorOf, clickRef, clickNamed, pressEscape, clickOutside, failure, pageLibrary,
};
