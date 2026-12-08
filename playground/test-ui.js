const fs = require('fs');
const path = require('path');
const assert = require('assert');

global.Asm = require('./asm.js');

const els = {};
function makeEl(id) {
  return (els[id] = {
    id,
    value: '',
    innerHTML: '',
    textContent: '',
    className: '',
    listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; }
  });
}
global.document = { getElementById(id) { return els[id] || makeEl(id); } };

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(m, 'inline script');

new Function(m[1])();

assert.ok(els.src.value.includes('sum_to'), 'sum example loaded');
assert.ok(els.regs.innerHTML.includes('rax'), 'registers rendered');
assert.ok(els.code.innerHTML.includes('mov'), 'code rendered');

els.run.listeners.click();
assert.ok(/程序结束/.test(els.status.textContent), 'run sum: ' + els.status.textContent);
assert.ok(els.status.textContent.includes('0x37'), 'sum result 55');

els.src.value = 'mov rax, 42\nret\n';
els.run.listeners.click();
assert.ok(els.status.textContent.includes('0x2a'), 'edited source reruns: ' + els.status.textContent);

els.src.value = 'bad instruction\n';
els.run.listeners.click();
assert.ok(/解析失败/.test(els.status.textContent), 'parse error shown');

console.log('ui smoke tests passed');
