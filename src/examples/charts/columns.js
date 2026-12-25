import { barChart } from './mercy-charts.js';

// Sample data: one value per day
const labels = Array.from({ length: 61 }, (_, i) =>
  new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10),
);
const orders = (base) =>
  labels.map((_, i) =>
    Math.round((base + i * 0.3 + 5 * Math.sin(i * 1.9)) * (i % 7 && i % 7 < 6 ? 1 : 0.4)),
  );

barChart(document.querySelector('#revenue'), {
  title: 'Orders per day',
  time: true,
  labels,
  series: [
    { name: 'Online', values: orders(34) },
    { name: 'Store', values: orders(20) },
  ],
  stacked: true,
});
