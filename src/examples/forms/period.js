import { copyField, dateField } from './mercy.js';
for (const input of document.querySelectorAll('.mc-period input')) {
  dateField(input, { labels: { open: 'Choose date', clear: 'Clear' } });
}
copyField(document.querySelector('#order-number'));
