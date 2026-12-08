# 3.9 switch 与 goto：多路分支和显式跳转

**本节的新东西**：`switch` 是“一串比较 + 跳转”的名字；`case` 是“相等就跳到这里”的名字；`break` 是“跳出这张表”的名字；`goto` 是“给 `jmp` 起个名字”。

## 先自己写一遍

任务：按一个整数 `op` 做不同的事——0 加、1 减、2 乘、3 除，其他报错。

先这样写：

```asm
    cmp eax, 0
    je  L_add
    cmp eax, 1
    je  L_sub
    cmp eax, 2
    je  L_mul
    cmp eax, 3
    je  L_div
    jmp L_bad

L_add:
    ...
    jmp L_end
L_sub:
    ...
    jmp L_end
L_mul:
    ...
    jmp L_end
L_div:
    ...
    jmp L_end
L_bad:
    ...
L_end:
```

能跑，但每个分支都要自己起标签、自己写 `jmp L_end`；少一个就掉进下一个分支。

## 再加几个分支

现在有 8 个操作码，还是连续的 0..7。比较链越来越长；如果操作码是稀疏的（0、10、100），比较链还是这么长。

写到这里，难免会想：

> 能不能把“等于哪个值就跳到哪”写成一个表，让编译器去生成比较链或跳转表？

## 于是我们写下这个念头

```text
switch (op) {
case 0: 加; break;
case 1: 减; break;
case 2: 乘; break;
case 3: 除; break;
default: 报错;
}
```

这里有几样东西：一个被比较的值、一组“等于就做”的常量、一个默认分支、一个“做完就走”的 `break`。

## C 给这个念头起了名

```c
switch (op) {
case 0:
    result = a + b;
    break;
case 1:
    result = a - b;
    break;
case 2:
    result = a * b;
    break;
case 3:
    if (b == 0) goto bad;
    result = a / b;
    break;
default:
    goto bad;
}
```

对照：

- `cmp eax, 0` / `je L_add` → `case 0:`；
- `cmp eax, 1` / `je L_sub` → `case 1:`；
- `jmp L_end` → `break;`；
- `jmp L_bad` → `default:` 或 `goto bad;`；
- 一串 `cmp`/`je` → 编译器可能生成比较链，也可能生成跳转表。

如果 `case` 密集，编译器常生成跳转表：

```asm
    cmp eax, 7
    ja  L_default
    jmp qword ptr [table + rax*8]
```

如果稀疏，就比较链。C 标准不规定用哪种，只规定语义；选哪种是编译器的优化。

## 为什么会有 fallthrough

C 的 `case` 默认**往下掉**：一个 `case` 没有 `break`，就继续执行下一个 `case` 的代码。这不是 bug，是语言规定：

```c
case 0:
case 1:
    /* 0 和 1 共用这段 */
    break;
```

多个 `case` 可以叠在一起共用一段代码，这是 fallthrough 的用处；代价是忘了 `break` 就会掉下去。后来的语言（如 Go）默认不 fallthrough，C 保留了它，因为现有代码和代码生成都依赖这个语义。

## goto：给 jmp 起名字

`goto label;` 就是 `jmp label`，`label:` 就是汇编标签。C 保留它，主要用于：

- 多层循环里“一次跳出到函数末尾”；
- 错误处理：一串资源分配失败后，统一跳到 `cleanup`；
- 生成的代码/状态机。

在没有析构函数的 C 里，`goto cleanup` 是最常见的“统一收尾”写法。C++ 有 RAII 后，这种用法少了，但 `goto` 仍在。

C 还有 `setjmp`/`longjmp`：一种跨函数的非局部跳转，常用于错误恢复；它和 `goto` 不是一回事，本书只提，不展开。

## 三个程序里（Stage 09-control）

- A：`if (s[0] == 'c') goto yes; return 0; yes: return 3;`——用 `goto` 做一个显式跳转。
- B：`switch (op)`，`op = 2` 走 `case 2`，返回 3。
- C：`switch (code)`，`code = 1` 返回 5，`default` 返回 9。

Stage 09 的完整代码在 [`stages/09-control`](../samples/ch3/stages/09-control/)，退出码 `3/3/5`。

## 压缩了什么

`cmp`/`je`/`jmp` 还在；压掉的是“每个分支的标签、比较链、跳出分支的 `jmp`、默认分支的落点”。

C 用 `switch` 把“多路相等跳转”压成一张表；用 `break` 把“跳出这张表”压成一个词；用 `goto` 把“显式 `jmp`”压成标签跳转。跳转表还是比较链由编译器选，C 只保证“该走哪条”。

## WG14 为什么这么定

问题：多路分支在系统代码里很常见；如果只有 `if/else`，代码长、比较多；如果引入新的“模式匹配”语法，又要改语义/实现。

WG14 的选择：

- `switch` 只接受整数表达式，`case` 必须是整数常量表达式；这样可以直接映射到比较/跳转表，不用运行时类型判断。
- 默认 fallthrough，而不是默认 `break`；这样多个 `case` 可以共用代码，生成器也好写；代价是忘 `break` 的 bug。
- `default` 可选；没有匹配又不写 `default`，就什么都不做。
- `goto` 保留；C 没有析构/异常，统一 cleanup 需要它；标准只限制“不能跳到别的函数/变长数组作用域内”，不禁止使用。

代价是 `switch` 容易漏 `break`、`goto` 容易写乱；好处是贴近机器、零运行时开销、能生成跳转表。C++ 后来用 `enum class`、`[[fallthrough]]`、RAII 缓解这些问题，但没有删掉 `switch`/`goto`。

下一节：`const`、`volatile`、`restrict`——三个限定符，三种“向编译器许的诺”。
