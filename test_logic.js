'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Exercise the actual application functions with a small DOM stub.
const element = { addEventListener() {}, querySelectorAll() { return []; } };
const context = {
  URLSearchParams, location: { search: '?table=03' },
  localStorage: { getItem() { return null; }, setItem() {} },
  document: { getElementById() { return Object.create(element); }, addEventListener() {} }
};
const source = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
vm.createContext(context);
vm.runInContext(source + '\nglobalThis.logic = { orderItems, total, tableBill, advance, esc };', context);
const { orderItems, total, tableBill, advance, esc } = context.logic;
test('one Paneer Tikka costs 229', () => assert.equal(total(orderItems({paneer: 1})), 229));
test('unknown and invalid item quantities are excluded', () => assert.equal(orderItems({unknown: 4, paneer: 0, naan: 1.5}).length, 0));
test('quantity is capped at 12', () => assert.equal(orderItems({paneer: 99})[0].qty, 12));
test('unpaid bills are specific to the selected table', () => {
  const rows = [{table:'03', payment:null}, {table:'04', payment:null}, {table:'03', payment:'UPI'}];
  assert.equal(tableBill(rows, '03').length, 1);
});
test('kitchen stages advance and stop at Served', () => {
  assert.equal(advance('Queued'), 'Preparing');
  assert.equal(advance('Preparing'), 'Ready');
  assert.equal(advance('Ready'), 'Served');
  assert.equal(advance('Served'), 'Served');
});
test('user notes are escaped for HTML', () => assert.equal(esc('<script>"&'), '&lt;script&gt;&quot;&amp;'));
