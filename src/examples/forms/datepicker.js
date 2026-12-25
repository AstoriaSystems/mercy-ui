import { calendar, popover } from './mercy.js';
const button = document.querySelector('#delivery-date');
const panel = document.querySelector('#delivery-calendar');
const { hide } = popover(button, panel);
calendar(panel.querySelector('.mc-calendar'), {
  value: '2027-01-14',
  min: '2027-01-04',
  locale: 'en-GB',
  onChange(date) {
    button.textContent = new Date(`${date}T00:00`).toLocaleDateString('en-GB', {
      dateStyle: 'medium',
    });
    hide();
    button.focus();
  },
});
