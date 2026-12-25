import { fileDrop } from './mercy.js';
fileDrop(document.querySelector('.mc-file'), (files) => console.log(files));
