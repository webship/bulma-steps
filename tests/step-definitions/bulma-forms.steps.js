'use strict';

// The states Bulma draws on a form: a field shown as valid (`is-success`) or invalid (`is-danger`)
// with its help line, and the file input that shows the name of the chosen file in its `.file-name`
// (set by the page's own script: Bulma ships none).

const { Then } = require('@cucumber/cucumber');
const h = require('./bulma-helpers');

async function resolveField(world, label) {
  const result = await h.poll(world, (lib, a) => { const items = lib.controls(); const hit = lib.pick(items, a.label); return { done: !!hit, ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0]) }; }, { label }, h.budget(world));
  if (result.ref) return result.ref;
  throw h.failure(world.page, `Expected a field labelled "${label}" on the page, but there is none.`, {
    found: `the fields on the page: ${h.listed(result.names)}`,
    hint: 'a field is named by its label (a <label for>, the .label of its .field) or its aria-label.',
  });
}

/**
 * A field is shown as valid or invalid: Bulma's `is-success` or `is-danger` on its input, textarea
 * or the `.select` around its select. A field with neither is neither valid nor invalid. Waits for
 * the state (a page that checks a field as it is typed in).
 *
 * Example #1: Then the "Email" field should be shown as invalid
 * Example #2: Then the "Observer" field should be shown as valid
 * Example #3: Then the "email" field should be shown as invalid
 * Example #4: And the "Observer" field should be shown as valid
 * Example #5: Then the "Email" field should be shown as invalid
 */
Then(/^the "([^"]*)" field should be shown as (valid|invalid)$/, async function (label, wanted) {
  const ref = await resolveField(this, label);
  const result = await h.poll(this, (lib, a) => { const s = lib.fieldState(a.ref); return { done: s.state === a.wanted, s }; }, { ref, wanted }, h.budget(this));
  if (result.done) return;
  const s = result.s || {};
  throw h.failure(this.page, `Expected the "${label}" field to be shown as ${wanted}, but it is shown as ${s.state === 'neither' ? 'neither valid nor invalid' : s.state}.`, {
    found: `its classes "${s.classes}"`,
    hint: 'Bulma shows a valid field with the class is-success and an invalid one with is-danger (on the .select around a select).',
  });
});

/**
 * A field shows a message: the text (a part of it) of a `.help` line in its `.field`.
 *
 * Example #1: Then the "Email" field should show the message "This email is not valid."
 * Example #2: Then the "Observer" field should show the message "This name is free."
 * Example #3: Then the "Email" field should show the feedback "not valid"
 * Example #4: And the "Observer" field should show the message "free"
 * Example #5: Then the "email" field should show the message "This email is not valid."
 */
Then(/^the "([^"]*)" field should show the (?:message|feedback) "([^"]*)"$/, async function (label, text) {
  const ref = await resolveField(this, label);
  const result = await h.poll(this, (lib, a) => { const s = lib.fieldState(a.ref); return { done: s.helps.some((t) => lib.lower(t).includes(lib.lower(a.text))), s }; }, { ref, text }, h.budget(this));
  if (result.done) return;
  const helps = (result.s && result.s.helps) || [];
  throw h.failure(this.page, `Expected the "${label}" field to show the message "${text}", but it shows ${helps.length ? 'another' : 'none'}.`, {
    found: `its messages: ${h.listed(helps)}`,
    hint: 'the message of a field is a .help line in its .field.',
  });
});

/**
 * A number of fields (or none) are shown as invalid on the page: inputs, textareas and selects
 * with `is-danger`.
 *
 * Example #1: Then 1 field should be shown as invalid
 * Example #2: Then no fields should be shown as invalid
 * Example #3: Then 2 fields should be shown as invalid
 * Example #4: Then no field should be shown as invalid
 * Example #5: And 1 field should be shown as invalid
 */
Then(/^(\d+|no) fields? should be shown as invalid$/, async function (count) {
  const want = count === 'no' ? 0 : Number(count);
  const result = await h.poll(this, (lib, a) => { const f = lib.invalidFields(); return { done: f.length === a.want, f }; }, { want }, h.budget(this));
  if (result.done) return;
  throw h.failure(this.page, `Expected ${want === 0 ? 'no' : want} field${want === 1 ? '' : 's'} to be shown as invalid, but ${result.f.length} ${result.f.length === 1 ? 'is' : 'are'}.`, {
    found: `the invalid fields: ${h.listed(result.f)}`,
    hint: 'an invalid field has the class is-danger.',
  });
});

/**
 * A file input shows the name of the chosen file: the text of the `.file-name` of a Bulma `.file`,
 * named by its call to action (the text of its `.file-label`) or its input's label. Bulma shows
 * the name only when the page's own script writes it there; choose the file first with
 * webship-js's own upload step.
 *
 * Example #1: Then the "Survey report" file field should show the file name "winter-survey.pdf"
 * Example #2: Then the "Survey report" file field should show the file name "No file chosen"
 * Example #3: And the "Survey report" file field should show the file name "winter-survey.pdf"
 * Example #4: Then the "survey report" file field should show the file name "winter-survey.pdf"
 * Example #5: Then the "report" file field should show the file name "winter-survey.pdf"
 */
Then(/^the "([^"]*)" file field should show the file name "([^"]*)"$/, async function (label, wanted) {
  const found = await h.poll(this, (lib, a) => { const items = lib.files(); const hit = lib.pick(items, a.label); return { done: !!hit, ref: hit ? hit.ref : 0, names: items.map((i) => i.names[0]) }; }, { label }, h.budget(this));
  if (!found.ref) {
    throw h.failure(this.page, `Expected a file field "${label}" on the page, but there is none.`, {
      found: `the file fields on the page: ${h.listed(found.names)}`,
      hint: 'a file field is a Bulma .file, named by the text of its .file-label or its input\'s label.',
    });
  }
  const result = await h.poll(this, (lib, a) => { const s = lib.fileState(a.ref); return { done: s.hasName && lib.norm(s.name) === lib.norm(a.wanted), s }; }, { ref: found.ref, wanted }, h.budget(this));
  if (result.done) return;
  const s = result.s || {};
  if (!s.hasName) {
    throw h.failure(this.page, `Expected the "${label}" file field to show the file name "${wanted}", but it has no .file-name.`, {
      hint: 'Bulma shows the name of the file in a .file-name inside the .file (with the class has-name on it).',
    });
  }
  throw h.failure(this.page, `Expected the "${label}" file field to show the file name "${wanted}", but it shows "${s.name}".`, {
    found: `the file chosen in its input: ${h.listed(s.chosen)}`,
    hint: s.chosen && s.chosen.length ? 'a file is chosen but its name is not shown: the page\'s own script writes it into the .file-name on the input\'s change event.' : 'choose the file first, with webship-js\'s upload step.',
  });
});
