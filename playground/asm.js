// 教学用 x86-64 子集解释器：只支持第二章的九组指令。
// 浏览器里挂到 window.Asm；Node 里可 require 做测试。
(function (global) {
  'use strict';

  const MASK = (1n << 64n) - 1n;
  const SIGN = 1n << 63n;
  const STACK_BASE = 0x8000;
  const REGS = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp'];

  function parseNumber(text) {
    const s = String(text).trim();
    if (!s) throw new Error('空数字');
    if (s[0] === '-') return -parseNumber(s.slice(1));
    if (/^0x[0-9a-f]+$/i.test(s)) return BigInt(s);
    if (/^\d+$/.test(s)) return BigInt(s);
    throw new Error('看不懂的数字: ' + s);
  }

  function splitTerms(expr) {
    return expr.replace(/-/g, '+-').split('+').map(s => s.trim()).filter(Boolean);
  }

  function parseAddress(expr) {
    const parts = [];
    for (let t of splitTerms(expr)) {
      let sign = 1n;
      if (t[0] === '-') { sign = -1n; t = t.slice(1).trim(); }
      if (t.includes('*')) {
        const [r, n] = t.split('*').map(s => s.trim());
        if (!REGS.includes(r)) throw new Error('坏的索引寄存器: ' + r);
        const scale = Number(n);
        if (![1, 2, 4, 8].includes(scale)) throw new Error('比例只能是 1/2/4/8: ' + n);
        parts.push({ kind: 'index', reg: r, scale, sign });
      } else if (REGS.includes(t)) {
        parts.push({ kind: 'base', reg: t, sign });
      } else {
        parts.push({ kind: 'disp', value: sign * parseNumber(t) });
      }
    }
    if (!parts.length) throw new Error('空地址');
    return parts;
  }

  function parseOperand(text) {
    const s = String(text).trim();
    if (s.startsWith('[') && s.endsWith(']')) {
      return { kind: 'mem', parts: parseAddress(s.slice(1, -1)) };
    }
    if (REGS.includes(s)) return { kind: 'reg', name: s };
    if (/^[A-Za-z_]\w*$/.test(s)) return { kind: 'label', name: s };
    return { kind: 'imm', value: parseNumber(s) };
  }

  const ARITY = {
    mov: 2, lea: 2, add: 2, sub: 2, imul: 2, cmp: 2, test: 2,
    jmp: 1, je: 1, jz: 1, jne: 1, jnz: 1, jl: 1, jle: 1, jg: 1, jge: 1,
    push: 1, pop: 1, call: 1, ret: 0, leave: 0, nop: 0
  };

  function assemble(source) {
    const labels = Object.create(null);
    const code = [];
    const lines = String(source).split(/\r?\n/);
    for (let n = 0; n < lines.length; n++) {
      let line = lines[n].replace(/;.*$/, '').trim();
      if (!line) continue;
      const lm = line.match(/^([A-Za-z_]\w*):\s*(.*)$/);
      if (lm) {
        labels[lm[1]] = code.length;
        line = lm[2].trim();
        if (!line) continue;
      }
      const sp = line.search(/\s/);
      const mnemonic = (sp < 0 ? line : line.slice(0, sp)).toLowerCase();
      const rest = sp < 0 ? '' : line.slice(sp).trim();
      if (!(mnemonic in ARITY)) throw new Error('第 ' + (n + 1) + ' 行：不认识的指令 ' + mnemonic);
      const ops = rest ? rest.split(',').map(parseOperand) : [];
      if (ops.length !== ARITY[mnemonic]) {
        throw new Error('第 ' + (n + 1) + ' 行：' + mnemonic + ' 需要 ' + ARITY[mnemonic] + ' 个操作数');
      }
      code.push({ mnemonic, ops, line: n + 1, text: line });
    }
    if (!code.length) throw new Error('程序是空的');
    return { code, labels };
  }

  class Machine {
    constructor(source) {
      const assembled = assemble(source);
      this.code = assembled.code;
      this.labels = assembled.labels;
      this.reset();
    }

    reset() {
      this.regs = Object.create(null);
      for (const r of REGS) this.regs[r] = 0n;
      this.regs.rsp = BigInt(STACK_BASE);
      this.regs.rbp = BigInt(STACK_BASE);
      this.mem = new Map();
      this.rip = 0;
      this.flags = { zf: false, sf: false, of: false, cf: false };
      this.halted = false;
      this.error = null;
      this.steps = 0;
    }

    addr(parts) {
      let a = 0n;
      for (const p of parts) {
        if (p.kind === 'base') a += p.sign * this.regs[p.reg];
        else if (p.kind === 'index') a += p.sign * this.regs[p.reg] * BigInt(p.scale);
        else a += p.value;
      }
      return Number(a);
    }

    read(parts) {
      const a = this.addr(parts);
      let v = 0n;
      for (let i = 0; i < 8; i++) v |= BigInt(this.mem.get(a + i) || 0) << BigInt(8 * i);
      return v & MASK;
    }

    write(parts, value) {
      const a = this.addr(parts);
      const v = value & MASK;
      for (let i = 0; i < 8; i++) this.mem.set(a + i, Number((v >> BigInt(8 * i)) & 0xffn));
    }

    get(op) {
      if (op.kind === 'imm') return op.value & MASK;
      if (op.kind === 'reg') return this.regs[op.name];
      if (op.kind === 'mem') return this.read(op.parts);
      throw new Error('这里不能使用标签: ' + op.name);
    }

    set(op, value) {
      if (op.kind === 'reg') { this.regs[op.name] = value & MASK; return; }
      if (op.kind === 'mem') { this.write(op.parts, value); return; }
      throw new Error('不能写立即数');
    }

    push(value) {
      this.regs.rsp = (this.regs.rsp - 8n) & MASK;
      this.write([{ kind: 'base', reg: 'rsp', sign: 1n }], value);
    }

    pop() {
      const v = this.read([{ kind: 'base', reg: 'rsp', sign: 1n }]);
      this.regs.rsp = (this.regs.rsp + 8n) & MASK;
      return v;
    }

    setSub(a, b) {
      const r = (a - b) & MASK;
      this.flags.zf = r === 0n;
      this.flags.sf = (r & SIGN) !== 0n;
      this.flags.of = (((a ^ b) & (a ^ r) & SIGN) !== 0n);
      this.flags.cf = (a & MASK) < (b & MASK);
      return r;
    }

    setAdd(a, b) {
      const r = (a + b) & MASK;
      this.flags.zf = r === 0n;
      this.flags.sf = (r & SIGN) !== 0n;
      this.flags.of = (((a ^ r) & (b ^ r) & SIGN) !== 0n);
      this.flags.cf = r < (a & MASK);
      return r;
    }

    setLogic(r) {
      this.flags.zf = r === 0n;
      this.flags.sf = (r & SIGN) !== 0n;
      this.flags.of = false;
      this.flags.cf = false;
    }

    condition(mnemonic) {
      const f = this.flags;
      switch (mnemonic) {
        case 'je': case 'jz': return f.zf;
        case 'jne': case 'jnz': return !f.zf;
        case 'jl': return f.sf !== f.of;
        case 'jle': return f.zf || f.sf !== f.of;
        case 'jg': return !f.zf && f.sf === f.of;
        case 'jge': return f.sf === f.of;
        default: return false;
      }
    }

    labelIndex(op) {
      if (op.kind !== 'label') throw new Error('跳转目标必须是标签');
      const idx = this.labels[op.name];
      if (idx === undefined) throw new Error('找不到标签 ' + op.name);
      return idx;
    }

    execute(inst) {
      const m = inst.mnemonic;
      const ops = inst.ops;
      switch (m) {
        case 'nop':
          this.rip++; return;
        case 'mov':
          this.set(ops[0], this.get(ops[1])); this.rip++; return;
        case 'lea': {
          if (ops[0].kind !== 'reg') throw new Error('lea 的目的必须是寄存器');
          this.set(ops[0], BigInt(this.addr(ops[1].parts)) & MASK);
          this.rip++; return;
        }
        case 'add': {
          const a = this.get(ops[0]), b = this.get(ops[1]);
          this.set(ops[0], this.setAdd(a, b)); this.rip++; return;
        }
        case 'sub': {
          const a = this.get(ops[0]), b = this.get(ops[1]);
          this.set(ops[0], this.setSub(a, b)); this.rip++; return;
        }
        case 'imul': {
          const a = this.get(ops[0]), b = this.get(ops[1]);
          this.set(ops[0], (a * b) & MASK); this.rip++; return;
        }
        case 'cmp': {
          const a = this.get(ops[0]), b = this.get(ops[1]);
          this.setSub(a, b); this.rip++; return;
        }
        case 'test': {
          const a = this.get(ops[0]), b = this.get(ops[1]);
          this.setLogic(a & b); this.rip++; return;
        }
        case 'jmp':
          this.rip = this.labelIndex(ops[0]); return;
        case 'je': case 'jz': case 'jne': case 'jnz':
        case 'jl': case 'jle': case 'jg': case 'jge':
          if (this.condition(m)) this.rip = this.labelIndex(ops[0]);
          else this.rip++;
          return;
        case 'push':
          this.push(this.get(ops[0])); this.rip++; return;
        case 'pop':
          this.set(ops[0], this.pop()); this.rip++; return;
        case 'call': {
          const target = this.labelIndex(ops[0]);
          this.push(BigInt(this.rip + 1));
          this.rip = target;
          return;
        }
        case 'ret': {
          if (this.regs.rsp >= BigInt(STACK_BASE)) { this.halted = true; return; }
          this.rip = Number(this.pop());
          return;
        }
        case 'leave':
          this.regs.rsp = this.regs.rbp;
          this.regs.rbp = this.pop();
          this.rip++;
          return;
        default:
          throw new Error('没有实现: ' + m);
      }
    }

    snapshot() {
      const start = Number(this.regs.rsp);
      const stack = [];
      for (let i = 0; i < 12; i++) {
        const a = start + i * 8;
        stack.push({ addr: a, value: this.read([{ kind: 'disp', value: BigInt(a) }]) });
      }
      const inst = this.rip >= 0 && this.rip < this.code.length ? this.code[this.rip] : null;
      return {
        rip: this.rip,
        line: inst ? inst.line : null,
        text: inst ? inst.text : '',
        regs: Object.assign({}, this.regs),
        flags: Object.assign({}, this.flags),
        rsp: Number(this.regs.rsp),
        rbp: Number(this.regs.rbp),
        stack,
        halted: this.halted,
        error: this.error,
        steps: this.steps
      };
    }

    step() {
      if (this.halted) return this.snapshot();
      if (this.rip < 0 || this.rip >= this.code.length) {
        this.halted = true;
        this.error = 'rip 跑出程序范围';
        return this.snapshot();
      }
      try {
        this.execute(this.code[this.rip]);
        this.steps++;
      } catch (e) {
        this.error = e.message;
        this.halted = true;
      }
      return this.snapshot();
    }

    run(maxSteps) {
      const limit = maxSteps || 10000;
      let n = 0;
      while (!this.halted && n < limit) {
        this.step();
        n++;
      }
      if (!this.halted && n >= limit) this.error = '步数太多，可能死循环';
      return this.snapshot();
    }
  }

  const api = { assemble, Machine, REGS, STACK_BASE, MASK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Asm = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
