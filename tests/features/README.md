# Features

Reference features for the demo site of this repository (`demo-site/`, a page for every
component, with the markup of Bulma's documentation and a small script of the page that sets its
classes). Copy a feature into your project and replace the pages, names and texts with those of
your site: a dialog's title, a menu's button, a tab's label.

| Feature | Covers |
| --- | --- |
| `dialogs` | Opening a dialog with its button, by another step or with a named button, closing it with its ×, a button of its card's foot, Escape, a click on its background, a dialog named by its aria-label, a dialog the page keeps open on a click outside. |
| `menus` | Drop-down menus: opening and closing with the button, a choice that changes the page and closes the menu, active and disabled items, Escape and a click outside, a menu that opens on hover, the menu of the navigation bar. |
| `navigation-bar` | The navigation bar at a narrow width (its burger, expanded and collapsed) and at a wide one (no burger, the menu shown), two bars on one page. |
| `tabs` | Tabs and the panel of each, a tab named without regard to case. |
| `alerts` | Notifications of each colour, dismissing one, a message dismissed with the delete button of its header. |
| `validation` | Valid and invalid fields with their help lines, the count of invalid fields, the file input's name after a file is chosen. |
| `content` | Pagination (its current page, its disabled and enabled links) and breadcrumbs (the current page, the trail). |
| `loading` | A loading button and a progress bar during an upload. |
| `page` | Bulma's style sheet of each version, read from its banner; an accessibility audit of a page and of an open dialog (`@v1`). |

`@v1` marks a scenario that holds on Bulma 1.0 only, `@v09` one for the 0.9 pages only; the default
run of `cucumber.js` leaves out `@v09`, the 0.9 lane (`npm run test:v09`) leaves out `@v1`. A run
leaves the site as it found it: the demo site is static, and every change a scenario makes lives in
its own browser.
