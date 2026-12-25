import { kanban } from './mercy.js';
kanban(document.querySelector('.mc-kanban'), ({ card, to, index }) =>
  console.log(card.id, to.id, index),
);
