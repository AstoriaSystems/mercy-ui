// Source of docs/components.md and dist/examples.json.
const X = '<svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3.5v.01M12 3l9.5 17h-19z"/></svg>';
const CLOSE = '<svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export const groups = { forms: 'Actions and forms', data: 'Tables and data', charts: 'Charts', content: 'Content', navigation: 'Navigation', planning: 'Calendar and planning', feedback: 'Feedback' };
export const examples = [
  { id: 'button', group: 'forms', name: 'Buttons',
    text: 'One primary action per area. The label says what happens.',
    html: () => `<button type="button" class="mc-button mc-button--primary">Save order</button>
<button type="button" class="mc-button">Create copy</button>
<button type="button" class="mc-button mc-button--quiet">Discard</button>
<button type="button" class="mc-button mc-button--quiet-danger">Delete order</button>` },
  { id: 'form', group: 'forms', name: 'Form',
    text: 'Labels always sit above the field. Errors appear where they happen.',
    html: () => `<form class="mc-form">
  <label class="mc-field">
    <span class="mc-field__label">Customer</span>
    <input class="mc-input" value="Summer Bakery">
  </label>
  <label class="mc-field">
    <span class="mc-field__label">Quantity <span class="mc-field__required">*</span></span>
    <input class="mc-input" inputmode="numeric" value="0" aria-invalid="true" aria-describedby="qty-error">
    <span class="mc-field__error" id="qty-error">Enter at least 1.</span>
  </label>
  <label class="mc-check mc-field--wide"><input type="checkbox" checked> Notify the customer by email</label>
</form>` },
  { id: 'combobox', group: 'forms', name: 'Searchable select',
    text: 'For ten entries or more. Typing filters, arrow keys move, Escape closes.',
    js: "import { combobox } from './mercy.js';\ncombobox(document.querySelector('.mc-combobox'), (value) => console.log(value));",
    html: () => {
      const o = [['Amsterdam', 'NL'], ['Berlin', 'DE'], ['Copenhagen', 'DK'], ['Dublin', 'IE'], ['London', 'UK'], ['Paris', 'FR']];
      return `<div class="mc-field">
  <label class="mc-field__label" for="site">Location</label>
  <div class="mc-combobox">
    <input class="mc-input" id="site" role="combobox" aria-expanded="false" aria-controls="site-list" aria-autocomplete="list" autocomplete="off" value="${o[1][0]}">
    <div class="mc-combobox__list" id="site-list" role="listbox" aria-label="Location" hidden>
${o.map(([a, b], i) => `      <div class="mc-combobox__option" role="option" id="site-${i + 1}" data-value="${a}" aria-selected="false"><span>${a}</span><span class="mc-muted">${b}</span></div>`).join('\n')}
      <p class="mc-combobox__empty" hidden>No match. Try another spelling.</p>
    </div>
  </div>
</div>`; } },
  { id: 'state', group: 'data', name: 'States',
    text: 'A dot and a word. Only warnings and errors get a fill.',
    html: () => `<span class="mc-state">Draft</span>
<span class="mc-state mc-state--info">In progress</span>
<span class="mc-state mc-state--ok">Shipped</span>
<span class="mc-state mc-state--warn">Waiting for stock</span>
<span class="mc-state mc-state--danger">Address missing</span>` },
  { id: 'table', group: 'data', name: 'Table',
    text: 'Numbers align right, the row is the control, arrow keys move the selection.',
    js: "import { selectableTable } from './mercy.js';\nselectableTable(document.querySelector('.mc-table'), (row) => console.log(row));",
    html: () => `<div class="mc-card mc-tablewrap">
  <table class="mc-table">
    <thead><tr><th scope="col">Item</th><th scope="col">State</th><th scope="col" class="mc-num">Stock</th></tr></thead>
    <tbody>
      <tr aria-selected="true" tabindex="0"><td class="mc-main">Desk lamp</td><td><span class="mc-state mc-state--ok">Available</span></td><td class="mc-num">148</td></tr>
      <tr aria-selected="false" tabindex="-1"><td class="mc-main">Office chair</td><td><span class="mc-state mc-state--warn">Low</span></td><td class="mc-num">6</td></tr>
      <tr aria-selected="false" tabindex="-1"><td class="mc-main">Filing cabinet</td><td><span class="mc-state">Ordered</span></td><td class="mc-num">0</td></tr>
    </tbody>
    <tfoot><tr class="mc-table__total"><td colspan="2">Total</td><td class="mc-num">154</td></tr></tfoot>
  </table>
</div>` },
  { id: 'band', group: 'feedback', name: 'Notices',
    text: 'First what happened, then what to do.',
    html: () => `<div class="mc-band mc-band--warn">${X}<p>Two items are running low. Reorder by Friday.</p></div>
<div class="mc-band mc-band--danger" role="alert">${X}<p>The order was not saved because the connection dropped. Your input is still here, please save again.</p></div>` },
  { id: 'facts', group: 'content', name: 'Facts and tabs',
    text: 'Reading is the default. A form only appears when someone edits.',
    html: () => `<div class="mc-tabs" role="tablist" aria-label="Order">
  <button type="button" class="mc-tab" role="tab" aria-selected="true">Overview</button>
  <button type="button" class="mc-tab" role="tab" aria-selected="false" tabindex="-1">History</button>
</div>
<dl class="mc-facts">
  <dt>Customer</dt><dd>Summer Bakery</dd>
  <dt>Delivery</dt><dd>14 January</dd>
  <dt>Handled by</dt><dd>Kim Winter</dd>
</dl>` },
  { id: 'dialog', group: 'feedback', name: 'Confirmation',
    text: 'Only when something cannot be undone. And never with “OK”.',
    js: "document.querySelector('dialog').showModal();",
    html: () => `<dialog class="mc-dialog" aria-labelledby="delete-title">
  <div class="mc-dialog__body">
    <h2 class="mc-dialog__title" id="delete-title">Delete order 1042?</h2>
    <p class="mc-dialog__text">The order and its items will be removed for good.</p>
  </div>
  <form method="dialog" class="mc-dialog__foot">
    <button class="mc-button">Keep order</button>
    <button class="mc-button mc-button--danger">Delete order</button>
  </form>
</dialog>` },
  { id: 'choice', group: 'forms', name: 'Switch, radio, checkbox',
    text: 'A switch takes effect at once. Checkboxes and radio buttons are saved with the form.',
    html: () => `<label class="mc-switch"><input type="checkbox" role="switch" checked> Email notifications</label>
<fieldset class="mc-fieldset">
  <legend>Delivery</legend>
  <label class="mc-check"><input type="radio" name="delivery" checked> Standard</label>
  <label class="mc-check"><input type="radio" name="delivery"> Express</label>
  <label class="mc-check"><input type="radio" name="delivery" disabled> Pickup</label>
</fieldset>` },
  { id: 'segmented', group: 'forms', name: 'Segmented control',
    text: 'For two to five views of the same data.',
    html: () => `<div class="mc-segmented" role="radiogroup" aria-label="Period">
  <label><input type="radio" name="period" checked>Day</label>
  <label><input type="radio" name="period">Week</label>
  <label><input type="radio" name="period">Month</label>
</div>` },
  { id: 'period', group: 'forms', name: 'Dates, units, copy field',
    text: 'Date fields with calendar, a unit next to the value and a value to copy.',
    js: "import { copyField, dateField } from './mercy.js';\nfor (const input of document.querySelectorAll('.mc-period input')) {\n  dateField(input, { labels: { open: 'Choose date', clear: 'Clear' } });\n}\ncopyField(document.querySelector('#order-number'));",
    html: () => `<div class="mc-period" role="group" aria-label="Date range">
  <input class="mc-input" type="date" value="2027-01-04" aria-label="From">
  <span class="mc-muted">to</span>
  <input class="mc-input" type="date" value="2027-01-31" aria-label="To">
</div>
<div class="mc-inputgroup">
  <input class="mc-input" inputmode="decimal" value="12.5" aria-label="Weight">
  <span class="mc-inputgroup__unit">kg</span>
</div>
<div class="mc-inputgroup" id="order-number">
  <input class="mc-input" readonly value="ORD-2027-1042" aria-label="Order number">
  <button type="button" class="mc-button">Copy</button>
</div>` },
  { id: 'file', group: 'forms', name: 'File upload',
    text: 'Click, keyboard or drag and drop.',
    js: "import { fileDrop } from './mercy.js';\nfileDrop(document.querySelector('.mc-file'), (files) => console.log(files));",
    html: () => `<label class="mc-file">
  <input type="file" multiple>
  <strong>Choose files or drop them here</strong>
  <span class="mc-muted">PDF or image, up to 10 MB</span>
</label>` },
  { id: 'range', group: 'forms', name: 'Slider',
    text: 'For approximate values. Show the exact value next to it.',
    html: () => `<label class="mc-field">
  <span class="mc-field__label">Discount: 15 %</span>
  <input class="mc-range" type="range" min="0" max="50" value="15">
</label>` },
  { id: 'sortable', group: 'data', name: 'Sorting and bulk actions',
    text: 'Sort by any column. Actions for several rows appear once something is selected.',
    js: "import { selectRows, sortableTable } from './mercy.js';\nconst table = document.querySelector('.mc-table');\nsortableTable(table);\nselectRows(table, (rows) => {\n  document.querySelector('.mc-bulkbar').hidden = rows.length === 0;\n});",
    html: () => `<div class="mc-card">
  <div class="mc-bulkbar" hidden><span><span data-count>0</span> selected</span><button type="button" class="mc-button">Mark as paid</button></div>
  <div class="mc-tablewrap">
    <table class="mc-table">
      <thead><tr>
        <th scope="col"><input type="checkbox" aria-label="Select all"></th>
        <th scope="col" aria-sort="none"><button type="button" class="mc-table__sort">Invoice</button></th>
        <th scope="col" aria-sort="none"><button type="button" class="mc-table__sort">Customer</button></th>
        <th scope="col" aria-sort="none" class="mc-num"><button type="button" class="mc-table__sort">Amount</button></th>
      </tr></thead>
      <tbody>
        <tr><td><input type="checkbox" aria-label="R-301"></td><td class="mc-main">R-301</td><td>Studio North</td><td class="mc-num" data-value="2210">2,210</td></tr>
        <tr><td><input type="checkbox" aria-label="R-302"></td><td class="mc-main">R-302</td><td>Anchor Bikes</td><td class="mc-num" data-value="1156">1,156</td></tr>
        <tr><td><input type="checkbox" aria-label="R-303"></td><td class="mc-main">R-303</td><td>Maple Joinery</td><td class="mc-num" data-value="734">734</td></tr>
      </tbody>
    </table>
  </div>
</div>` },
  { id: 'matrix', group: 'data', name: 'Permission matrix',
    text: 'Roles as columns, permissions as rows.',
    html: () => `<div class="mc-card mc-tablewrap">
  <table class="mc-table">
    <thead><tr><th scope="col">Permission</th><th scope="col" class="mc-center">Reader</th><th scope="col" class="mc-center">Editor</th><th scope="col" class="mc-center">Admin</th></tr></thead>
    <tbody>
      <tr><td class="mc-main">View orders</td><td class="mc-center"><input type="checkbox" checked aria-label="View orders: Reader"></td><td class="mc-center"><input type="checkbox" checked aria-label="View orders: Editor"></td><td class="mc-center"><input type="checkbox" checked aria-label="View orders: Admin"></td></tr>
      <tr><td class="mc-main">Edit orders</td><td class="mc-center"><input type="checkbox" aria-label="Edit orders: Reader"></td><td class="mc-center"><input type="checkbox" checked aria-label="Edit orders: Editor"></td><td class="mc-center"><input type="checkbox" checked aria-label="Edit orders: Admin"></td></tr>
    </tbody>
  </table>
</div>` },
  { id: 'tiles', group: 'data', name: 'Key figures',
    text: 'Value, change against a named period and trend.',
    js: "import { sparkline } from './mercy-charts.js';\nsparkline(document.querySelector('.mc-tile__trend'), [31, 33, 30, 34, 36, 32, 29, 33, 37, 35, 38, 34, 36, 40, 37, 33, 38, 41, 39, 42, 38, 40, 44, 41, 37, 42, 45, 43, 41, 46]);",
    html: () => `<div class="mc-tiles">
  <div class="mc-tile">
    <div class="mc-tile__head">New orders</div>
    <div class="mc-tile__value">46</div>
    <div class="mc-tile__trend"></div>
    <p class="mc-delta mc-delta--good">+18 % vs last week</p>
  </div>
  <div class="mc-tile">
    <div class="mc-tile__head">Returns</div>
    <div class="mc-tile__value">7</div>
    <p class="mc-delta mc-delta--bad">+2 vs last week</p>
  </div>
</div>` },
  { id: 'compare', group: 'data', name: 'Comparison',
    text: 'Old and new value side by side, for approvals and corrections.',
    html: () => `<table class="mc-compare">
  <thead><tr><th scope="col">Field</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
  <tbody>
    <tr><th scope="row">Quantity</th><td><del>120</del></td><td><ins>140</ins></td></tr>
    <tr><th scope="row">Location</th><td>Berlin</td><td>Berlin</td></tr>
  </tbody>
</table>` },
  { id: 'line', group: 'charts', name: 'Line chart',
    text: 'Several series, gaps for missing values, limits with a shaded zone. With <code>time</code> the axis shows full hours, days or months.',
    js: "import { lineChart } from './mercy-charts.js';\n\n// Sample data: one value every 10 minutes\nconst labels = Array.from({ length: 144 }, (_, i) => new Date(Date.UTC(2027, 0, 14, 0, i * 10)).toISOString().slice(0, 16));\nconst curve = (base, swing) => labels.map((_, i) => base - swing * Math.cos((i - 18) / 23) + 0.3 * Math.sin(i * 1.9) * Math.sin(i * 0.7));\nconst office = curve(21.7, 2.4);\nconst archive = curve(17.6, 0.5).map((v, i) => (i > 74 && i < 86 ? null : v));\n\nlineChart(document.querySelector('#temperature'), {\n  title: 'Temperature',\n  unit: '°C',\n  time: true,\n  labels,\n  series: [\n    { name: 'Office', values: office },\n    { name: 'Archive', values: archive },\n  ],\n  limits: [{ name: 'Maximum', value: 26, zone: 'above' }],\n});",
    html: () => `<figure id="temperature"></figure>` },
  { id: 'area', group: 'charts', name: 'Area chart',
    text: 'One series over time, starting at zero. Peaks stay visible with thousands of values.',
    js: "import { lineChart } from './mercy-charts.js';\n\n// Sample data: one value per day\nconst labels = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));\nconst values = labels.map((_, i) => Math.round((420 + i * 0.7 + 60 * Math.sin(i / 40) + 45 * Math.sin(i * 1.9) * Math.sin(i * 0.7)) * ((i + 3) % 7 > 4 ? 0.45 : 1)));\n\nlineChart(document.querySelector('#visitors'), {\n  title: 'Requests per day',\n  area: true,\n  time: true,\n  labels,\n  series: [{ name: 'Requests', values }],\n});",
    html: () => `<figure id="visitors"></figure>` },
  { id: 'columns', group: 'charts', name: 'Column chart',
    text: 'Grouped or stacked with the option <code>stacked</code>.',
    js: "import { barChart } from './mercy-charts.js';\n\n// Sample data: one value per day\nconst labels = Array.from({ length: 61 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10));\nconst orders = (base) => labels.map((_, i) => Math.round((base + i * 0.3 + 5 * Math.sin(i * 1.9)) * (i % 7 && i % 7 < 6 ? 1 : 0.4)));\n\nbarChart(document.querySelector('#revenue'), {\n  title: 'Orders per day',\n  time: true,\n  labels,\n  series: [\n    { name: 'Online', values: orders(34) },\n    { name: 'Store', values: orders(20) },\n  ],\n  stacked: true,\n});",
    html: () => `<figure id="revenue"></figure>` },
  { id: 'bars', group: 'charts', name: 'Bar chart',
    text: 'For ranked categories and long names.',
    js: "import { barChart } from './mercy-charts.js';\nbarChart(document.querySelector('#stock'), {\n  title: 'Stock by item',\n  horizontal: true,\n  labels: ['Desk lamp', 'Shelf', 'Office chair', 'Filing cabinet'],\n  series: [{ name: 'Stock', values: [148, 96, 41, 18] }],\n});",
    html: () => `<figure id="stock"></figure>` },
  { id: 'share', group: 'charts', name: 'Share',
    text: 'Parts of a whole, for up to six parts.',
    html: () => `<div class="mc-chart">
  <div class="mc-share" role="img" aria-label="Paid 62 %, open 27 %, overdue 11 %"><span class="mc-s1" style="--value: 62"></span><span class="mc-s2" style="--value: 27"></span><span class="mc-s3" style="--value: 11"></span></div>
  <ul class="mc-legend"><li class="mc-s1">Paid 62 %</li><li class="mc-s2">Open 27 %</li><li class="mc-s3">Overdue 11 %</li></ul>
</div>` },
  { id: 'heat', group: 'charts', name: 'Heatmap',
    text: 'A table with values from 0 to 100 as <code>--value</code>.',
    html: () => `<div class="mc-tablewrap">
  <table class="mc-heat">
    <thead><tr><td></td><th scope="col">8:00</th><th scope="col">10:00</th><th scope="col">12:00</th><th scope="col">14:00</th><th scope="col">16:00</th></tr></thead>
    <tbody>
      <tr><th scope="row">Mon</th><td style="--value: 20">8</td><td style="--value: 65">26</td><td style="--value: 45">18</td><td style="--value: 80">32</td><td style="--value: 35">14</td></tr>
      <tr><th scope="row">Tue</th><td style="--value: 30">12</td><td style="--value: 85">34</td><td style="--value: 50">20</td><td style="--value: 100">40</td><td style="--value: 55">22</td></tr>
      <tr><th scope="row">Wed</th><td style="--value: 15">6</td><td style="--value: 55">22</td><td style="--value: 40">16</td><td style="--value: 60">24</td><td style="--value: 25">10</td></tr>
    </tbody>
  </table>
</div>` },
  { id: 'meter', group: 'charts', name: 'Meter',
    text: 'Level against a limit, coloured only when it needs attention.',
    html: () => `<div class="mc-field"><span>Storage: 46 %</span><span class="mc-progress" role="meter" aria-label="Storage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="46" style="--value: 46"></span></div>
<div class="mc-field"><span>Backup: 82 %, soon full</span><span class="mc-progress mc-progress--warn" role="meter" aria-label="Backup" aria-valuemin="0" aria-valuemax="100" aria-valuenow="82" style="--value: 82"></span></div>` },
  { id: 'people', group: 'content', name: 'People and tags',
    text: 'Initials or a photo, tags with an optional remove button.',
    html: () => `<span class="mc-person"><span class="mc-avatar" aria-hidden="true">KW</span> Kim Winter</span>
<div class="mc-tags">
  <span class="mc-tag">Wholesale</span>
  <span class="mc-tag">Priority<button type="button" aria-label="Remove Priority">${CLOSE}</button></span>
</div>` },
  { id: 'timeline', group: 'content', name: 'Timeline and comments',
    text: 'History of a record, newest entry first.',
    html: () => `<ol class="mc-timeline">
  <li>Order shipped <time datetime="2027-01-14T09:20">14 Jan, 09:20</time></li>
  <li>Address corrected <time datetime="2027-01-13T16:05">13 Jan, 16:05</time></li>
  <li>Order created <time datetime="2027-01-12T11:41">12 Jan, 11:41</time></li>
</ol>
<article class="mc-comment">
  <span class="mc-avatar" aria-hidden="true">RH</span>
  <div class="mc-comment__head">Robin Hansen <time datetime="2027-01-13T15:58">13 Jan, 15:58</time></div>
  <p>The customer has moved, new address is in the email.</p>
</article>` },
  { id: 'accordion', group: 'content', name: 'Accordion and tree',
    text: 'Built on the native details element.',
    html: () => `<div class="mc-accordion">
  <details open><summary>Delivery address</summary><div class="mc-accordion__body">Summer Bakery, 12 Mill Lane</div></details>
  <details><summary>Invoice address</summary><div class="mc-accordion__body">Same as delivery address</div></details>
</div>
<ul class="mc-tree">
  <li><details open><summary>Warehouse A</summary><ul>
    <li><a class="mc-tree__item" href="#tree" aria-current="true">Aisle 1</a></li>
    <li><a class="mc-tree__item" href="#tree">Aisle 2</a></li>
  </ul></details></li>
</ul>` },
  { id: 'settings', group: 'content', name: 'Settings list',
    text: 'Name and explanation on the left, control on the right.',
    html: () => `<ul class="mc-settings">
  <li><div><p class="mc-settings__title" id="set-mail">Daily summary</p><p class="mc-muted">Sent at 7:00 on working days</p></div><label class="mc-switch"><input type="checkbox" role="switch" aria-labelledby="set-mail" checked></label></li>
  <li><div><p class="mc-settings__title">Password</p><p class="mc-muted">Changed three months ago</p></div><button type="button" class="mc-button">Change password</button></li>
</ul>` },
  { id: 'menu', group: 'navigation', name: 'Menu',
    text: 'Opens with click or arrow key, closes with Escape.',
    js: "import { menu } from './mercy.js';\nmenu(document.querySelector('.mc-menu'));",
    html: () => `<div class="mc-menu">
  <button type="button" class="mc-button" aria-haspopup="menu" aria-expanded="false">More actions</button>
  <div class="mc-menu__list" role="menu" hidden>
    <button type="button" class="mc-menu__item" role="menuitem">Duplicate</button>
    <button type="button" class="mc-menu__item" role="menuitem">Print <span class="mc-key">Ctrl P</span></button>
    <div class="mc-menu__line" role="separator"></div>
    <button type="button" class="mc-menu__item mc-menu__item--danger" role="menuitem">Delete order</button>
  </div>
</div>` },
  { id: 'paths', group: 'navigation', name: 'Breadcrumbs, pages, steps',
    text: 'Where am I, how much is there, what comes next.',
    html: () => `<nav aria-label="Breadcrumbs"><ol class="mc-breadcrumbs"><li><a class="mc-link" href="#paths">Sales</a></li><li><a class="mc-link" href="#paths">Orders</a></li><li aria-current="page">1042</li></ol></nav>
<nav class="mc-pagination" aria-label="Pages">
  <button type="button" class="mc-button" disabled>Back</button>
  <button type="button" class="mc-button" aria-current="page">1</button>
  <button type="button" class="mc-button">2</button>
  <button type="button" class="mc-button">3</button>
  <button type="button" class="mc-button">Next</button>
</nav>
<ol class="mc-steps"><li class="mc-steps__done">Items</li><li aria-current="step">Address</li><li>Review</li></ol>` },
  { id: 'month', group: 'planning', name: 'Month calendar',
    text: 'Weekday names and week start follow the locale you pass.',
    js: "import { monthCalendar } from './mercy.js';\nmonthCalendar(document.querySelector('.mc-month'), {\n  year: 2027,\n  month: 1,\n  locale: 'en-GB',\n  events: [\n    { date: '2027-01-12', title: 'Delivery' },\n    { date: '2027-01-14', title: 'Stocktaking', color: 2 },\n  ],\n});",
    html: () => `<table class="mc-month"></table>` },
  { id: 'schedule', group: 'planning', name: 'Team schedule',
    text: 'People as rows, days as columns. Every entry has a letter as well as a colour.',
    html: () => `<div class="mc-card mc-tablewrap">
  <table class="mc-schedule">
    <thead><tr><th scope="col">Team</th><th scope="col">Mon 11</th><th scope="col">Tue 12</th><th scope="col">Wed 13</th><th scope="col">Thu 14</th><th scope="col">Fri 15</th><th scope="col" class="mc-off">Sat 16</th></tr></thead>
    <tbody>
      <tr><th scope="row">Kim Winter</th><td colspan="3"><span class="mc-event" title="Holiday">H</span></td><td></td><td></td><td class="mc-off"></td></tr>
      <tr><th scope="row">Robin Hansen</th><td></td><td></td><td colspan="2"><span class="mc-event mc-event--2" title="Training">T</span></td><td></td><td class="mc-off"></td></tr>
      <tr><th scope="row">Alex Brandt</th><td></td><td><span class="mc-event mc-event--3" title="Remote">R</span></td><td></td><td></td><td><span class="mc-event mc-event--3" title="Remote">R</span></td><td class="mc-off"></td></tr>
    </tbody>
  </table>
</div>` },
  { id: 'toast', group: 'feedback', name: 'Toast',
    text: 'Success messages close after 6 seconds, errors stay.',
    js: "import { toast } from './mercy.js';\ntoast(document.querySelector('.mc-toasts'), { title: 'Order saved' });",
    html: () => `<div class="mc-toast mc-toast--ok" role="status">
  <svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>
  <div class="mc-toast__text"><p class="mc-toast__title">Order saved</p><p class="mc-muted">The customer has been notified.</p></div>
  <button type="button" class="mc-button mc-button--icon" aria-label="Close">${CLOSE}</button>
</div>` },
  { id: 'progress', group: 'feedback', name: 'Progress and loading',
    text: 'Progress if the duration is known, otherwise a spinner or placeholder.',
    html: () => `<div class="mc-field"><span>Import: 64 of 100 rows</span><span class="mc-progress" role="progressbar" aria-label="Import" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" style="--value: 64"></span></div>
<span class="mc-person" role="status"><span class="mc-spinner" aria-hidden="true"></span> Loading orders</span>
<div aria-hidden="true" class="mc-field"><span class="mc-skeleton" style="width: 70%"></span><span class="mc-skeleton" style="width: 45%"></span></div>` },
  { id: 'tooltip', group: 'feedback', name: 'Tooltip and announcement',
    text: 'Tooltips add detail, never anything essential.',
    html: () => `<div class="mc-announce" role="status">Maintenance today from 18:00 to 18:30. Please save your work before.</div>
<span class="mc-tip"><button type="button" class="mc-button" aria-describedby="tip-export">Export</button><span role="tooltip" id="tip-export">Creates a CSV file with all visible rows</span></span>` },
  { id: 'pagestate', group: 'feedback', name: 'Empty and error pages',
    text: 'Say why nothing is there and offer the next step.',
    html: () => `<div class="mc-pagestate">
  <svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5"/></svg>
  <h2 class="mc-pagestate__title">No orders yet</h2>
  <p class="mc-pagestate__text">Orders appear here as soon as they are created or imported.</p>
  <button type="button" class="mc-button mc-button--primary">Create first order</button>
</div>` },
  { id: 'group', group: 'forms', name: 'Button group and toggles',
    text: 'Related actions in one group. Toggle buttons show their state with <code>aria-pressed</code>.',
    js: "import { toggles } from './mercy.js';\ntoggles(document.querySelector('#format'), (active) => console.log(active));",
    html: () => `<div class="mc-buttongroup" role="group" aria-label="Pages">
  <button type="button" class="mc-button">Previous</button>
  <button type="button" class="mc-button">Next</button>
</div>
<div class="mc-buttongroup" role="group" aria-label="Format" id="format">
  <button type="button" class="mc-button" aria-pressed="true">Bold</button>
  <button type="button" class="mc-button" aria-pressed="false">Italic</button>
  <button type="button" class="mc-button" aria-pressed="false">Underline</button>
</div>` },
  { id: 'number', group: 'forms', name: 'Number and one-time code',
    text: 'Small quantities with buttons. The code field accepts pasted codes and autofill.',
    js: "import { codeInput, numberField } from './mercy.js';\nnumberField(document.querySelector('.mc-number'));\ncodeInput(document.querySelector('.mc-otp'), (code) => console.log(code));",
    html: () => `<div class="mc-number" role="group" aria-label="Quantity">
  <button type="button" class="mc-button" aria-label="Less">−</button>
  <input class="mc-input" type="number" min="1" max="20" value="3" aria-label="Quantity">
  <button type="button" class="mc-button" aria-label="More">+</button>
</div>
<div class="mc-otp" role="group" aria-label="Security code">
${Array.from({ length: 6 }, (_, i) => `  <input class="mc-input" inputmode="numeric"${i ? '' : ' autocomplete="one-time-code"'} aria-label="Digit ${i + 1}">`).join('\n')}
</div>` },
  { id: 'choices', group: 'forms', name: 'Choice cards',
    text: 'Radio buttons with an explanation, for surveys and setup steps.',
    html: () => `<fieldset class="mc-choices">
  <legend>How should we deliver?</legend>
  <label class="mc-choice"><input type="radio" name="shipping" checked><strong>Standard</strong><span class="mc-muted">Three to five days</span></label>
  <label class="mc-choice"><input type="radio" name="shipping"><strong>Express</strong><span class="mc-muted">Next working day</span></label>
</fieldset>` },
  { id: 'datepicker', group: 'forms', name: 'Date picker',
    text: 'Calendar in a popover, for a single day or a period with <code>range</code>.',
    js: "import { calendar, popover } from './mercy.js';\nconst button = document.querySelector('#delivery-date');\nconst panel = document.querySelector('#delivery-calendar');\nconst { hide } = popover(button, panel);\ncalendar(panel.querySelector('.mc-calendar'), {\n  value: '2027-01-14',\n  min: '2027-01-04',\n  locale: 'en-GB',\n  onChange(date) {\n    button.textContent = new Date(`${date}T00:00`).toLocaleDateString('en-GB', { dateStyle: 'medium' });\n    hide();\n    button.focus();\n  },\n});",
    html: () => `<button type="button" class="mc-button" id="delivery-date" aria-label="Delivery date">14 Jan 2027</button>
<div class="mc-popover" id="delivery-calendar" popover role="dialog" aria-label="Choose a date"><div class="mc-calendar"></div></div>` },
  { id: 'appearance', group: 'forms', name: 'Theme picker',
    text: 'Preview of each theme in its own colours. <code>setAppearance</code> also sets accent, corners, density and size.',
    js: "import { setAppearance } from './mercy.js';\ndocument.querySelector('.mc-themes').addEventListener('change', (event) => {\n  setAppearance({ theme: event.target.value });\n});",
    html: () => `<fieldset class="mc-themes">
  <legend class="mc-visually-hidden">Theme</legend>
  <label><input type="radio" name="theme" value="system" checked><span class="mc-themes__preview"><span data-mc-theme="light"></span><span data-mc-theme="dark"></span></span>Automatic</label>
${[['light', 'Light'], ['soft', 'Soft'], ['warm', 'Warm'], ['dim', 'Dim'], ['dark', 'Dark']].map(([k, n]) => `  <label><input type="radio" name="theme" value="${k}"><span class="mc-themes__preview"><span data-mc-theme="${k}"></span></span>${n}</label>`).join('\n')}
</fieldset>` },
  { id: 'items', group: 'data', name: 'Item list',
    text: 'Icon or person, title, description and an action.',
    html: () => `<ul class="mc-items">
  <li class="mc-item"><span class="mc-avatar" aria-hidden="true">KW</span><div class="mc-item__text"><p class="mc-item__title">Kim Winter</p><p class="mc-muted">Sales, Berlin</p></div><button type="button" class="mc-button">Write message</button></li>
  <li class="mc-item"><span class="mc-avatar" aria-hidden="true">RH</span><div class="mc-item__text"><p class="mc-item__title">Robin Hansen</p><p class="mc-muted">Warehouse, Copenhagen</p></div><button type="button" class="mc-button">Write message</button></li>
</ul>` },
  { id: 'prose', group: 'content', name: 'Text',
    text: 'Headings, lists, quotes and links in longer texts.',
    html: () => `<article class="mc-prose">
  <h2>Returns</h2>
  <p>Items can be returned within <strong>30 days</strong>. The <a href="#prose">return form</a> is part of every delivery.</p>
  <ul><li>Unused items in the original packaging</li><li>Proof of purchase</li></ul>
  <blockquote>Refunds are paid within five working days.</blockquote>
</article>` },
  { id: 'codeblock', group: 'content', name: 'Code block',
    text: 'Preformatted text with a button to copy it.',
    js: "import { copyField } from './mercy.js';\ncopyField(document.querySelector('.mc-codeblock'));",
    html: () => `<div class="mc-codeblock">
  <div class="mc-codeblock__head"><span>orders.csv</span><button type="button" class="mc-button mc-button--quiet">Copy</button></div>
  <pre tabindex="0"><code>number;customer;amount
1042;Summer Bakery;1840.00
1041;Lakeview Hotel;6325.50</code></pre>
</div>` },
  { id: 'carousel', group: 'content', name: 'Carousel',
    text: 'Scrolls by touch, wheel and buttons. Set the slide width with <code>--mc-slide</code>.',
    js: "import { carousel } from './mercy.js';\ncarousel(document.querySelector('.mc-carousel'), { of: 'of' });",
    html: () => `<section class="mc-carousel" aria-label="Locations">
  <div class="mc-carousel__track" tabindex="0" role="group" aria-label="Slides">
${[['Amsterdam', 12], ['Berlin', 34], ['Copenhagen', 18], ['Dublin', 9], ['Paris', 21]].map(([a, n]) => `    <div class="mc-tile"><div class="mc-tile__head">${a}</div><div class="mc-tile__value">${n}</div><p class="mc-muted">Open orders</p></div>`).join('\n')}
  </div>
  <div class="mc-carousel__foot">
    <button type="button" class="mc-button">Back</button>
    <button type="button" class="mc-button">Next</button>
    <span class="mc-muted" aria-live="polite"></span>
  </div>
</section>` },
  { id: 'layout', group: 'content', name: 'Resizable areas and scroll area',
    text: 'The divider moves by dragging or with the arrow keys.',
    js: "import { resizable } from './mercy.js';\nresizable(document.querySelector('.mc-resizable'));",
    html: () => `<div class="mc-resizable" style="--size: 40">
  <div class="mc-scroll" tabindex="0" role="region" aria-label="Orders"><p>Order 1042</p><hr class="mc-separator"><p>Order 1041</p><hr class="mc-separator"><p>Order 1040</p><hr class="mc-separator"><p>Order 1039</p></div>
  <div class="mc-resizable__bar" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize" aria-valuemin="20" aria-valuemax="80" aria-valuenow="40"></div>
  <div><p class="mc-card__title">Order 1042</p><p class="mc-muted">Summer Bakery</p></div>
</div>` },
  { id: 'messages', group: 'content', name: 'Messages',
    text: 'Conversation with date marker, attachment and input. <code>followEnd</code> keeps the latest message in view.',
    js: "import { followEnd } from './mercy.js';\nfollowEnd(document.querySelector('.mc-chat'));",
    html: () => `<div class="mc-chat mc-scroll" role="log" aria-label="Conversation" tabindex="0" style="max-height: 18rem">
  <p class="mc-marker">Today</p>
  <div class="mc-message">
    <span class="mc-avatar" aria-hidden="true">RH</span>
    <span class="mc-message__meta">Robin Hansen, 09:12</span>
    <p class="mc-message__bubble">The delivery note for order 1042 is missing. Can you send it again?</p>
  </div>
  <div class="mc-message mc-message--own">
    <span class="mc-message__meta">09:15</span>
    <p class="mc-message__bubble">Of course, here it is.</p>
    <a class="mc-attachment" href="#messages"><svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7zM14 3v4h4"/></svg> delivery-note-1042.pdf</a>
  </div>
</div>
<form class="mc-composer">
  <textarea rows="1" aria-label="Message" placeholder="Write a message"></textarea>
  <button class="mc-button mc-button--primary">Send</button>
</form>` },
  { id: 'trace', group: 'content', name: 'Steps of an automated task',
    text: 'What ran, with which result and how long it took. Details open on demand.',
    html: () => `<ol class="mc-trace">
  <li class="mc-trace__row"><span class="mc-state mc-state--ok">Read file</span><time>0.4 s</time></li>
  <li><details><summary><span class="mc-state mc-state--ok">Check rows</span><time>1.2 s</time></summary><p class="mc-trace__body">100 rows checked, 2 without a customer number.</p></details></li>
  <li class="mc-trace__row"><span class="mc-state mc-state--info">Import orders</span><time>Running</time></li>
</ol>` },
  { id: 'menubar', group: 'navigation', name: 'Menu bar',
    text: 'For applications with many commands. Arrow keys move between menus.',
    js: "import { menubar } from './mercy.js';\nmenubar(document.querySelector('.mc-menubar'));",
    html: () => `<div class="mc-menubar" role="menubar" aria-label="Order">
${[['File', ['New order', 'Import', 'Print']], ['Edit', ['Undo', 'Duplicate']], ['View', ['Larger rows', 'Hide navigation']]].map(([a, b]) => `  <div class="mc-menu">
    <button type="button" class="mc-button" role="menuitem" aria-haspopup="menu" aria-expanded="false">${a}</button>
    <div class="mc-menu__list" role="menu" aria-label="${a}" hidden>
${b.map((x) => `      <button type="button" class="mc-menu__item" role="menuitem">${x}</button>`).join('\n')}
    </div>
  </div>`).join('\n')}
</div>` },
  { id: 'navmenu', group: 'navigation', name: 'Navigation with panel',
    text: 'Links with a short description, opened from the header.',
    js: "import { popover } from './mercy.js';\npopover(document.querySelector('#nav-sales'), document.querySelector('#nav-sales-panel'));",
    html: () => `<nav class="mc-menubar" aria-label="Areas">
  <button type="button" class="mc-button" id="nav-sales">Sales</button>
  <a class="mc-button" href="#navmenu">Warehouse</a>
  <a class="mc-button" href="#navmenu">Reports</a>
</nav>
<div class="mc-popover mc-popover--flush" id="nav-sales-panel" popover>
  <a class="mc-item" href="#navmenu"><span class="mc-item__text"><span class="mc-item__title">Orders</span><br><span class="mc-muted">Create, change and ship orders</span></span></a>
  <a class="mc-item" href="#navmenu"><span class="mc-item__text"><span class="mc-item__title">Invoices</span><br><span class="mc-muted">Open and paid invoices</span></span></a>
</div>` },
  { id: 'contextmenu', group: 'navigation', name: 'Context menu',
    text: 'Right click, long press or menu key. Offer the same actions in a visible place too.',
    js: "import { contextMenu } from './mercy.js';\ncontextMenu(document.querySelector('.mc-contextarea'), document.querySelector('#order-menu'));",
    html: () => `<div class="mc-contextarea" tabindex="0">Right click here</div>
<div class="mc-menu__list" id="order-menu" role="menu" aria-label="Order" popover>
  <button type="button" class="mc-menu__item" role="menuitem">Open</button>
  <button type="button" class="mc-menu__item" role="menuitem">Duplicate</button>
  <div class="mc-menu__line" role="separator"></div>
  <button type="button" class="mc-menu__item mc-menu__item--danger" role="menuitem">Delete order</button>
</div>` },
  { id: 'command', group: 'navigation', name: 'Command palette',
    text: 'Search for pages and actions. Opens with Ctrl K or Cmd K.',
    js: "import { command } from './mercy.js';\nconst { open } = command(document.querySelector('.mc-command'), (value) => console.log(value));\ndocument.querySelector('#open-command').addEventListener('click', open);",
    html: () => `<button type="button" class="mc-button" id="open-command">Search <span class="mc-key">Ctrl K</span></button>
<dialog class="mc-command" aria-label="Search">
  <input class="mc-command__input" role="combobox" aria-expanded="true" aria-controls="command-list" aria-autocomplete="list" autocomplete="off" aria-label="Search" placeholder="Find a page or an action">
  <div class="mc-command__list" id="command-list" role="listbox" aria-label="Results">
    <div role="group" aria-label="Pages">
      <p class="mc-command__title" aria-hidden="true">Pages</p>
      <div class="mc-command__item" role="option" aria-selected="false">Orders</div>
      <div class="mc-command__item" role="option" aria-selected="false">Invoices</div>
    </div>
    <div role="group" aria-label="Actions">
      <p class="mc-command__title" aria-hidden="true">Actions</p>
      <div class="mc-command__item" role="option" aria-selected="false">Create order</div>
      <div class="mc-command__item" role="option" aria-selected="false">Change theme</div>
    </div>
    <p class="mc-command__empty" hidden>No results</p>
  </div>
</dialog>` },
  { id: 'kanban', group: 'planning', name: 'Kanban board',
    text: 'Move cards by dragging. With the keyboard: Space lifts, arrow keys move, Space drops, Escape cancels.',
    js: "import { kanban } from './mercy.js';\nkanban(document.querySelector('.mc-kanban'), ({ card, to, index }) => console.log(card.id, to.id, index));",
    html: () => {
      const card = (no, title, person, tag) => `      <li class="mc-kanban__card" id="card-${no}" tabindex="0" draggable="true">
        <p class="mc-kanban__title">${title}</p>
        <div class="mc-kanban__foot"><span class="mc-tag">${tag}</span><span class="mc-avatar" role="img" aria-label="${person[1]}">${person[0]}</span></div>
      </li>`;
      const [k, r, a] = [['KW', 'Kim Winter'], ['RH', 'Robin Hansen'], ['AB', 'Alex Brandt']];
      const columns = [['open', 'Open', [card(1, 'Check delivery address', k, 'Order 1042'), card(2, 'Reorder desk lamps', r, 'Warehouse'), card(3, 'Call Lakeview Hotel', a, 'Order 1041')]], ['doing', 'In progress', [card(4, 'Prepare stocktaking', r, 'Warehouse'), card(5, 'Correct invoice', k, 'Invoice 302')]], ['done', 'Done', [card(6, 'Ship order', a, 'Order 1040')]]];
      return `<div class="mc-kanban">
${columns.map(([id, name, cards]) => `  <section class="mc-kanban__column">
    <h3 class="mc-kanban__head">${name} <span class="mc-kanban__count">${cards.length}</span></h3>
    <ul class="mc-kanban__list" id="list-${id}" aria-label="${name}">
${cards.join('\n')}
    </ul>
  </section>`).join('\n')}
</div>`; } },
  { id: 'gantt', group: 'planning', name: 'Gantt chart',
    text: 'Tasks over time. <code>--start</code> and <code>--span</code> set the position, <code>--value</code> the progress.',
    html: () => `<div class="mc-card mc-tablewrap" tabindex="0" role="region" aria-label="Project plan">
  <ol class="mc-gantt" style="--columns: 8">
    <li class="mc-gantt__head"><span>Task</span>${[1, 2, 3, 4, 5, 6, 7, 8].map((w) => `<span>W ${w}</span>`).join('')}</li>
    <li><span class="mc-gantt__name">Planning</span><span class="mc-gantt__bar" style="--start: 1; --span: 2; --value: 100">Done</span></li>
    <li><span class="mc-gantt__name">Construction</span><span class="mc-gantt__bar" style="--start: 3; --span: 4; --value: 40">40 %</span></li>
    <li><span class="mc-gantt__name">Acceptance</span><span class="mc-gantt__bar" style="--start: 7; --span: 2">Week 7 to 8</span></li>
  </ol>
</div>` },
  { id: 'popover', group: 'feedback', name: 'Popover and hover card',
    text: 'A popover opens on click. A hover card opens on hover and focus and only adds detail.',
    js: "import { popover } from './mercy.js';\npopover(document.querySelector('#show-filter'), document.querySelector('#filter'));\npopover(document.querySelector('#show-person'), document.querySelector('#person'), { hover: true });",
    html: () => `<button type="button" class="mc-button" id="show-filter">Filter</button>
<div class="mc-popover" id="filter" popover role="dialog" aria-label="Filter">
  <p class="mc-popover__title">State</p>
  <label class="mc-check"><input type="checkbox" checked> Open</label><br>
  <label class="mc-check"><input type="checkbox"> Shipped</label>
</div>
<button type="button" class="mc-button mc-button--quiet" id="show-person" aria-describedby="person">Kim Winter</button>
<div class="mc-popover" id="person" popover="manual">
  <p class="mc-popover__title">Kim Winter</p>
  <p class="mc-muted">Sales, Berlin. Available until 17:00.</p>
</div>` },
  { id: 'sheet', group: 'feedback', name: 'Sheet and drawer',
    text: 'A dialog at the edge of the window. <code>mc-sheet--start</code> opens at the other side, <code>mc-sheet--bottom</code> from below.',
    js: "document.querySelector('#open-sheet').addEventListener('click', () => {\n  document.querySelector('#sheet').showModal();\n});\ndocument.querySelector('#open-drawer').addEventListener('click', () => {\n  document.querySelector('#drawer').showModal();\n});",
    html: () => `<button type="button" class="mc-button" id="open-sheet">Open sheet</button>
<button type="button" class="mc-button" id="open-drawer">Open drawer</button>
${[['sheet', '', 'Order 1042', 'Delivery to Summer Bakery on 14 January.'], ['drawer', ' mc-sheet--bottom', 'Share order', 'Send the order to a colleague.']].map(([id, c, a, b]) => `<dialog class="mc-sheet${c}" id="${id}" aria-labelledby="${id}-title">
  <div class="mc-card__head"><h2 class="mc-card__title" id="${id}-title">${a}</h2></div>
  <div class="mc-panel__body"><p>${b}</p></div>
  <form method="dialog" class="mc-panel__foot"><button class="mc-button">Close</button></form>
</dialog>`).join('\n')}` },
];
