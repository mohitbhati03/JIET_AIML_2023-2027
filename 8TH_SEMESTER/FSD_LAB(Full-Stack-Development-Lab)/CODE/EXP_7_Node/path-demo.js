const path = require('path');
const file = path.join('users', 'student', 'docs', 'report.pdf');

console.log('Joined     :', file);
console.log('Basename   :', path.basename(file));
console.log('Directory  :', path.dirname(file));
console.log('Extension  :', path.extname(file));
console.log('Parsed     :', path.parse(file));
console.log('Normalized :', path.normalize('a/b/../c//d'));
console.log('Relative   :', path.relative('a/b/c', 'a/d'));
console.log('Is absolute:', path.isAbsolute(file));
