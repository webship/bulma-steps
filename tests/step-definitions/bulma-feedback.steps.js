'use strict';

// What a page tells a person: alerts (Bulma's notifications and messages, of a colour, with a
// delete button or not), loading buttons and loaders, and progress bars. Bulma's delete button
// does nothing by itself: the page's own script takes the notification off the page.

const { When, Then } = require('@cucumber/cucumber');
const h = require('./bulma-helpers');

const kindWord = (word) => (word === 'error' ? 'danger' : word);

function allFound(all) {
  return `the alerts on the page: ${(all || []).map((a) => `${a.kind || 'plain'}: "${h.excerpt(a.text, 70)}"`).join('; ') || '(none)'}`;
}

/**
 * An alert is shown with a text (a part of it, compared without regard to letter case, white space
 * and the kind of quote marks): a Bulma notification or message, of a colour when one is named
 * (its class is-<colour>: primary, link, info, success, warning, danger or error, dark, light,
 * white, black). With "not", no such alert is shown. An alert the page adds after a click is
 * waited for.
 *
 * Example #1: Then I should see the alert "The tide gauge is back online."
 * Example #2: Then I should see a success alert "The tide gauge is back online."
 * Example #3: Then I should see the warning alert "A gale is expected tonight"
 * Example #4: Then I should not see the success alert "The tide gauge"
 * Example #5: Then we should see an error alert "The anemometer has stopped."
 */
Then(/^(?:I |we )?should( not)? see (?:the|an?) (?:(primary|link|success|danger|error|warning|info|light|dark|white|black) )?alert "([^"]*)"$/, async function (not, word, text) {
  const kind = word ? kindWord(word) : '';
  const result = await h.poll(this, (lib, a) => {
    const hits = lib.alerts(a.text, a.kind);
    return { done: a.not ? hits.length === 0 : hits.length > 0, all: lib.allAlerts() };
  }, { text, kind, not: !!not }, h.budget(this));
  if (result.done) return;
  const what = `${kind ? `${kind} ` : ''}alert "${text}"`;
  throw h.failure(this.page, not ? `Expected no ${what}, but it is shown.` : `Expected a ${what}, but there is none.`, {
    found: allFound(result.all),
    hint: not ? `dismiss it first: When I dismiss the alert "${text}"` : 'the text is a part of the alert\'s text (a .notification, or a .message with its header); the kind is its colour (its class is-<colour>).',
  });
});

/**
 * Dismiss an alert with its delete button (the `.delete` of a notification, or of a message's
 * header) and wait until it is gone from the page or no longer drawn.
 *
 * Example #1: When I dismiss the alert "The tide gauge is back online."
 * Example #2: When I dismiss the alert "Storm warning"
 * Example #3: When I dismiss the alert "The anemometer has stopped."
 * Example #4: When we dismiss the alert "A gale is expected tonight"
 * Example #5: When I dismiss the alert "The tide gauge"
 */
When(/^(?:I |we )?dismiss the alert "([^"]*)"$/, async function (text) {
  const found = await h.poll(this, (lib, a) => { const hit = lib.alerts(a.text, '')[0]; return { done: !!hit, alert: hit || null, all: lib.allAlerts() }; }, { text }, h.budget(this));
  if (!found.done) {
    throw h.failure(this.page, `Expected an alert "${text}" to dismiss, but there is none.`, { found: allFound(found.all), hint: 'the text is a part of the alert\'s text.' });
  }
  if (!found.alert.dismissible) {
    throw h.failure(this.page, `Could not dismiss the alert "${text}": it has no delete button.`, { hint: `check it with: Then the alert "${text}" should not be dismissible` });
  }
  await h.clickRef(this, found.alert.deleteRef, `the delete button of the alert "${text}"`);
  const gone = await h.poll(this, (lib, a) => { const el = lib.deref(a.ref); return { done: !el || !lib.rendered(el) }; }, { ref: found.alert.ref }, h.budget(this));
  if (gone.done) return;
  throw h.failure(this.page, `Expected the alert "${text}" to be gone after its delete button was clicked, but it is still on the page.`, {
    hint: 'Bulma ships no JavaScript: the page\'s own script takes the notification off the page when its .delete is clicked (Bulma\'s documentation gives that script).',
  });
});

/**
 * An alert has a delete button (a `.delete` in the notification, or in the message's header), or
 * with "not" has none.
 *
 * Example #1: Then the alert "The tide gauge is back online." should be dismissible
 * Example #2: Then the alert "The next survey is on Monday." should not be dismissible
 * Example #3: Then the alert "Storm warning" should be dismissible
 * Example #4: Then the alert "The anemometer has stopped." should be dismissible
 * Example #5: Then the alert "The next survey" should not be dismissible
 */
Then(/^the alert "([^"]*)" should( not)? be dismissible$/, async function (text, not) {
  const found = await h.poll(this, (lib, a) => { const hit = lib.alerts(a.text, '')[0]; return { done: !!hit, alert: hit || null, all: lib.allAlerts() }; }, { text }, h.budget(this));
  if (!found.done) {
    throw h.failure(this.page, `Expected an alert "${text}", but there is none.`, { found: allFound(found.all), hint: 'the text is a part of the alert\'s text.' });
  }
  if (found.alert.dismissible === !not) return;
  throw h.failure(this.page, `Expected the alert "${text}" ${not ? 'not ' : ''}to be dismissible, but it ${found.alert.dismissible ? 'has a' : 'has no'} delete button.`, {
    hint: 'a dismissible notification carries a button with the class delete (a message, in its header).',
  });
});

/**
 * Something is loading (with "not": nothing is): a button, a control or a select with Bulma's
 * `is-loading`, or a `.loader`, drawn on the page. Web-first: the step waits for one to appear (with
 * "not", for all of them to go), up to the pack's budget (`minWaitTime.page`, at least 10 seconds),
 * never for a fixed time. A loading state shorter than the settle webship-js's own click allows the
 * page (it waits for the page's pending timeouts) can be over before this step looks: a page's real
 * work lasts longer than that.
 *
 * Example #1: Then I should see a loading spinner
 * Example #2: Then I should not see a loading spinner
 * Example #3: Then we should see a loading spinner
 * Example #4: And I should see a loading spinner
 * Example #5: Then we should not see a loading spinner
 */
Then(/^(?:I |we )?should( not)? see a loading spinner$/, async function (not) {
  const result = await h.poll(this, (lib, a) => { const s = lib.spinners(); return { done: a.not ? s.length === 0 : s.length > 0, s }; }, { not: !!not }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, not ? `Expected no loading spinner, but ${h.listed(result.s)} ${result.s.length > 1 ? 'are' : 'is'} loading.` : 'Expected a loading spinner, but nothing is loading.', {
    hint: not ? 'wait for it first: When I wait for the loading spinner to disappear' : 'a loading spinner is an element with Bulma\'s is-loading (a button, a control) or a .loader.',
  });
});

/**
 * Wait until no loading spinner is drawn (no `is-loading`, no `.loader`), for at most 30 seconds.
 *
 * Example #1: When I wait for the loading spinner to disappear
 * Example #2: When I wait for the loading spinners to disappear
 * Example #3: When we wait for the loading spinner to disappear
 * Example #4: And I wait for the loading spinner to disappear
 * Example #5: When we wait for the loading spinners to disappear
 */
When(/^(?:I |we )?wait for the loading spinners? to disappear$/, async function () {
  const result = await h.poll(this, (lib) => { const s = lib.spinners(); return { done: s.length === 0, s }; }, null, h.longBudget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected the loading spinners to disappear, but ${h.listed(result.s)} ${result.s.length > 1 ? 'are' : 'is'} still loading.`, {
    hint: 'the page\'s own script takes is-loading off when the work is done.',
  });
});

async function resolveBar(world, name) {
  const result = await h.poll(world, (lib, a) => {
    const bars = lib.progressBars();
    const hit = a.name ? lib.pick(bars, a.name) : bars[0];
    return { done: !!hit, ref: hit ? hit.ref : 0, names: bars.map((b) => b.names[0] || '(unnamed)') };
  }, { name: name || '' }, h.budget(world));
  if (result.ref) return result.ref;
  throw h.failure(world.page, `Expected ${name ? `a progress bar "${name}"` : 'a progress bar'} on the page, but there is none.`, {
    found: `the progress bars on the page: ${h.listed(result.names)}`,
    hint: 'a progress bar is a <progress> (Bulma\'s .progress), named by its aria-label, its label or its id.',
  });
}

async function barAt(world, name, value, timeout, verb) {
  const ref = await resolveBar(world, name);
  const want = Number(value);
  const result = await h.poll(world, (lib, a) => {
    const bar = lib.progressBars().find((b) => b.ref === a.ref);
    const p = bar ? bar.percent : null;
    return { done: p !== null && (a.reach ? p >= a.want - 0.5 : Math.abs(p - a.want) < 0.5), p };
  }, { ref, want, reach: verb === 'reach' }, timeout);
  if (result.done) return;
  const what = name ? `the "${name}" progress bar` : 'the progress bar';
  throw h.failure(world.page, `Expected ${what} to ${verb} ${value}%, but it is ${result.p === null || result.p === undefined ? 'indeterminate (no value)' : `at ${Math.round(result.p * 10) / 10}%`}.`, {
    hint: 'the value is the bar\'s value over its max (a <progress> without a value is indeterminate).',
  });
}

/**
 * A progress bar is at a value now (its value over its max, in percent): a `<progress>`, Bulma's
 * `.progress`. Without a name, the first one.
 *
 * Example #1: Then the progress bar should be at 0%
 * Example #2: Then the "Upload" progress bar should be at 100%
 * Example #3: Then the "Upload" progress bar should be at 0%
 * Example #4: Then the progress bar should be at 100%
 * Example #5: Then the "upload" progress bar should be at 0%
 */
Then(/^the (?:"([^"]*)" )?progress bar should be at (\d+(?:\.\d+)?)%$/, async function (name, value) {
  await barAt(this, name, value, h.budget(this), 'be at');
});

/**
 * A progress bar reaches a value (that value or more), waiting for at most 30 seconds (an upload
 * that fills it step by step). Without a name, the first one.
 *
 * Example #1: Then the progress bar should reach 100%
 * Example #2: Then the "Upload" progress bar should reach 100%
 * Example #3: Then the "Upload" progress bar should reach 60%
 * Example #4: And the progress bar should reach 100%
 * Example #5: Then the "upload" progress bar should reach 100%
 */
Then(/^the (?:"([^"]*)" )?progress bar should reach (\d+(?:\.\d+)?)%$/, async function (name, value) {
  await barAt(this, name, value, h.longBudget(this), 'reach');
});
