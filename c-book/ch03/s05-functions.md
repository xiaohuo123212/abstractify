# 3.5 函数：调用协议的名字

**本节的新东西**：不是“C 有函数”，而是“你先被每个调用点都要手写参数搬运/栈帧/返回逼得想要一个名字，C 把这个名字叫函数签名”。

第二章的 [ch02-subroutines.md](../ch02-subroutines.md) 已经讲过：汇编里的子程序是**第一次抽象**——因为重复代码太烦，把代码收成一份，用 `call`/`ret` 进去出来。这一节讲 C 的**第二次抽象**：给子程序加签名、类型、作用域，让编译器替你摆调用协议。

## 先自己写一遍

任务：写一个 `twice(x) = (x+1)*2`，在主程序里调一次。

先这样写：

```asm
main:
    push rbp
    mov  rbp, rsp
    sub  rsp, 16
    mov  dword ptr [rbp-4], 5     ; a = 5
    mov  edi, dword ptr [rbp-4]   ; 参数 x = a
    call twice
    mov  dword ptr [rbp-8], eax   ; b = 返回值
    ...
    leave
    ret

twice:
    push rbp
    mov  rbp, rsp
    mov  dword ptr [rbp-4], edi   ; 参数 x
    mov  eax, dword ptr [rbp-4]
    add  eax, 1
    imul eax, 2
    leave
    ret
```

能跑。你记住了：参数放 `edi`，返回值在 `eax`，调用前要建栈帧，调用后要取 `eax`。

## 再调三次，再写一遍

现在在三个地方调 `twice`，还要调 `square`、`sum`。每个调用点你都要重复：

```asm
    mov edi, ...
    call twice
    mov ..., eax
```

如果参数是两个、三个，你要记住 `rdi`/`rsi`/`rdx` 的顺序；如果函数内部用了 `rbx`/`r12`，你还要保存/恢复；递归时每一层都要建帧。

## 调用点一多，协议就重复

你烦的不是“跳过去再跳回来”，是：

- 参数放哪个寄存器、顺序是什么；
- 返回值从哪取；
- 栈帧多大、哪些寄存器要保存；
- 每个调用点都要重复同样的搬运；
- 递归时帧怎么叠、局部变量怎么不互相踩。

于是我们想到：

> 能不能只写“函数名(参数)”，让编译器去摆寄存器、建栈帧、取返回值？

## 把念头写成签名

于是我们写下：

```text
int twice(int x) {
    return (x + 1) * 2;
}

b = twice(a);
```

这里有：函数名、参数类型、返回类型、调用写法；没有 `edi`、没有 `push rbp`、没有 `call`。

## C 给这个草案起了名

C 的写法：

```c
int twice(int x) {
    return (x + 1) * 2;
}

int main(void) {
    int a = 5;
    int b = twice(a);
}
```

对照汇编：

- `twice:` 标签 → `int twice(int x)` 的函数名和签名；
- `push rbp` / `mov rbp, rsp` / `sub rsp, ...` → 函数入口和局部空间；C 只写 `{ ... }`；
- `mov [rbp-4], edi` → 参数 `x`；C 在签名里写 `int x`；
- `call twice` → `twice(a)`；
- `mov eax, ...` / `leave` / `ret` → `return ...;` 和函数结束。

C 隐去了：参数寄存器、栈帧大小、局部变量偏移、返回值怎么取、保存哪些寄存器。`call`/`ret` 还在，只是不用你摆协议。

## 按值传递：C 的一个选择

C 默认**按值传递**：

```c
int twice(int x) {
    return (x + 1) * 2;
}

int main(void) {
    int a = 5;
    int b = twice(a);   /* 按值传，a 不变 */
}
```

`twice` 拿到的是 `a` 的副本，改副本不影响 `a`。要改调用者的变量，得显式传地址（`int*`）。这是 C 面向系统编程的选择：值传递的语义简单，指针/引用要改就明说。

C 还允许递归：每次 `call` 压一个返回地址，栈上多一帧，局部变量各自独立。B 的 `parse_expr`/`parse_term`/`parse_factor` 就是三层互相递归。

## 函数指针：函数也能当数据

A 的 `qsort` 是函数指针的例子：

```c
qsort(freq, (size_t)n, sizeof(WordCount), by_count);
```

`qsort` 不知道你按什么排序，它只调用你给的 `by_count`。机器层就是把函数地址传进去，`qsort` 用 `call` 间接调用。

## 三个程序里（Stage 05-func）

这一阶段把 04 的代码收成函数，任务/结果不变：

- A：`int count(const char* s)` 数长度，`main` 调它（3）。
- B：`int eval(int a,int b,int c)` 做检查 + 循环，`main` 调它（9）。
- C：`int at(const int* data,int rows,int cols,int r,int c)` 做检查 + 地址，`main` 调它（5）。

Stage 05 的完整代码在 [`stages/05-func`](../../samples/ch3/stages/05-func/)，用退出码验证（`3/9/5`）。

## 压缩了什么

`call`、`ret`、栈帧都还在；压掉的是“参数放哪个寄存器、返回值怎么取、局部变量在哪个偏移、保存哪些寄存器、栈怎么对齐”。

C 用函数签名把这一套 ABI 账压成 `int twice(int x)`：你写参数和返回值，调用协议由编译器/ABI 排。

## 设计取舍（标准 + 推断）

> 标注：[标准] 条款见 [SOURCES.md](../SOURCES.md)；没有文献支撑的内容标为 [推断]。

问题：函数传参是复制，还是让函数直接改调用者的变量？复制好推理，但改值要绕；直接改方便，但隐藏别名。

两条路：

1. 默认按引用（一些语言）——写起来短，但函数可能悄悄改你的变量，推理难；
2. 默认按值，要改就显式传指针——C 选的路。

C 选按值，是为了让“函数只拿到副本”成为默认，副作用必须用 `*`/`&` 明说；这对系统编程很重要（你知道哪一行改了内存）。代价是结构体按值传会复制，可能贵，所以常见 `T*`。

调用约定（参数放哪、栈怎么长）C 标准不规定，交给 ABI；因为不同机器的寄存器/栈不同，语言层不该背这个包袱。

**展开验证**：函数调用最终就是 `call` + 栈帧 + `ret`；参数/返回值的位置由 ABI 定；递归就是帧一层层叠。

函数还能收“数量不定的参数”（`...`），并入 3.14 库函数一起讲；那是另一套协议，不是本节的多参数签名。

下一节：数组。
