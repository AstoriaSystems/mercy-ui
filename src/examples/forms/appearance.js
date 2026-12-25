import { setAppearance } from './mercy.js';
document.querySelector('.mc-themes').addEventListener('change', (event) => {
  setAppearance({ theme: event.target.value });
});
