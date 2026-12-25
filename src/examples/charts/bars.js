import { barChart } from './mercy-charts.js';
barChart(document.querySelector('#stock'), {
  title: 'Stock by item',
  horizontal: true,
  labels: ['Desk lamp', 'Shelf', 'Office chair', 'Filing cabinet'],
  series: [{ name: 'Stock', values: [148, 96, 41, 18] }],
});
