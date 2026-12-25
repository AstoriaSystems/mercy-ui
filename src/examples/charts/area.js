import { lineChart } from './mercy-charts.js';

// Sample data: one value per day
const labels = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
);
const values = labels.map((_, i) =>
  Math.round(
    (420 + i * 0.7 + 60 * Math.sin(i / 40) + 45 * Math.sin(i * 1.9) * Math.sin(i * 0.7)) *
      ((i + 3) % 7 > 4 ? 0.45 : 1),
  ),
);

lineChart(document.querySelector('#visitors'), {
  title: 'Requests per day',
  area: true,
  time: true,
  labels,
  series: [{ name: 'Requests', values }],
});
