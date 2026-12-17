<p align="center"><img src="https://raw.githubusercontent.com/webship/bulma-steps/2.0.x/assets/logo.svg" alt="Bulma logo" width="96"></p>

# bulma-steps

<!-- links:start -->
**Links:** [npm](https://www.npmjs.com/package/@webship-js/bulma-steps) · [GitHub](https://github.com/webship/bulma-steps) · [Issues](https://github.com/webship/bulma-steps/issues) · [Releases](https://github.com/webship/bulma-steps/releases) · [Docs](https://webship.co/docs/webship-js/2.0.x/bulma-step-definitions) · [Webship-js](https://webship.co/docs/webship-js/2.0.x)
<!-- links:end -->

Cucumber step definitions for the components of any site that uses Bulma, for
[webship-js](https://webship.co/docs/webship-js/2.0.x), a BDD browser
automation harness built on Playwright and Cucumber-js.

`@webship-js/bulma-steps` works on any site whose theme is built on Bulma 1.0,
whatever its CMS or framework, and on 0.9 wherever the same step holds (many
older themes use it): dialogs (modals), drop-down menus, the navigation bar
that hides its menu behind its burger on a narrow screen, tabs, notifications
and messages, the states of form fields and their help lines, the file input,
pagination, breadcrumbs, loading buttons and progress bars.

Bulma is a style sheet: it ships no JavaScript, sends no events and animates
none of these components. A page that uses its dialogs, menus, burger or tabs
carries a small script of its own that sets their classes (`is-active`) and, on
a careful page, their ARIA (`aria-expanded` on a burger or a menu's button);
Bulma's documentation gives that script for the burger, the modal and the
notification's delete button. So every step reads what that script leaves on
the page: the class, the ARIA, and the style Bulma draws for them (a dialog is
`display: none` until `is-active` makes it `flex`). It waits for them, never
for a fixed time, and when they disagree it says so: a menu drawn open under a
button that says `aria-expanded="false"` is not shown, since a screen reader
would announce it closed.

No step phrase names the framework: a scenario reads `When I open the "New
note" dialog`, `When I choose "Neap" from the "Tide" drop-down menu` and `Then
the navigation bar should be collapsed`.

CI serves the pack's demo site (`demo-site/`, small pages with Bulma's own
style sheet and a page script in the style of its documentation) with DDEV on
the runner and runs the whole suite against its Bulma 1.0 pages twice, then
the assertions that must fail, then the same against its 0.9 pages; see
[`.github/workflows/test.yml`](.github/workflows/test.yml).

## The versions

The latest Bulma is 1.0.4, and 1.0 is the only minor of the 1.x line, so the
previous minor CI runs against is 0.9 (0.9.4, the last release before the 1.0
rewrite to CSS variables). The demo serves both: 1.0.4 at its root, 0.9.4
under `/0.9/`. A step that holds on one version only is tagged in the features
(`@v1`, `@v09`); the steps themselves read the same classes on both.

## Phrases shared with the other component packs

This pack speaks the same phrases as the packs for Bootstrap, UIkit, Material
UI and Headless UI (`When I open the "..." dialog`, `Then the "..." tab should
be active`, `When I dismiss the alert "..."`, `Then the navigation bar should
be expanded` ...): a feature written for a dialog reads the same whatever draws
it. So **a project loads only one of these packs**, the one of the framework
its site uses; two of them in the same `cucumber.js` make those steps
ambiguous. The pack goes beside the platform's own (the Drupal, WordPress,
Joomla ... step packs): none of its phrases is shared with them.

29 of its 31 steps are of that shared family; the other two are Bulma's own,
in neutral words: `Then the "..." file field should show the file name "..."`
and `Then the page should use the style sheet at version "..."`. The family
steps a component of Bulma has no use for are left out (side panels, carousels,
tooltips and popovers, panels and accordions, a notification that hides by
itself, list items, badges, the components script), and so is a step on the
keyboard focus inside a dialog: Bulma's documented modal script moves no focus
(it stays on the button that opened the dialog), and the demo keeps that
script as the documentation gives it rather than adding focus handling to pass
a check. A page that moves the focus itself is checked with webship-js's own
`Then the focused element should match "..."`.

## From nothing to a green run

What the machine needs: git, Node.js 24 or later with npm, and Docker with
[DDEV](https://ddev.com) for the demo site (or no container at all: `npx
http-server` serves the same pages).

**1. A site.** Any site that uses the components works (step 5 points the suite
at it). To start, use the demo site of this repository: static pages, one per
component, with Bulma 1.0.4 (and the same pages on 0.9.4 under `/0.9/`). Start
it with DDEV:

```bash
git clone https://github.com/webship/bulma-steps.git
cd bulma-steps/demo-site
ddev start
```

The site answers at `http://bulma-steps-demo.ddev.site`. Without DDEV, from the
`bulma-steps` folder, `npx --yes http-server@14.1.1 demo-site -p 8080 -s`
serves it at `http://127.0.0.1:8080`; leave it running in its own terminal.

In the [Webship Workspace](https://github.com/webship/workspace), its Bulma
plugin serves the same demo site in a container instead, in a sites folder of
the workspace (`dev/` here; `test/`, `sandboxes/` and `demos/` work the same),
on DDEV or with `--runtime docker`, `podman` or `kubernetes`:

```bash
bash core/scripts/plugins.sh --require bulma --with-needs
bash core/scripts/plugins.sh --activate bulma --with-needs
bash core/scripts/plugins.sh --install bulma
bash dev/cmd-bulma-project.sh bulmasite --install
```

That site answers at `https://bulmasite.ddev.site` (`--bulma 0.9` serves the
0.9 pages there instead). Neither site has accounts: the steps need none.

**2. A test project**, in another folder:

```bash
mkdir bulma-tests && cd bulma-tests
npm init -y
npm install --save-dev webship-js @webship-js/bulma-steps
npx init-webship-js
```

`npx init-webship-js` writes `cucumber.js`, `playwright.config.ts`, the
`tests/` folders with a first feature and the `npm test` scripts, and installs
Chromium. npm usually runs it already when it installs webship-js; a second run
changes nothing.

**3. `cucumber.js`.** Replace the file with the wiring of the pack: the step
files of webship-js and of the pack, the tags that keep the lanes of this
repository out of a normal run, and the address of the site. The suite needs no
account.

```javascript
module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: [
      'node_modules/webship-js/tests/step-definitions/**/*.js',
      'node_modules/@webship-js/bulma-steps/tests/step-definitions/*.js',
      'tests/step-definitions/**/*.js',
    ],
    paths: ['tests/features/**/*.feature'],
    // Work in progress, the assertions that must fail, and the scenarios of the 0.9 pages only
    // stay out of a normal run (for the 0.9 pages: 'not @wip and not @must-fail and not @v1').
    tags: 'not @wip and not @must-fail and not @v09',
    format: ['@cucumber/pretty-formatter', 'json:tests/reports/cucumber_report.json'],
    worldParameters: {
      launchUrl: process.env.LAUNCH_URL || 'http://bulma-steps-demo.ddev.site',
      // Browser errors are reported, not failed: the demo site raises none.
      javascript: { mode: 'warn', levels: ['error'] },
      // The waits webship-js adds around each page, scenario and step (milliseconds).
      minWaitTime: { page: 3000, before_scenario: 0, after_scenario: 0, before_step: 0, after_step: 0 },
    },
  },
};
```

**4. A first feature**, `tests/features/first-run.feature`:

```gherkin
Feature: First run
  Scenario: A dialog opens, shows its text and closes
    Given I am on "/modal.html"
    When I open the "New note" dialog
    Then the "New note" dialog should show "Write down what you saw today."
    When I close the "New note" dialog
    Then no dialog should be shown

  Scenario: The burger opens the menu on a narrow screen
    Given I am on "/navbar.html"
    When I set the viewport to the "xs" breakpoint
    Then the navigation bar should be collapsed
    When I expand the navigation bar
    Then the navigation bar should be expanded
```

**5. Run it.** Set `LAUNCH_URL` to the address of the site:
`http://bulma-steps-demo.ddev.site` for the demo started with DDEV,
`http://127.0.0.1:8080` for the one `npx http-server` serves, and
`https://bulmasite.ddev.site` for the Workspace's.

```bash
LAUNCH_URL=http://bulma-steps-demo.ddev.site npm test
```

A green first run prints every step, then the summary (the starter feature of
`npx init-webship-js` and the two scenarios above, passed) and the HTML report
it wrote.

From there, copy the features of [`tests/features/`](tests/features/) (they
also ship in the package, under
`node_modules/@webship-js/bulma-steps/tests/features/`): together they use
every step of the pack, against the pages of the demo site.

### On a site of your own

The steps read the components' standard markup, so the features of your site
name its own components: the titles of its dialogs, the buttons of its menus,
the labels of its tabs. Point `LAUNCH_URL` at the site and write them from what
its pages show. A dialog or a menu that never opens on a page whose style is
right means the page's script is missing: Bulma has none of its own. `Then the
page should use the style sheet at version "1.0"` says which Bulma the page
loads.

In the Webship Workspace, any project with a testing setup takes the pack
beside its platform's own:

```bash
bash dev/cmd-tools-testing.sh mysite --add-steps bulma
```

### What the suite tests

The features of this repository run every step of the pack against the demo
site, in CI on every change: dialogs (opened with their button, by another step
or with a named button, closed with their ×, a button of their card's foot,
Escape and a click on their background, a dialog named by its `aria-label`, a
dialog the page keeps open on a click outside), drop-down menus (opened and
closed with their button, a choice that changes the page, active and disabled
items, Escape and a click outside, a menu that opens on hover, the menu of the
navigation bar), the navigation bar at a narrow and a wide width (its burger,
two bars on one page), tabs and their panels, notifications and messages
(each colour, dismissing one, a message's delete button in its header), valid
and invalid fields with their help lines, the file input's name, pagination,
breadcrumbs, a loading button and a progress bar during an upload, Bulma's
style sheet of each version; and an accessibility audit of a page and of an
open dialog (on 1.0: the default colours of 0.9 fail the contrast rule). The
0.9 lane runs the same features against the 0.9 pages.

Not tested: Bulma's components without a state a script sets (cards, levels,
media objects, the menu, panels, columns), and its colour themes and dark mode
(the steps read classes and ARIA, not colours).

## Requirements

- Node.js 24 or later
- A webship-js 2.0 test project (webship-js 2.0.20 or later)
- A site that uses Bulma 1.0 (or 0.9), with the script of the page that sets
  its components' classes

## Install

```bash
npm install --save-dev webship-js @webship-js/bulma-steps
```

Then add its steps to `cucumber.js`, after those of webship-js, as in [From nothing to a green run](#from-nothing-to-a-green-run).

In the [Webship Workspace](https://webship.co/docs/webship-workspace/1.0.x) (container-based, DDEV by default), the [`@webship.co/workspace-bulma`](https://webship.co/docs/webship-workspace/1.0.x/plugins/bulma) plugin builds a site and wires this pack into its tests: see [its Install section](https://github.com/webship/workspace-bulma#install).

## Quick start

1. Add the step files to the `require` list of your webship-js `cucumber.js`,
   after webship-js's own:

   ```javascript
   require: [
     'node_modules/webship-js/tests/step-definitions/**/*.js',
     'node_modules/@webship-js/bulma-steps/tests/step-definitions/*.js',
     'tests/step-definitions/**/*.js',
   ],
   ```

2. Point `launchUrl` at the site:

   ```javascript
   worldParameters: {
     launchUrl: process.env.LAUNCH_URL || 'https://your-site.example.com',
   },
   ```

3. Write a feature from what your pages show:

```gherkin
Feature: The account menu
  Scenario: The account menu leads to the profile
    Given I am on "/"
    When I choose "Profile" from the "Account" drop-down menu
    Then I should be on "/user/profile"
```

Run `npx cucumber-js --dry-run` once: it reports any undefined or ambiguous
step before a browser opens.

## Users and roles

None: the sites this covers have no sign-in, so no account is needed.

## Test users

None. The demo site is static and has no sign-in; the steps need no account on
any site (log in with your platform's own step pack when a page needs it).
`cucumber.js` lists no accounts and no scenario signs in:

```json
{}
```

## What is included

| File | Steps | Covers |
| --- | --- | --- |
| `bulma-overlays.steps.js` | 11 | Dialogs and drop-down menus: open (with their own button or a named one), close, Escape, a click outside, shown or not, what they show (and the panel of a tab), a button pressed in a dialog, an item chosen from a menu, the active and disabled items of a menu, the pointer over a button, none of a kind shown. |
| `bulma-disclosure.steps.js` | 5 | The navigation bar (expand, collapse, its state, its burger), tabs (switch to one, active or not). |
| `bulma-feedback.steps.js` | 7 | Alerts (Bulma's notifications and messages: of a colour, dismissed, dismissible), loading spinners (shown, gone), progress bars (at a value, reaching one). |
| `bulma-forms.steps.js` | 4 | A field shown as valid or invalid, the help line under it, how many fields are invalid, the file input's name. |
| `bulma-content.steps.js` | 4 | The current page of a pagination or a breadcrumb, the disabled links of a pagination, a breadcrumb's trail, and Bulma's style sheet the page loads. |
| `bulma-helpers.js` | | Shared plumbing for the files above and for your own steps: the wait budgets, the poll on the page, the page side (finding a component by the name a person reads and reading its class, ARIA and drawn state), clicks, Escape, a click outside, the failure messages. It registers no step. |

Text, links, buttons, the plain filling of fields, file uploads, the keyboard,
the viewport and the accessibility audit are webship-js's own steps (`I should
see "..."`, `I press "..."`, `I fill in "..." with "..."`, `I attach the file
"..." to "..."`, `I set the viewport to the "xs" breakpoint`, `the page should
have no serious accessibility violations`): this pack adds only the
components, their states and their waits.

## How the steps find things and wait

- **By what a person reads.** A dialog by its title (its `aria-labelledby`, its
  `.modal-card-title`) or its `aria-label`, a drop-down menu by the text of its
  button (a menu of the navigation bar by its `.navbar-link`), a navigation bar
  by its `aria-label` or its brand, a tab by its label, an alert by a part of
  its text, a field by its label, a file input by its call to action (its
  `.file-label`), a pagination or a breadcrumb by the `aria-label` of its
  `nav`, a progress bar by its `aria-label`, its label or its id. A name
  matches exactly, then without regard to case, then by its start.
- **On the page's own classes and ARIA, and what Bulma draws.** A dialog is
  shown when its `.modal` has `is-active` and is drawn; a menu when its
  `.dropdown-menu` is drawn and its button, when it carries `aria-expanded`,
  says `"true"`; a navigation bar is expanded when its menu is drawn, with the
  burger's `aria-expanded` in step; a tab is active when its item has
  `is-active` (and its link `aria-selected="true"` when it carries the
  attribute), and its panel is the element its `aria-controls`, its item's
  `data-panel` or its link's `#address` names. A field is valid or invalid by
  `is-success` or `is-danger`, a link of a pagination is disabled by
  `is-disabled`, `disabled` or `aria-disabled="true"`, something loads while
  an element has `is-loading`.
- **Actions let the page answer.** `When I press Escape in ...` presses Escape
  as a person does, with the focus where it is (Bulma's documented script
  listens on the whole page), and `When I click outside ...` clicks a point of
  the window the page itself receives (a dialog's background, beside a menu);
  the next step says whether the component closed, so a dialog the page keeps
  open is checked the same way.
- **No fixed sleeps.** A step waits at most `minWaitTime.page` (at least 10
  seconds); a spinner and a progress bar at most 30. `Then I should see a
  loading spinner` waits for an `is-loading` element (or a `.loader`) to
  appear, and its "not" form for all of them to go.
- **A loading state the click's own wait swallows.** webship-js's `When I press
  "..."` lets the page settle after the click, and waits for the page's pending
  timeouts. A page whose whole loading runs on a chain of short timeouts can be
  done before the next step looks: the demo's upload keeps its button loading
  for about eight seconds, with the progress bar driven by the page's own
  interval timer, as a real upload would. The page is looked at
  every 50 milliseconds from Node.js, never with a timer of the page (webship-js
  counts those as pending work), and nothing is put into the page before its
  own scripts.
- **The style sheet's version comes from the file the page loads.** `Then the
  page should use the style sheet at version "..."` fetches each style sheet
  the page links and reads Bulma's banner at its top (`/*! bulma.io v1.0.4
  ...`). A build that strips that comment (or bundles Bulma into another file
  without it) makes the version unreadable: the step fails with a hint to keep
  `/*!` comments.
- **Failures say what was found.** `Expected the "Tide" drop-down menu to be
  shown now, but it is not shown, classes "dropdown is-active", aria-expanded
  "false".` with a hint on where to look.

## Steps

One example of each step; the JSDoc block above each definition holds five.

### `bulma-overlays.steps.js` (11)

- `When I open the "New note" dialog`
- `When I close the "Tide" drop-down menu`
- `When I press Escape in the "New note" dialog`
- `When I click outside the "Close the gate?" dialog`
- `Then the "New note" dialog should be shown`
- `Then the "Weather" tab should show "Forty knots from the south-west."`
- `When I press "Save note" in the "New note" dialog`
- `When I choose "Neap" from the "Tide" drop-down menu`
- `Then "King tide" should be disabled in the "Tide" drop-down menu`
- `When I hover over the "Birds (on hover)" button`
- `Then no dialog should be shown`

### `bulma-disclosure.steps.js` (5)

- `When I expand the navigation bar`
- `Then the "Station tools" navigation bar should be collapsed`
- `Then the navigation bar should show its toggle button`
- `When I switch to the "Weather" tab`
- `Then the "Tides" tab should be active`

### `bulma-feedback.steps.js` (7)

- `Then I should see a success alert "The tide gauge is back online."`
- `When I dismiss the alert "Storm warning"`
- `Then the alert "The next survey is on Monday." should not be dismissible`
- `Then I should see a loading spinner`
- `When I wait for the loading spinner to disappear`
- `Then the "Upload" progress bar should be at 0%`
- `Then the "Upload" progress bar should reach 100%`

### `bulma-forms.steps.js` (4)

- `Then the "Email" field should be shown as invalid`
- `Then the "Email" field should show the message "This email is not valid."`
- `Then 1 field should be shown as invalid`
- `Then the "Survey report" file field should show the file name "winter-survey.pdf"`

### `bulma-content.steps.js` (4)

- `Then the current page of the "Notes pages" pagination should be "1"`
- `Then the "Previous" link of the pagination should be disabled`
- `Then the breadcrumb should read "Station > Notes > Winter"`
- `Then the page should use the style sheet at version "1.0"`

## Testing this package

```bash
npm install
npm run demo:serve &       # the demo site at http://127.0.0.1:8080 (or: cd demo-site && ddev start)
npm run test:examples      # the examples and the features against the step patterns
npm run test:paths         # a feature or a scenario named on the command line runs alone
npx cucumber-js --dry-run  # no undefined and no ambiguous step
LAUNCH_URL=http://127.0.0.1:8080 npm test              # the suite, against the 1.0 pages
LAUNCH_URL=http://127.0.0.1:8080 npm run test:v09      # the suite, against the 0.9 pages
LAUNCH_URL=http://127.0.0.1:8080 npm run test:must-fail   # assertions that must fail, each with its message
```

`tests/must-fail/` holds scenarios that assert something that is not true on the
demo site. `npm run test:must-fail` runs them and checks that each one fails at
its last step, with the message it announces and a hint: a step that cannot
fail proves nothing. It runs them with a wait of 3 seconds
(`COMPONENT_WAIT_MS`), since each of them waits its whole budget;
`MUST_FAIL_TAGS="@must-fail and not @v1"` runs them against the 0.9 pages. Two
pages of the demo exist only for them: `mistakes.html` (a menu drawn open whose
button says `aria-expanded="false"`) and `no-banner.html` (a style sheet named
like Bulma's whose banner is gone).

`LAUNCH_URL` points the suite at another site; `npx cucumber-js
tests/features/dialogs.feature` runs one feature and `npx cucumber-js
tests/features/dialogs.feature:<line>` one scenario (the line of its
`Scenario:`); `FEATURES` runs a subset too
(`FEATURES=tests/features/dialogs.feature npm test`); `CUCUMBER_TAGS=@critical`
runs the smoke lane; `HEADLESS=false` shows the browser.

The suite leaves the site as it found it: the demo site is static, and every
change a scenario makes lives in its own browser.

## The demo site

[`demo-site/`](demo-site/) is a set of static pages, one per component, with
made-up notes of a made-up field station: the markup of Bulma's documentation
for each component, with texts of their own so that every component has a name
a person can read, and one script, [`demo-site/js/demo.js`](demo-site/js/demo.js),
in the style of the documentation. Its parts for the navbar burger, the modal
and the notification's delete button are the ones Bulma's documentation gives
(with `aria-expanded` kept on the burger); the drop-down menu, the tabs, the
message's delete button, the file input's name and the upload are small ones
in the same style, since the documentation gives none. Each page loads Bulma's
own compiled style sheet, kept unchanged in `demo-site/vendor/bulma-1.0.4/` and
`demo-site/0.9/vendor/bulma-0.9.4/`.

- Bulma is released under the
  [MIT licence](https://github.com/jgthms/bulma/blob/main/LICENSE), copyright
  Jeremy Thomas; its compiled style sheets are in this repository with their
  `LICENSE` beside them. The snippets of its documentation the demo's markup
  and script follow are part of the same repository, under the same licence.

## How the steps were written

Every component a step touches was opened in a real browser first, on both
versions, and its classes, ARIA and drawn style were read before and after each
action: what the page's script changes, what Bulma draws for it (a modal is
`display: none`, then `flex`; the burger is `flex` on 1.0 and `block` on 0.9),
where the keyboard focus goes (nowhere: Bulma's script moves none), and that
nothing animates. The steps were written from that, and are proven on Bulma
1.0.4 and 0.9.4 (the demo site), in English, with Chromium.

## Sponsor

Webship-js, its step packs, Webship Workspace and its plugins are free and open source. If they help your team, please [sponsor Webship](https://webship.co/sponsor). Sponsorship keeps them working with every new release of the platforms they test.

## License

MIT

## Logo

The Bulma logo in this README comes from Simple Icons 16.37.0, filled with the colour the set lists for the brand; the set is CC0-1.0. The Bulma name and logo are trademarks of their owner; this pack is not affiliated with or endorsed by them.
