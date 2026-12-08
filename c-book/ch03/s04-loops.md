# 3.4 循环：让回跳有个形状

**本节的新东西**：不是“C 有 for”，而是“你先被 `loop:`/`done:`、`break`/`continue` 逼得想要结构化的循环，C 把这些愿望叫 while/for/do”。

## 先自己写一遍

任务：读一串数，遇到 0 停止，求前面的和。

先这样写：

```asm
    mov rax, 0          ; sum
loop:
    mov rcx, [ptr]      ; 读一个数
    test rcx, rcx
    je  done            ; 是 0 就退出
    add rax, rcx        ; sum += x
    add ptr, 8
    jmp loop
done:
```

能跑。你用了 `loop:`/`done:`，用 `test`/`je` 判断“是不是 0”。

## 加一个“跳过负数”，再写一遍

现在负数不累加，但继续读。你需要一个“跳到下一次迭代”的标签：

```asm
    mov rax, 0
loop:
    mov rcx, [ptr]
    test rcx, rcx
    je  done
    test rcx, rcx
    js  next            ; 负数就跳过
    add rax, rcx
next:
    add ptr, 8
    jmp loop
done:
```

再要求“累加到超过 100 就提前停”，你又得加一个 `break` 标签。循环里每多一种“提前走”，就多一个标签、多一个 `jmp`。

## 循环一复杂，标签就乱

你烦的不是“比较和加法”，是：

- `loop:`/`done:`/`next:` 的命名和配对；
- `break` 要跳哪、`continue` 要跳哪；
- 嵌套两层时，`break` 跳内层还是外层；
- 漏写 `add ptr, 8` 就死循环，漏写 `jmp loop` 就只做一次。

写到这里，自然想到：

> 能不能把“只要条件成立就一直做”写成一个块，用 `break`/`continue` 表示“提前走”，不用自己起标签？

## 先把它写成字

于是我们写下：

```text
sum = 0
while 读到的数 != 0:
    if 数是负数:
        continue
    sum += 数
    if sum > 100:
        break
```

这里有：条件、循环体、`break`、`continue`，没有标签。

## C 给这个草案起了名

C 的写法：

```c
int sum = 0;
while (scanf("%d", &x) == 1 && x != 0) {
    if (x < 0) continue;
    sum += x;
    if (sum > 100) break;
}
```

对照汇编：

- `loop:` → `while` 的块开始；
- `test rcx, rcx` / `je done` → `x != 0` 的条件；
- `add rax, rcx` → `sum += x;`；
- `js next` + `next:` → `continue`：跳到增量/条件处；
- 跳出循环的 `done:` → `break`；
- `jmp loop` → `while` 的回跳。

C 隐去了：标签、`break`/`continue` 的目标、回跳写在哪、嵌套时跳哪层。`test`/`je`/`jmp` 还在，只是骨架不用你搭。

## for、while、do 的分工

C 把循环写成三种，对应你不同的“想要”：

```c
for (int i = 0; i < n; ++i) sum += i;   /* 有明确的初始化/条件/增量 */
while (x != 0) { ... }                   /* 只知道“条件成立就一直做” */
do { ... } while (x != 0);               /* 先做一次，再看条件 */
```

`for` 和 `while` 在机器层是同一套“比较 + 回跳”；`do` 只是把“先做一次”放在比较之前。C89 要求循环变量在循环外声明；C99 才允许 `for (int i = ...)`，作用域收窄到循环体。

## 三个程序里（Stage 04-loop）

这一阶段把 03 里的手写循环改成 `for`，任务/结果不变：

- A：用 `for` 数 `"cat"` 的长度（还是 3）。
- B：用 `for` 把 `(a+b)` 累加 `c` 次（还是 9）。
- C：用 `for` 累加行偏移 `r*3`，再加列 `c`（还是 5）。

Stage 04 的完整代码在 [`stages/04-loop`](../../samples/ch3/stages/04-loop/)，用退出码验证（`3/9/5`）。

## 压缩了什么

`cmp`、`add`、`jmp` 还在；压掉的是“初始化放哪、条件写哪、增量写哪、标签叫什么、`break`/`continue` 跳哪、嵌套几层”。

C 用 `for` 把初始化、条件、增量收进一行，用 `break`/`continue` 给两种跳转起名；循环骨架的账不用每次重排。

## 设计取舍（标准 + 推断）

> 标注：[标准] 条款见 [SOURCES.md](../SOURCES.md)；没有文献支撑的内容标为 [推断]。

问题：C89 要求变量在块开头声明，循环变量常常泄漏到循环外；C99 想让它只在循环里活，但又不能破坏老代码。

标准可选的做法（[推断]）：

1. 只允许新写法——干净，但老代码编不过；
2. 只允许旧写法——保守，但循环变量污染作用域；
3. 两种都允许，`for (int i=...)` 可选——C99 选的路。

`for` 的语义（初始化一次、每轮先条件、体后增量）也是这么定的：它正好对应汇编的“初始化 + 比较 + 体 + 增量 + 回跳”，既好实现又好预测。`break`/`continue` 规定跳最内层/跳增量，避免歧义。

**展开验证**：`for` 最终就是初始化 + 比较 + 循环体 + 增量 + `jmp`；`break`/`continue` 就是跳到循环外/增量处。

下一节：函数。
