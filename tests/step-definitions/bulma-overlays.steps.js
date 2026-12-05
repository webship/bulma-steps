'use strict';

// What opens over the page or out of a button: dialogs (Bulma's modal) and drop-down menus (Bulma's
// dropdown, and the menus of its navigation bar). Bulma draws them and the page's own script opens
// and closes them by setting `is-active` (and, on a careful page, `aria-expanded` on a menu's
// button). The steps wait for that class, that ARIA and the style Bulma draws for them, never for a
// fixed time.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./bulma-helpers');

/** Fail unless the component is shown, with what was found. */
async function shownOrFail(world, kind, name, ref, after) {
  const result = await h.waitShown(world, kind, ref, true, h.budget(world));
  if (result.done) return;
  const s = result.state || {};
  throw h.failure(world.page, `Expected the "${name}" ${kind} to be shown ${after}, but ${h.describe(s)}.`, {
    hint: kind === 'dialog'
      ? 'Bulma ships no JavaScript: the page\'s own script opens a dialog by adding is-active to its .modal. Check that the page loads it and that its button targets the dialog (data-target="<the id of the .modal>").'
      : (s.menuShown && !s.ariaAgrees
        ? 'the menu is shown but its button says aria-expanded="false": the page\'s script must set aria-expanded with is-active.'
        : 'Bulma ships no JavaScript: the page\'s own script opens a menu by adding is-active to its .dropdown (a menu with is-hoverable opens on hover).'),
  });
}

/** Fail unless the component is closed, with what was found. */
async function closedOrFail(world, kind, name, ref, after) {
  const result = await h.waitShown(world, kind, ref, false, h.budget(world));
  if (result.done) return;
  throw h.failure(world.page, `Expected the "${name}" ${kind} to be closed ${after}, but ${h.describe(result.state)}.`, {
    hint: kind === 'dialog'
      ? 'the page\'s own script closes a dialog by taking is-active off its .modal (Bulma\'s documentation closes it on its background, its × and the buttons of its card\'s foot, and on Escape). A dialog the page keeps open on purpose: Then the "..." dialog should be shown'
      : 'the page\'s own script closes a menu by taking is-active off its .dropdown; a menu with is-hoverable closes when the pointer leaves it.',
  });
}

/**
 * Open a dialog or a drop-down menu and wait until it is shown: for a dialog, `is-active` on its
 * `.modal` and the dialog drawn; for a menu, its `.dropdown-menu` drawn and its button's
 * `aria-expanded="true"` when the button has the attribute. Without "with the ... button", the step
 * clicks what opens it: for a dialog, the first visible button or link whose `data-target` (or
 * `aria-controls`, or `#address`) names it; for a drop-down menu, the button it is named after. A
 * component that is already shown is left as it is.
 *
 * Example #1: When I open the "New note" dialog
 * Example #2: When I open the "New note" dialog with the "Write a note" button
 * Example #3: When I open the "Tide" drop-down menu
 * Example #4: When we open the "Close the gate?" dialog
 * Example #5: When I open the "Tide" dropdown menu
 */
When(/^(?:I |we )?open the "([^"]*)" (dialog|drop-?down menu)(?: with the "([^"]*)" (button|link))?$/, async function (name, word, trigger, role) { // eslint-disable-line no-unused-vars
  const kind = h.kindOf(word);
  if (trigger) {
    await h.clickNamed(this, trigger, 0, `the "${trigger}" button`);
    const ref = await h.resolve(this, kind, name);
    await shownOrFail(this, kind, name, ref, `after the "${trigger}" button was clicked`);
    return;
  }
  const ref = await h.resolve(this, kind, name);
  if ((await h.stateOf(this, kind, ref)).shown) return;
  const opener = await h.call(this, 'opener', kind, ref);
  if (!opener) {
    throw h.failure(this.page, `Could not open the "${name}" ${kind}: no visible button or link on the page opens it.`, {
      hint: kind === 'dialog'
        ? `name the button that opens it: When I open the "${name}" dialog with the "..." button`
        : 'the button of a drop-down menu is its .dropdown-trigger button.',
    });
  }
  await h.clickRef(this, opener, `the button that opens the "${name}" ${kind}`);
  await shownOrFail(this, kind, name, ref, 'after its button was clicked');
});

/**
 * Close a dialog with its own × (the `.delete` of its card's head, or its `.modal-close`), or a
 * drop-down menu with its button, and wait until it is closed. One that is already closed is left
 * as it is. A dialog with no × is closed with one of its buttons: When I press "..." in the "..."
 * dialog.
 *
 * Example #1: When I close the "New note" dialog
 * Example #2: When I close the "The station map" dialog
 * Example #3: When I close the "Tide" drop-down menu
 * Example #4: When we close the "New note" dialog
 * Example #5: When I close the "Tide" dropdown menu
 */
When(/^(?:I |we )?close the "([^"]*)" (dialog|drop-?down menu)$/, async function (name, word) {
  const kind = h.kindOf(word);
  const ref = await h.resolve(this, kind, name);
  if (!(await h.stateOf(this, kind, ref)).shown) return;
  const closer = await h.call(this, 'closer', kind, ref);
  if (!closer) {
    throw h.failure(this.page, `Could not close the "${name}" ${kind}: it has no close button (no .delete in its card's head, no .modal-close).`, {
      hint: `close it with one of its buttons: When I press "..." in the "${name}" dialog`,
    });
  }
  await h.clickRef(this, closer, `the close button of the "${name}" ${kind}`);
  await closedOrFail(this, kind, name, ref, 'after its close button was clicked');
});

/**
 * Press Escape as a person does, with the keyboard focus where it is (Bulma's documented script
 * listens for Escape on the whole page and moves no focus into a dialog), and let the page answer.
 * The step does not decide whether the component should close: the next step says so (a dialog the
 * page keeps open stays open).
 *
 * Example #1: When I press Escape in the "New note" dialog
 * Example #2: When I press Escape in the "Close the gate?" dialog
 * Example #3: When I press Escape in the "Tide" drop-down menu
 * Example #4: When we press Escape in the "The station map" dialog
 * Example #5: When I press Escape in the "Tide" dropdown menu
 */
When(/^(?:I |we )?press Escape in the "([^"]*)" (dialog|drop-?down menu)$/, async function (name, word) {
  const kind = h.kindOf(word);
  const ref = await h.resolve(this, kind, name);
  const s = await h.stateOf(this, kind, ref);
  if (!s.shown) {
    throw h.failure(this.page, `Could not press Escape in the "${name}" ${kind}: ${h.describe(s)}.`, {
      hint: `open it first: When I open the "${name}" ${kind}`,
    });
  }
  await h.pressEscape(this);
});

/**
 * Click the page outside a dialog (on its background, beside its card) or outside a drop-down menu,
 * at a point of the window the page itself receives, and let the page answer. The next step says
 * whether the component closed (a dialog the page keeps open stays open).
 *
 * Example #1: When I click outside the "New note" dialog
 * Example #2: When I click outside the "Close the gate?" dialog
 * Example #3: When I click outside the "Tide" drop-down menu
 * Example #4: When we click outside the "The station map" dialog
 * Example #5: When I click outside the "Tide" dropdown menu
 */
When(/^(?:I |we )?click outside the "([^"]*)" (dialog|drop-?down menu)$/, async function (name, word) {
  const kind = h.kindOf(word);
  const ref = await h.resolve(this, kind, name);
  const s = await h.stateOf(this, kind, ref);
  if (!s.shown) {
    throw h.failure(this.page, `Could not click outside the "${name}" ${kind}: ${h.describe(s)}.`, {
      hint: `open it first: When I open the "${name}" ${kind}`,
    });
  }
  await h.clickOutside(this, kind, ref, name);
});

/**
 * A dialog or a drop-down menu is shown (with "not": closed). A dialog is shown when its `.modal`
 * has `is-active` and is drawn; a menu when its `.dropdown-menu` is drawn and its button, when it
 * carries `aria-expanded`, says "true" (a menu shown with `aria-expanded="false"` is not shown: a
 * screen reader would announce it closed). Waits for the state.
 *
 * Example #1: Then the "New note" dialog should be shown
 * Example #2: Then the "New note" dialog should not be shown
 * Example #3: Then the "Tide" drop-down menu should be shown
 * Example #4: Then the "Tide" drop-down menu should not be shown
 * Example #5: Then the "Close the gate?" dialog should be shown
 */
Then(/^the "([^"]*)" (dialog|drop-?down menu) should( not)? be shown$/, async function (name, word, not) {
  const kind = h.kindOf(word);
  const ref = await h.resolve(this, kind, name);
  if (not) await closedOrFail(this, kind, name, ref, 'now');
  else await shownOrFail(this, kind, name, ref, 'now');
});

/**
 * A shown dialog or drop-down menu, or the panel of a tab, shows a text (a part of its visible
 * text, compared without regard to letter case, white space and the kind of quote marks); with
 * "not", does not.
 *
 * Example #1: Then the "New note" dialog should show "Write down what you saw today."
 * Example #2: Then the "The station map" dialog should show "the jetty"
 * Example #3: Then the "Tide" drop-down menu should show "Slack water"
 * Example #4: Then the "Weather" tab should show "Forty knots from the south-west."
 * Example #5: Then the "Tides" tab should not show "Forty knots"
 */
Then(/^the "([^"]*)" (dialog|drop-?down menu|tab) should( not)? show "([^"]*)"$/, async function (name, word, not, wanted) {
  if (word === 'tab') {
    const tab = await h.resolveTab(this, name);
    const result = await h.poll(this, (lib, a) => {
      const s = lib.tabState(a.ref);
      const has = s.panelShown && lib.lower(s.panelText).includes(lib.lower(a.wanted));
      return { done: a.not ? !has : has, state: s };
    }, { ref: tab, wanted, not: !!not }, h.budget(this));
    if (result.done) return;
    const s = result.state || {};
    throw h.failure(this.page, `Expected the panel of the "${name}" tab ${not ? 'not ' : ''}to show "${wanted}", but ${!s.panel ? 'the tab names no panel' : !s.panelShown ? 'its panel is hidden' : (not ? 'it does' : 'it does not')}.`, {
      found: s.panel ? `its panel reads "${h.excerpt(s.panelText, 120)}"` : undefined,
      hint: !s.panel ? 'the panel of a tab is the element its link\'s aria-controls (or the li\'s data-panel, or the link\'s #address) names.' : `switch to it first: When I switch to the "${name}" tab`,
    });
  }
  const kind = h.kindOf(word);
  const ref = await h.resolve(this, kind, name);
  const result = await h.poll(this, (lib, a) => {
    const el = lib.deref(a.ref);
    const s = lib.state(a.kind, a.ref);
    const t = el ? lib.text(el) : '';
    const has = s.shown && lib.lower(t).includes(lib.lower(a.wanted));
    return { done: a.not ? !has : has, shown: s.shown, text: t };
  }, { kind, ref, wanted, not: !!not }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected the "${name}" ${kind} ${not ? 'not ' : ''}to show "${wanted}", but ${!result.shown ? 'it is not shown' : (not ? 'it does' : 'it does not')}.`, {
    found: result.shown ? `it reads "${h.excerpt(result.text, 140)}"` : undefined,
    hint: result.shown ? 'the text is a part of what the component shows.' : `open it first: When I open the "${name}" ${kind}`,
  });
});

/**
 * Press a button (or a link) of a shown dialog, named by its text or aria-label: a button of its
 * card's foot, say. The page answers as it does (Bulma's documented script closes the dialog on
 * the buttons of its card's foot); the next step says what happened.
 *
 * Example #1: When I press "Save note" in the "New note" dialog
 * Example #2: When I press "Cancel" in the "New note" dialog
 * Example #3: When I press "Close it" in the "Close the gate?" dialog
 * Example #4: When we press "Leave it open" in the "Close the gate?" dialog
 * Example #5: When I press "close" in the "The station map" dialog
 */
When(/^(?:I |we )?press "([^"]*)" in the "([^"]*)" dialog$/, async function (button, name) {
  const ref = await h.resolve(this, 'dialog', name);
  const s = await h.stateOf(this, 'dialog', ref);
  if (!s.shown) {
    throw h.failure(this.page, `Could not press "${button}" in the "${name}" dialog: ${h.describe(s)}.`, {
      hint: `open it first: When I open the "${name}" dialog`,
    });
  }
  await h.clickNamed(this, button, ref, `the "${button}" button of the "${name}" dialog`);
});

/** The items of a drop-down menu, with the menu found and opened when it is not shown. */
async function openMenuFor(world, name) {
  const ref = await h.resolve(world, 'drop-down menu', name);
  if (!(await h.stateOf(world, 'drop-down menu', ref)).menuShown) {
    const opener = await h.call(world, 'opener', 'drop-down menu', ref);
    if (opener) {
      const hoverable = (await h.call(world, 'dropdowns')).find((d) => d.ref === ref);
      if (hoverable && hoverable.hoverable) await h.locatorOf(world, opener).hover();
      else await h.clickRef(world, opener, `the button of the "${name}" drop-down menu`);
      await h.settle(world);
    }
  }
  return ref;
}

/**
 * Choose an item of a drop-down menu, named by its text: the menu is opened first when it is not
 * shown (with its button; a menu with `is-hoverable` by hovering over it), then the item clicked.
 * A disabled item (`is-disabled`, `disabled` or `aria-disabled="true"`) is not clicked: the step
 * fails, as a person could not choose it.
 *
 * Example #1: When I choose "Neap" from the "Tide" drop-down menu
 * Example #2: When I choose "Slack water" from the "Tide" drop-down menu
 * Example #3: When I choose "Curlew" from the "Birds (on hover)" drop-down menu
 * Example #4: When we choose "Spring" in the "Tide" drop-down menu
 * Example #5: When I choose "Swifts" from the "Birds" dropdown menu
 */
When(/^(?:I |we )?choose "([^"]*)" (?:from|in) the "([^"]*)" drop-?down menu$/, async function (item, name) {
  const ref = await openMenuFor(this, name);
  const items = await h.call(this, 'menuItems', ref);
  const hit = await h.call(this, 'pick', items, item);
  if (!hit) {
    throw h.failure(this.page, `Expected an item "${item}" in the "${name}" drop-down menu, but there is none.`, {
      found: `its items: ${h.listed(items.map((i) => i.names[0]))}`,
      hint: 'an item is named by its text.',
    });
  }
  if (hit.disabled) {
    throw h.failure(this.page, `Could not choose "${item}" from the "${name}" drop-down menu: the item is disabled.`, {
      hint: `check it with: Then "${item}" should be disabled in the "${name}" drop-down menu`,
    });
  }
  await h.clickRef(this, hit.ref, `the item "${item}" of the "${name}" drop-down menu`);
});

/**
 * An item of a drop-down menu is active (`is-active`) or disabled (`is-disabled`, `disabled`,
 * `aria-disabled="true"`); with "not", it is not. The menu need not be open.
 *
 * Example #1: Then "Spring" should be active in the "Tide" drop-down menu
 * Example #2: Then "Neap" should not be active in the "Tide" drop-down menu
 * Example #3: Then "King tide" should be disabled in the "Tide" drop-down menu
 * Example #4: Then "Neap" should not be disabled in the "Tide" drop-down menu
 * Example #5: Then "Neap" should be active in the "Tide" dropdown menu
 */
Then(/^"([^"]*)" should( not)? be (active|disabled) in the "([^"]*)" drop-?down menu$/, async function (item, not, wanted, name) {
  const ref = await h.resolve(this, 'drop-down menu', name);
  const result = await h.poll(this, (lib, a) => {
    const items = lib.menuItems(a.ref);
    const hit = lib.pick(items, a.item);
    return { done: !!hit && hit[a.wanted] === !a.not, hit, items: items.map((i) => i.names[0]) };
  }, { ref, item, wanted, not: !!not }, h.budget(this));
  if (result.done) return;
  if (!result.hit) {
    throw h.failure(this.page, `Expected an item "${item}" in the "${name}" drop-down menu, but there is none.`, {
      found: `its items: ${h.listed(result.items)}`,
      hint: 'an item is named by its text.',
    });
  }
  throw h.failure(this.page, `Expected "${item}" ${not ? 'not ' : ''}to be ${wanted} in the "${name}" drop-down menu, but it is ${result.hit[wanted] ? '' : 'not '}${wanted}.`, {
    hint: wanted === 'active' ? 'an active item has the class is-active.' : 'a disabled item has the class is-disabled, the attribute disabled or aria-disabled="true".',
  });
});

/**
 * Move the pointer over a button or a link, named by its text or aria-label, and let the page
 * answer: a drop-down menu with `is-hoverable`, or a menu of the navigation bar, opens on hover.
 *
 * Example #1: When I hover over the "Birds (on hover)" button
 * Example #2: When I hover over the "Birds" link
 * Example #3: When we hover over the "Tide" button
 * Example #4: When I hover over the "Tide tables" link
 * Example #5: When I hover over the "Birds (on hover)" link
 */
When(/^(?:I |we )?hover over the "([^"]*)" (button|link)$/, async function (name, role) {
  let loc = this.page.getByRole(role, { name, exact: true });
  if (!(await loc.count())) loc = this.page.getByRole(role, { name });
  if (!(await loc.count())) loc = this.page.locator(role === 'link' ? 'a, .navbar-link' : 'button, .button').filter({ hasText: name });
  const count = await loc.count();
  for (let i = 0; i < count; i += 1) {
    if (await loc.nth(i).isVisible()) {
      await loc.nth(i).hover();
      await h.settle(this);
      return;
    }
  }
  throw h.failure(this.page, `Expected a ${role} "${name}" to hover over, but there is none shown.`, {
    hint: `a ${role} is named by its text or its aria-label.`,
  });
});

/**
 * No dialog (no `.modal` with `is-active` drawn) or no drop-down menu is shown on the page.
 *
 * Example #1: Then no dialog should be shown
 * Example #2: Then no drop-down menu should be shown
 * Example #3: And no dialog should be shown
 * Example #4: Then no dropdown menu should be shown
 * Example #5: But no dialog should be shown
 */
Then(/^no (dialog|drop-?down menu) should be shown$/, async function (word) {
  const kind = h.kindOf(word);
  const result = await h.poll(this, (lib, a) => {
    const items = a.kind === 'dialog' ? lib.dialogs() : lib.dropdowns();
    const shown = items.filter((i) => lib.state(a.kind, i.ref).shown).map((i) => i.names[0] || '(unnamed)');
    return { done: shown.length === 0, shown };
  }, { kind }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected no ${kind} to be shown, but ${h.listed(result.shown)} ${result.shown.length > 1 ? 'are' : 'is'}.`, {
    hint: `close it first: When I close the "${result.shown[0]}" ${kind}`,
  });
});
