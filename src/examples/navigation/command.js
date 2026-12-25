import { command } from './mercy.js';
const { open } = command(document.querySelector('.mc-command'), (value) => console.log(value));
document.querySelector('#open-command').addEventListener('click', open);
