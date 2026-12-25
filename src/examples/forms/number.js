import { codeInput, numberField } from './mercy.js';
numberField(document.querySelector('.mc-number'));
codeInput(document.querySelector('.mc-otp'), (code) => console.log(code));
