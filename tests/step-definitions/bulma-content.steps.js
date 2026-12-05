'use strict';

// What a page reads as: the current page of a pagination and of a breadcrumb, a pagination's
// disabled links, a breadcrumb's trail, and the Bulma style sheet the page loads (with its version).

const { Then } = require('@cucumber/cucumber');
const h = require('./bulma-helpers');

function label(noun, name) {
  return name ? `the "${name}" ${noun}` : `the ${noun}`;
}

async function resolveContainer(world, noun, name) {
  const sel = noun === 'pagination' ? '.pagination' : '.breadcrumb';
  const result = await h.poll(world, (lib, a) => {
    const items = lib.containers(a.sel);
    const hit = a.name ? lib.pick(items, a.name) : items[0];
    return { done: !!hit, ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0] || '(unnamed)') };
  }, { sel, name: name || '' }, h.budget(world));
  if (result.ref) return result.ref;
  throw h.failure(world.page, `Expected ${name ? `a ${noun} "${name}"` : `a ${noun}`} on the page, but there is none.`, {
    found: `the ${noun}s on the page: ${h.listed(result.names)}`,
    hint: `a ${noun} is a Bulma ${sel} (a <nav>), named by its aria-label.`,
  });
}

/**
 * The current page of a pagination (its link with `is-current`, or `aria-current="page"`) or of a
 * breadcrumb (its item with `is-active`) is the one named. Without a name, the first pagination or
 * breadcrumb on the page.
 *
 * Example #1: Then the current page of the pagination should be "1"
 * Example #2: Then the current page of the "Notes pages" pagination should be "1"
 * Example #3: Then the current page of the breadcrumb should be "Winter"
 * Example #4: Then the current page of the "Where you are" breadcrumb should be "Winter"
 * Example #5: Then the current page of the "Notes pages" pagination should be "Page 1"
 */
Then(/^the current page of the (?:"([^"]*)" )?(pagination|breadcrumb) should be "([^"]*)"$/, async function (name, noun, wanted) {
  const ref = await resolveContainer(this, noun, name);
  const result = await h.poll(this, (lib, a) => {
    const info = a.noun === 'pagination' ? lib.pagination(a.ref) : lib.trail(a.ref);
    const names = info ? info.currentNames : [];
    return { done: names.some((n) => lib.lower(n) === lib.lower(a.wanted)), info };
  }, { ref, noun, wanted }, h.budget(this));
  if (result.done) return;
  const info = result.info || {};
  throw h.failure(this.page, `Expected the current page of ${label(noun, name)} to be "${wanted}", but it is ${info.current ? `"${info.current}"` : 'none'}.`, {
    found: noun === 'pagination' ? `its links: ${h.listed((info.links || []).map((l) => l.names[0]))}` : `its trail: ${(info.items || []).join(' > ') || '(empty)'}`,
    hint: noun === 'pagination' ? 'the current page is the .pagination-link with the class is-current (aria-current="page").' : 'the current page is the item with the class is-active (aria-current="page" on its link).',
  });
});

/**
 * A link of a pagination is disabled (Bulma's `is-disabled`, the attribute `disabled`, or
 * `aria-disabled="true"`), or with "not" can be followed. A link is named by its text or its
 * aria-label ("Previous", "Next page", "2"); the start of a name is enough. Without a name, the
 * first pagination on the page.
 *
 * Example #1: Then the "Previous" link of the pagination should be disabled
 * Example #2: Then the "Next" link of the pagination should not be disabled
 * Example #3: Then the "Previous" link of the "Notes pages" pagination should be disabled
 * Example #4: Then the "Next page" link of the "Notes pages" pagination should not be disabled
 * Example #5: Then the "2" link of the "Notes pages" pagination should not be disabled
 */
Then(/^the "([^"]*)" link of the (?:"([^"]*)" )?pagination should( not)? be disabled$/, async function (link, name, not) {
  const ref = await resolveContainer(this, 'pagination', name);
  const info = await h.call(this, 'pagination', ref);
  const links = (info && info.links) || [];
  const hit = await h.call(this, 'pick', links, link);
  if (!hit) {
    throw h.failure(this.page, `Expected a link "${link}" in ${label('pagination', name)}, but there is none.`, {
      found: `its links: ${h.listed(links.map((l) => l.names[0]))}`,
      hint: 'a link is named by its text or its aria-label.',
    });
  }
  if (hit.disabled === !not) return;
  throw h.failure(this.page, `Expected the "${link}" link of ${label('pagination', name)} ${not ? 'not ' : ''}to be disabled, but it is ${hit.disabled ? '' : 'not '}disabled.`, {
    hint: 'a disabled link has Bulma\'s class is-disabled (or the attribute disabled, or aria-disabled="true").',
  });
});

/**
 * A breadcrumb reads as a trail of items, from the first to the current page, with any of ">",
 * "/", "›" or "»" between them in the step (Bulma draws its own divider with the style sheet).
 * Without a name, the first breadcrumb on the page.
 *
 * Example #1: Then the breadcrumb should read "Station > Notes > Winter"
 * Example #2: Then the "Where you are" breadcrumb should read "Station > Notes > Winter"
 * Example #3: Then the breadcrumb should read "Station / Notes / Winter"
 * Example #4: Then the "Where you are" breadcrumb should read "Station › Notes › Winter"
 * Example #5: Then the breadcrumb should read "Station » Notes » Winter"
 */
Then(/^the (?:"([^"]*)" )?breadcrumb should read "([^"]*)"$/, async function (name, trailText) {
  const ref = await resolveContainer(this, 'breadcrumb', name);
  const wanted = trailText.split(/\s*[>/›»]\s*/).map((s) => h.norm(s)).filter(Boolean);
  const result = await h.poll(this, (lib, a) => {
    const info = lib.trail(a.ref);
    const items = info ? info.items.map((s) => lib.lower(s)) : [];
    const done = items.length === a.wanted.length && items.every((s, i) => s === a.wanted[i].toLowerCase());
    return { done, items: info ? info.items : [] };
  }, { ref, wanted }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected ${label('breadcrumb', name)} to read "${wanted.join(' > ')}", but it reads "${result.items.join(' > ')}".`, {
    hint: 'write the items in order, from the first to the current page, with ">" between them.',
  });
});

// The banner Bulma's build puts at the top of its style sheet: `/*! bulma.io v1.0.4 | MIT License
// | github.com/jgthms/bulma */`.
const BANNER = /\/\*!\s*bulma\.io\s+v(\d+\.\d+\.\d+[\w.-]*)/i;

/**
 * The page loads Bulma's style sheet, read from the address of each `<link rel="stylesheet">` the
 * page has (the file the browser loads, not a copy of it): the one whose banner names bulma.io.
 * With a version ("1.0" or "1.0.4"), the banner's version starts with it. Fails with a hint when
 * the page loads a style sheet that looks like Bulma (its address says "bulma") but whose banner
 * was stripped by a build, since the version cannot be read then.
 *
 * Example #1: Then the page should use the style sheet
 * Example #2: Then the page should use the style sheet at version "1.0"
 * Example #3: Then the page should use the style sheet at version "1.0.4"
 * Example #4: Then the page should use the style sheet at version "0.9"
 * Example #5: And the page should use the style sheet at version "0.9.4"
 */
Then(/^the page should use the style sheet(?: at version "([^"]*)")?$/, async function (version) {
  const hrefs = await h.call(this, 'styleSheets');
  const read = [];
  for (const href of hrefs) {
    let head = '';
    let status = 0;
    try {
      const response = await this.page.request.get(href, { timeout: h.budget(this) });
      status = response.status();
      head = status < 400 ? (await response.text()).slice(0, 2000) : '';
    } catch (e) {
      status = -1;
    }
    const m = head.match(BANNER);
    read.push({ href, status, version: m ? m[1] : '', looksLikeBulma: /bulma/i.test(href) });
  }
  const bulma = read.filter((r) => r.version);
  const found = `the style sheets of the page: ${read.map((r) => `${r.href} (${r.version ? `bulma.io v${r.version}` : r.status > 0 && r.status < 400 ? 'no Bulma banner' : `not loaded: ${r.status === -1 ? 'no answer' : `HTTP ${r.status}`}`})`).join('; ') || '(none)'}`;
  if (!bulma.length) {
    const stripped = read.find((r) => r.looksLikeBulma && r.status > 0 && r.status < 400);
    throw h.failure(this.page, stripped
      ? `Expected the page to use Bulma's style sheet${version ? ` at version "${version}"` : ''}, but the banner of ${stripped.href} was stripped, so its version cannot be read.`
      : `Expected the page to use Bulma's style sheet${version ? ` at version "${version}"` : ''}, but none of its style sheets carries Bulma's banner.`, {
      found,
      hint: stripped
        ? 'Bulma\'s own build begins its style sheet with "/*! bulma.io v<version> ..."; a build that strips comments (or bundles Bulma into another file) loses it: keep the /*! comments in the build (most minifiers keep them by default).'
        : 'a page loads Bulma with <link rel="stylesheet" href=".../bulma.min.css">; a theme that bundles it into its own style sheet needs to keep Bulma\'s /*! banner.',
    });
  }
  if (!version) return;
  const want = String(version).replace(/^v/i, '');
  if (bulma.some((r) => r.version === want || r.version.startsWith(`${want}.`))) return;
  throw h.failure(this.page, `Expected the page to use Bulma's style sheet at version "${version}", but it uses ${h.listed(bulma.map((r) => r.version))}.`, {
    found,
    hint: 'the version is the one in the banner of the style sheet the page loads; "1.0" matches 1.0.4.',
  });
});
