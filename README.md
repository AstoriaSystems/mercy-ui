# Mercy UI

CSS design system for data-heavy business applications: lists, records, forms, dashboards and admin tools.

[![CI](https://github.com/AstoriaSystems/mercy-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/AstoriaSystems/mercy-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Demo](https://www.astoria.systems/en/mercy-ui) · [Components](docs/components.md) · [Changelog](CHANGELOG.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-dark.png">
  <img src="docs/images/dashboard-light.png" alt="Dashboard with key figures and charts, built with Mercy UI">
</picture>

## Features

- Plain CSS with optional ES modules for behaviour and charts, no runtime dependencies
- Type definitions included
- More than 70 components: forms, tables, charts, calendar, Kanban, Gantt, navigation, dialogs and feedback
- Line, area, column and bar charts with limits, tooltips, keyboard support and a data table
- Five themes with four accent colours, including chart colours checked for colour vision deficiency: `light`, `soft`, `warm`, `dim`, `dark`
- Two densities, three corner styles and four sizes, larger targets on touch devices
- Text contrast of at least 4.5:1 in all themes, checked in CI
- Keyboard support, `prefers-reduced-motion`, `forced-colors` and print styles
- All values available as CSS custom properties and as `tokens.json`

## Installation

Download `mercy-ui.zip` from the [latest release](https://github.com/AstoriaSystems/mercy-ui/releases/latest), or install from GitHub:

```sh
npm install github:AstoriaSystems/mercy-ui
```

```js
import '@astoriasystems/mercy-ui/mercy.css';
```

The package is not published on npm yet.

## Usage

Add the class `mc` to the root element of your application.

```html
<link rel="stylesheet" href="mercy.css" />

<body class="mc">
  <button type="button" class="mc-button mc-button--primary">Save order</button>
</body>
```

See [docs/components.md](docs/components.md) for the markup of each component. Complete pages are in [`examples`](examples): [dashboard](examples/dashboard.html), [list and record](examples/orders.html), [planning](examples/planning.html) and [sign in](examples/login.html).

### Appearance

Without an attribute, Mercy UI uses `light` or `dark` depending on the system setting. The attributes can be set on any element, all of them on the same one.

```html
<html data-mc-theme="warm" data-mc-accent="blue" data-mc-scale="110"></html>
```

| Attribute         | Values                                                     |
| ----------------- | ---------------------------------------------------------- |
| `data-mc-theme`   | `light`, `soft`, `warm`, `dim`, `dark`                     |
| `data-mc-accent`  | `blue`, `violet`, `graphite`, without the attribute petrol |
| `data-mc-radius`  | `none`, `round`                                            |
| `data-mc-density` | `comfortable` for larger rows and controls                 |
| `data-mc-scale`   | `110`, `120`, `130` percent                                |

### Customisation

Override the custom properties after loading `mercy.css`:

```css
:root,
[data-mc-theme='light'] {
  --mc-accent: #3b5bdb;
  --mc-accent-soft: #e7ecff;
  --mc-accent-text: #2f49b0;
  --mc-primary: #3b5bdb;
  --mc-primary-hover: #2f49b0;
}
```

### JavaScript

| Function                                                         | Description                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `setTheme(theme, root?)`                                         | Sets the theme, `'system'` removes the attribute                         |
| `setAppearance(options, root?)`                                  | Sets `theme`, `accent`, `radius`, `density` and `scale`                  |
| `selectableTable(table, onSelect?)`                              | Row selection with mouse and keyboard                                    |
| `combobox(element, onChange?)`                                   | Searchable select                                                        |
| `sortableTable(table, locale?)`                                  | Sorting by column                                                        |
| `selectRows(table, onChange?)`                                   | Checkbox column with "select all"                                        |
| `groupTable(table)`                                              | Collapsible groups in a table                                            |
| `menu(element)`, `menubar(element)`, `contextMenu(area, menu)`   | Menus with keyboard support                                              |
| `tabs(list, onChange?)`, `toggles(element, onChange?, options?)` | Tabs and toggle buttons                                                  |
| `popover(button, panel, options?)`                               | Popover, hover card with `hover: true`                                   |
| `command(dialog, onRun, options?)`                               | Command palette, opens with Ctrl K or Cmd K                              |
| `dateField(input, options?)`                                     | Calendar for `<input type="date">`, touch devices keep the system picker |
| `calendar(element, options)`                                     | Choose a day or a period                                                 |
| `kanban(board, onMove?, labels?)`                                | Kanban board for mouse and keyboard                                      |
| `carousel(element, options?)`, `resizable(element, options?)`    | Carousel and resizable areas                                             |
| `numberField(element)`, `codeInput(element, onComplete?)`        | Number with buttons, one-time code                                       |
| `followEnd(element)`                                             | Keeps the latest message in view                                         |
| `monthCalendar(table, options)`                                  | Month view with events                                                   |
| `fileDrop(element, onFiles)`, `copyField(element, labels?)`      | File upload with drag and drop, copy button                              |
| `toast(container, options)`                                      | Status message. Success messages close after 6 seconds, errors stay      |

```js
import { selectableTable } from '@astoriasystems/mercy-ui';

selectableTable(document.querySelector('.mc-table'), (row) => {
  console.log(row.dataset.id);
});
```

### Charts

```html
<figure id="orders"></figure>
```

```js
import { barChart } from '@astoriasystems/mercy-ui/charts';

const chart = barChart(document.querySelector('#orders'), {
  title: 'Orders per month',
  labels: ['Oct', 'Nov', 'Dec'],
  series: [
    { name: 'Online', values: [104, 126, 141] },
    { name: 'Store', values: [69, 74, 98] },
  ],
  stacked: true,
});

chart.update({ stacked: false });
```

| Function                      | Description                                         |
| ----------------------------- | --------------------------------------------------- |
| `lineChart(element, options)` | Lines or areas (`area: true`), gaps for `null`      |
| `barChart(element, options)`  | Columns, grouped or `stacked`, or `horizontal` bars |
| `sparkline(element, values)`  | Trend without axes                                  |

| Option                        | Description                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `labels`, `series`            | Categories and `{ name, values, color? }`, `color` from 1 to 8                                                                  |
| `time`                        | `labels` are evenly spaced dates (`2027-01-14`) or times (`2027-01-14T09:20`), the axis shows full hours, days, months or years |
| `title`, `label`              | Visible title and accessible name                                                                                               |
| `unit`, `locale`, `format`    | Number formatting                                                                                                               |
| `limits`                      | `{ name, value, zone?: 'above' \| 'below' }`                                                                                    |
| `height`, `zero`              | Height in pixels, include zero on the value axis                                                                                |
| `tableLabel`, `categoryLabel` | Texts of the data table                                                                                                         |

Share, heatmap and meter need CSS only, see [docs/components.md](docs/components.md#charts).

## Agent skill

[`skill/mercy-ui`](skill/mercy-ui) contains the rules, component reference and stylesheet in the [Agent Skills](https://agentskills.io) format.

- **Claude, ChatGPT:** upload `mercy-ui-skill.zip` from the [latest release](https://github.com/AstoriaSystems/mercy-ui/releases/latest) as a skill.
- **Claude Code:** copy `skill/mercy-ui` to `.claude/skills/mercy-ui`.

## Browser support

Chrome and Edge 117, Firefox 126, Safari 17 and later.

## Contributing

Bug reports and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) describes the setup, the project structure and the conventions. This project follows a [Code of Conduct](CODE_OF_CONDUCT.md).

Please report security issues as described in [SECURITY.md](SECURITY.md), not in a public issue.

## History and team

Astoria Systems has been working on this design system since 2021. It was published as open source in December 2026.

- CrunkFX, main developer
- MGS, UX expert
- Line, designer

## License

Copyright (c) 2021-2026 Astoria Systems GmbH. Licensed under the [MIT License](LICENSE).
