// Source of docs/components.md and dist/examples.json.
const X = '<svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3.5v.01M12 3l9.5 17h-19z"/></svg>';
export const examples = [
  { id: 'button', name: 'Buttons',
    text: 'One primary action per area. The label says what happens.',
    html: () => `<button type="button" class="mc-button mc-button--primary">Save order</button>
<button type="button" class="mc-button">Create copy</button>
<button type="button" class="mc-button mc-button--quiet">Discard</button>
<button type="button" class="mc-button mc-button--quiet-danger">Delete order</button>` },
  { id: 'form', name: 'Form',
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
  { id: 'combobox', name: 'Searchable select',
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
  { id: 'state', name: 'States',
    text: 'A dot and a word. Only warnings and errors get a fill.',
    html: () => `<span class="mc-state">Draft</span>
<span class="mc-state mc-state--info">In progress</span>
<span class="mc-state mc-state--ok">Shipped</span>
<span class="mc-state mc-state--warn">Waiting for stock</span>
<span class="mc-state mc-state--danger">Address missing</span>` },
  { id: 'table', name: 'Table',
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
  { id: 'band', name: 'Notices',
    text: 'First what happened, then what to do.',
    html: () => `<div class="mc-band mc-band--warn">${X}<p>Two items are running low. Reorder by Friday.</p></div>
<div class="mc-band mc-band--danger" role="alert">${X}<p>The order was not saved because the connection dropped. Your input is still here, please save again.</p></div>` },
  { id: 'facts', name: 'Facts and tabs',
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
  { id: 'dialog', name: 'Confirmation',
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
];
