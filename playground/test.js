const assert = require('assert');
const { Machine } = require('./asm.js');

function run(src) {
  const m = new Machine(src);
  m.run();
  if (m.error) throw new Error(m.error);
  return m;
}

const sum = `
mov rdi, 10
call sum_to
ret

sum_to:
    mov rax, 0
    mov rcx, 1
loop:
    cmp rcx, rdi
    jg  done
    add rax, rcx
    add rcx, 1
    jmp loop
done:
    ret
`;
assert.strictEqual(run(sum).regs.rax, 55n, 'sum 1..10');

const twice = `
mov rdi, 5
call twice_plus
ret

twice_plus:
    push rbp
    mov  rbp, rsp
    sub  rsp, 8
    mov  [rbp-8], rdi
    mov  rax, [rbp-8]
    add  rax, 1
    imul rax, 2
    leave
    ret
`;
assert.strictEqual(run(twice).regs.rax, 12n, 'twice_plus(5)');

const maxTwo = `
mov rdi, 7
mov rsi, 3
call max_two
ret

max_two:
    mov rax, rdi
    cmp rsi, rax
    jle done
    mov rax, rsi
done:
    ret
`;
assert.strictEqual(run(maxTwo).regs.rax, 7n, 'max_two(7,3)');

const swap = `
mov rax, 1
mov rbx, 2
push rax
push rbx
pop rax
pop rbx
ret
`;
const s = run(swap);
assert.strictEqual(s.regs.rax, 2n, 'swap rax');
assert.strictEqual(s.regs.rbx, 1n, 'swap rbx');

const jz = `
mov rax, 0
test rax, rax
jz yes
mov rax, 1
ret
yes:
mov rax, 2
ret
`;
assert.strictEqual(run(jz).regs.rax, 2n, 'jz');

const lea = `
lea rax, [rbp-8]
lea rcx, [rax+rdx*4]
ret
`;
const l = run(lea);
assert.strictEqual(l.regs.rax, 0x7ff8n, 'lea address');
assert.strictEqual(l.regs.rcx, 0x7ff8n, 'lea add');

// 栈帧中间状态
const m = new Machine(twice);
m.step(); // mov rdi,5
m.step(); // call
assert.strictEqual(m.regs.rsp, 0x7ff8n, 'rsp after call');
m.step(); // push rbp
assert.strictEqual(m.regs.rsp, 0x7ff0n, 'rsp after push');
m.step(); // mov rbp,rsp
assert.strictEqual(m.regs.rbp, 0x7ff0n, 'rbp after mov');
m.step(); // sub rsp,8
assert.strictEqual(m.regs.rsp, 0x7fe8n, 'rsp after sub');
m.step(); // mov [rbp-8],rdi
assert.strictEqual(m.read([{ kind: 'disp', value: 0x7fe8n }]), 5n, 'local x');

console.log('all playground tests passed');
