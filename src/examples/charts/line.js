import { lineChart } from './mercy-charts.js';

// Sample data: one value every 10 minutes
const labels = Array.from({ length: 144 }, (_, i) =>
  new Date(Date.UTC(2027, 0, 14, 0, i * 10)).toISOString().slice(0, 16),
);
const curve = (base, swing) =>
  labels.map(
    (_, i) => base - swing * Math.cos((i - 18) / 23) + 0.3 * Math.sin(i * 1.9) * Math.sin(i * 0.7),
  );
const office = curve(21.7, 2.4);
const archive = curve(17.6, 0.5).map((v, i) => (i > 74 && i < 86 ? null : v));

lineChart(document.querySelector('#temperature'), {
  title: 'Temperature',
  unit: '°C',
  time: true,
  labels,
  series: [
    { name: 'Office', values: office },
    { name: 'Archive', values: archive },
  ],
  limits: [{ name: 'Maximum', value: 26, zone: 'above' }],
});
