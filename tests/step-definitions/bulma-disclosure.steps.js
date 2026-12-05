'use strict';

// What a page shows and hides in place: the navigation bar behind its burger at a narrow width, and
// tabs with their panels. Bulma hides the menu of its navigation bar on a touch-sized screen until
// `is-active` is on it; the page's own script toggles that class on the burger and the menu (and
// should keep `aria-expanded` on the burger). A tab is the item of a `.tabs` list with `is-active`;
// its panel is the page's own.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./bulma-helpers');

function label(name) {
  return name ? `the "${name}" navigation bar` : 'the navigation bar';
}

async function resolveNavbar(world, name) {
  const result = await h.poll(world, (lib, a) => { const f = lib.findNavbar(a.name); return { done: !!f.ref, ...f }; }, { name: name || '' }, h.budget(world));
  if (result.ref) return result.ref;
  throw h.failure(world.page, `Expected ${name ? `a navigation bar "${name}"` : 'a navigation bar'} on the page, but there is none.`, {
    found: `the navigation bars on the page: ${h.listed(result.names)}`,
    hint: 'a navigation bar (a Bulma .navbar) is named by its aria-label or the text of its brand.',
  });
}

function describeBar(s) {
  return `its menu is ${s.menuShown ? 'shown' : 'hidden'}, its burger ${s.burgerShown ? `is shown${s.burgerActive ? ' and active' : ''}` : 'is hidden'}${s.aria ? ` with aria-expanded "${s.aria}"` : ''}, at a width of ${s.width} pixels`;
}

/**
 * Expand or collapse a navigation bar with its burger (its toggle button, shown at a narrow width)
 * and wait until its menu is shown or hidden, with the burger's `is-active` and `aria-expanded` in
 * step. A bar already in that state is left as it is. At a wide width the burger is hidden and the
 * menu always shown: the step fails, saying so. Without a name, the first navigation bar.
 *
 * Example #1: When I expand the navigation bar
 * Example #2: When I collapse the navigation bar
 * Example #3: When I expand the "Station tools" navigation bar
 * Example #4: When we collapse the "Station tools" navigation bar
 * Example #5: When I expand the "Main navigation" navigation bar
 */
When(/^(?:I |we )?(expand|collapse) the (?:"([^"]*)" )?navigation bar$/, async function (action, name) {
  const ref = await resolveNavbar(this, name);
  const s = await h.call(this, 'navbarState', ref);
  const want = action === 'expand';
  if (!s.burgerShown) {
    throw h.failure(this.page, `Could not ${action} ${label(name)}: its toggle button is hidden (${describeBar(s)}).`, {
      hint: 'Bulma shows the burger and hides the menu below 1024 pixels: make the window narrower first: When I set the viewport to the "xs" breakpoint',
    });
  }
  if (s.menuShown === want && s.ariaAgrees) return;
  await h.clickRef(this, s.burger, `the toggle button of ${label(name)}`);
  const result = await h.poll(this, (lib, a) => { const t = lib.navbarState(a.ref); return { done: t.menuShown === a.want && t.ariaAgrees, state: t }; }, { ref, want }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected ${label(name)} to be ${want ? 'expanded' : 'collapsed'} after its toggle button was clicked, but ${describeBar(result.state)}.`, {
    hint: result.state.menuShown === want
      ? 'the menu moved, but the burger\'s aria-expanded did not: the page\'s script must set aria-expanded with is-active.'
      : 'Bulma ships no JavaScript: the page\'s own script toggles is-active on the burger and on the menu its data-target names.',
  });
});

/**
 * A navigation bar is expanded (its menu shown) or collapsed (its menu hidden behind the burger).
 * When the burger is shown and carries `aria-expanded`, it must agree: a menu shown under a burger
 * that says "false" is neither. Without a name, the first navigation bar.
 *
 * Example #1: Then the navigation bar should be collapsed
 * Example #2: Then the navigation bar should be expanded
 * Example #3: Then the "Station tools" navigation bar should be collapsed
 * Example #4: Then the "Station tools" navigation bar should be expanded
 * Example #5: Then the "Main navigation" navigation bar should be expanded
 */
Then(/^the (?:"([^"]*)" )?navigation bar should be (expanded|collapsed)$/, async function (name, wanted) {
  const ref = await resolveNavbar(this, name);
  const want = wanted === 'expanded';
  const result = await h.poll(this, (lib, a) => { const t = lib.navbarState(a.ref); return { done: t.menuShown === a.want && t.ariaAgrees, state: t }; }, { ref, want }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected ${label(name)} to be ${wanted}, but ${describeBar(result.state)}.`, {
    hint: result.state.menuShown === want
      ? 'the burger\'s aria-expanded disagrees with the menu: the page\'s script must set it with is-active.'
      : (want ? `expand it first: When I expand ${label(name)}` : 'at a wide width the menu is always shown: make the window narrower first (When I set the viewport to the "xs" breakpoint).'),
  });
});

/**
 * A navigation bar shows its toggle button (Bulma's burger, below 1024 pixels), or with "not" does
 * not (a wide window). Without a name, the first navigation bar.
 *
 * Example #1: Then the navigation bar should show its toggle button
 * Example #2: Then the navigation bar should not show its toggle button
 * Example #3: Then the "Station tools" navigation bar should show its toggle button
 * Example #4: Then the "Station tools" navigation bar should not show its toggle button
 * Example #5: Then the "Main navigation" navigation bar should show its toggle button
 */
Then(/^the (?:"([^"]*)" )?navigation bar should( not)? show its toggle button$/, async function (name, not) {
  const ref = await resolveNavbar(this, name);
  const result = await h.poll(this, (lib, a) => { const t = lib.navbarState(a.ref); return { done: t.burgerShown === !a.not, state: t }; }, { ref, not: !!not }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected ${label(name)} ${not ? 'not ' : ''}to show its toggle button, but ${result.state.burger ? describeBar(result.state) : 'it has no .navbar-burger'}.`, {
    hint: 'Bulma shows the burger below 1024 pixels and hides it from there up.',
  });
});

/**
 * Switch to a tab, named by its label: click its link and wait until its item has `is-active` (and
 * its link `aria-selected="true"` when it carries the attribute) and its panel, when it names one,
 * is shown.
 *
 * Example #1: When I switch to the "Weather" tab
 * Example #2: When I switch to the "Birds" tab
 * Example #3: When I switch to the "Tides" tab
 * Example #4: When we switch to the "Weather" tab
 * Example #5: When I switch to the "birds" tab
 */
When(/^(?:I |we )?switch to the "([^"]*)" tab$/, async function (name) {
  const ref = await h.resolveTab(this, name);
  const link = await this.page.evaluate((r) => { const li = document.querySelector(`[data-webship-ref="${r}"]`); const a = li && (li.querySelector('a') || li); if (!a) return 0; if (!a.getAttribute('data-webship-ref')) { window.__webshipBulmaRef = (window.__webshipBulmaRef || 0) + 1; a.setAttribute('data-webship-ref', String(window.__webshipBulmaRef)); } return Number(a.getAttribute('data-webship-ref')); }, ref);
  await h.clickRef(this, link, `the "${name}" tab`);
  const result = await h.poll(this, (lib, a) => { const s = lib.tabState(a.ref); return { done: s.active && (!s.panel || s.panelShown), state: s }; }, { ref }, h.budget(this));
  if (result.done) return;
  const s = result.state || {};
  throw h.failure(this.page, `Expected the "${name}" tab to be active after it was clicked, but ${s.active ? 'its panel is hidden' : `it is not (classes "${s.classes}"${s.selected ? `, aria-selected "${s.selected}"` : ''})`}.`, {
    found: `the active tabs: ${h.listed(await h.call(this, 'activeTabs'))}`,
    hint: 'Bulma ships no JavaScript: the page\'s own script moves is-active to the clicked tab\'s li and shows its panel.',
  });
});

/**
 * A tab is active (its item has `is-active`, and its link `aria-selected="true"` when it carries
 * the attribute), or with "not" is not.
 *
 * Example #1: Then the "Tides" tab should be active
 * Example #2: Then the "Weather" tab should not be active
 * Example #3: Then the "Birds" tab should be active
 * Example #4: Then the "Tides" tab should not be active
 * Example #5: Then the "Weather" tab should be active
 */
Then(/^the "([^"]*)" tab should( not)? be active$/, async function (name, not) {
  const ref = await h.resolveTab(this, name);
  const result = await h.poll(this, (lib, a) => { const s = lib.tabState(a.ref); return { done: s.active === !a.not, state: s }; }, { ref, not: !!not }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected the "${name}" tab ${not ? 'not ' : ''}to be active, but it is ${result.state.active ? '' : 'not '}active.`, {
    found: `the active tabs: ${h.listed(await h.call(this, 'activeTabs'))}`,
    hint: not ? 'switch to another tab first.' : `switch to it first: When I switch to the "${name}" tab`,
  });
});
