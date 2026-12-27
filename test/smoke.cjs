// a check of the built package, for the Node.js versions which the tests do not run on
const { strictEqual } = require('assert');
// another build can be checked by giving its path, relative to this file
const { createSearch } = require(process.argv[2] || '../dist/index.cjs.js');

const list = [{ title: 'Star Wars' }, { title: 'Война и мир' }, { title: '華為P30' }];
const search = createSearch('title')(list);

strictEqual(search('war').length, 1);
strictEqual(search('мир')[0], list[1]);
strictEqual(search('p30')[0], list[2]);
strictEqual(search('').length, 3);

console.log(`Node.js ${process.versions.node}: ok`);
