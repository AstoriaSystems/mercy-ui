import { sparkline } from './mercy-charts.js';
sparkline(
  document.querySelector('.mc-tile__trend'),
  [
    31, 33, 30, 34, 36, 32, 29, 33, 37, 35, 38, 34, 36, 40, 37, 33, 38, 41, 39, 42, 38, 40, 44, 41,
    37, 42, 45, 43, 41, 46,
  ],
);
