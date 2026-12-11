const math = require('./ex2-math');
const greet = require('./ex2-greet');

console.log('exports.add works:', math.add(2, 3));
console.log('after "exports = ..." the module is still:', typeof math, Object.keys(math));
console.log('module.exports = fn works:', greet('Node'));
