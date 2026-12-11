// Exercise 1: readFileSync against readFile.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'notes.txt');

console.log('1. before readFileSync');
fs.readFileSync(file, 'utf8'); // nothing else can run until the file is read
console.log('2. after readFileSync (it blocked here)');

console.log('3. before readFile');
fs.readFile(file, 'utf8', (err) => {
  if (err) throw err;
  console.log('5. readFile finished (its callback ran later)');
});
console.log('4. after calling readFile (the program did not wait)');
