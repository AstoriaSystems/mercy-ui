import { monthCalendar } from './mercy.js';
monthCalendar(document.querySelector('.mc-month'), {
  year: 2027,
  month: 1,
  locale: 'en-GB',
  events: [
    { date: '2027-01-12', title: 'Delivery' },
    { date: '2027-01-14', title: 'Stocktaking', color: 2 },
  ],
});
