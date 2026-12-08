# 3.10 const、volatile、restrict：三种“向编译器许的诺”

**本节的新东西**：`const` 是“我不改”，`volatile` 是“它会被外面改”，`restrict` 是“这两个指针不重叠”。三个词都不产生新的机器动作，但会改变编译器敢不敢优化、敢不敢缓存。

## 先看三个场景

### 场景一：函数只读表

```c
double sum_col(const Table* t, int c);
```

调用者看到 `const`，知道这个函数不会改表；编译器也能假设表在函数里不被写，敢把 `t->cols` 提到循环外。

### 场景二：硬件寄存器

```c
volatile int* status = (volatile int*)0x4000;
while (*status == 0) { }
```

这个地址的值会被硬件改；如果编译器把 `*status` 缓存到寄存器，循环就永远看不到变化。`volatile` 告诉编译器：每次都要真读。

### 场景三：两个指针不重叠

```c
void add(int* restrict a, const int* restrict b, int n) {
    for (int i = 0; i < n; ++i)
        a[i] += b[i];
}
```

`restrict` 是“`a` 和 `b` 指向的块不重叠”的承诺；编译器可以放心地批量读/写，不用每次担心别名。

## 于是我们想到

这三个场景的共同点是：**代码里有些事实，编译器自己推不出来，但程序员知道**。

- “这个函数只读”；
- “这个地址会被外部改”；
- “这两个指针不重叠”。

如果语言能把这些事实写出来，编译器就能少做保守假设；写错了，后果由程序员承担。

## C 给这三个念头起了名

```c
double sum_col(const Table* t, int c);          /* 只读 */
volatile int* status;                            /* 会被外部改 */
void add(int* restrict a, const int* b, int n);  /* 不重叠 */
```

对照机器层：

- `const`：没有专门指令。它主要是编译期约束/诊断；`const` 变量不一定在只读段（局部 `const` 常在栈上）。
- `volatile`：每次访问都生成 `mov`/`store`，不缓存、不删除、不合并；这是机器层能看到的差别。
- `restrict`：没有指令；它是给优化器的别名契约，违反它是 UB。

## 机器层能看到什么

`const` 通常没有专门指令：局部 `const` 还在栈上，只是编译器不让你通过这个名字写；全局 `const` 可能被放进只读段，但这不是语言保证。

`volatile` 能看到差别。比如等硬件把状态改成非 0：

```c
volatile int* status;
while (*status == 0) { }
```

每一轮都必须真读：

```asm
loop:
    mov eax, dword ptr [rdi]
    test eax, eax
    je  loop
```

如果没有 `volatile`，编译器可能把 `*status` 读到寄存器，只读一次，然后死循环——它假设“没人会改这块内存”。`volatile` 告诉它“每次访问都可能有外部效果”，不能缓存、不能删、不能合并。

`restrict` 也能看到差别。`a[i] += b[i]` 如果没有别名信息，编译器要担心“写 `a[i]` 会不会改到 `b[i]`”，每次都得重读 `b[i]`；有了 `restrict`，它知道两块不重叠，可以一次读/批量算。

但 `volatile` 不是“线程安全”：它只保证“每次访问都发生”，不保证原子性/顺序；多线程要用原子/锁。`restrict` 也不是运行时检查：你违反承诺，程序是 UB，编译器不会报错。

## 三个程序里（Stage 07/08）

- A 的 `is_stop(const char* w)`、`by_count(const void* a, const void* b)` 用 `const` 表示“只读”；
- B 的 `Parser` 里 `const char* s` 表示字符串字面量只读；`p->s` 不改内容；
- C 的 `at(const Table* t, ...)` 用 `const` 表示读表；三个程序都没有用 `volatile`/`restrict`，因为它们是单线程、无 MMIO、无别名优化的例子。

## 压缩了什么

这三个词没有压掉机器动作，压掉的是**编译器的不确定性**：

- `const` 让调用者/编译器知道“不会通过这个 lvalue 写”；
- `volatile` 让编译器知道“每次访问都可能有外部效果”，不能优化掉；
- `restrict` 让编译器知道“不会别名”，可以重排/向量化。

代价是：`const` 不是“只读内存”的保证；`volatile` 不是“线程安全”；`restrict`  violation 是 UB。它们是**承诺**，不是运行时检查。

## WG14 为什么这么定

- `const`：C89 引入，主要给接口/诊断用；委员会没有把它定义成“放 ROM”，因为 `const` 变量可能在栈/堆，也可能通过强制转换被改（UB）。它选择“承诺 + 编译期检查”，不增加运行时开销。
- `volatile`：给内存映射 I/O、信号处理等场景用；委员会规定“访问必须严格按抽象机的顺序发生”，但不保证原子/线程安全。它解决“编译器不能假装没看见”，不解决并发。
- `restrict`：C99 引入，给数值/数组代码优化用；委员会用“程序员保证不别名”换优化空间，违反是 UB。它不改变 ABI，只是编译期契约。

三个都是“用承诺换优化/表达力”，不是“新机器功能”。

下一节：`enum`、`union`、位域——给整数、共享存储、位级布局起名。
