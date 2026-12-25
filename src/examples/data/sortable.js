import { selectRows, sortableTable } from './mercy.js';
const table = document.querySelector('.mc-table');
sortableTable(table);
selectRows(table, (rows) => {
  document.querySelector('.mc-bulkbar').hidden = rows.length === 0;
});
