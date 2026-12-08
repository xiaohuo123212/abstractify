# 3.7 结构体与字符串：偏移与结尾

**本节的新东西**：不是“C 有 struct”，而是“你先被成员偏移、填充、字符串找 0 逼得想要成员名和一个结尾约定，C 把这两样叫 struct 和 0 结尾字符串”。

## 先自己写一遍：结构体

任务：一块数据有 `x`、`y` 两个 `double`，把 3.0 写到 `y`。

先这样写：

```asm
    movsd xmm0, qword ptr [rip + .LC0]   ; 3.0
    movsd qword ptr [rbp-8], xmm0        ; y 在偏移 8
```

你在脑子里记：`x` 在 0，`y` 在 8。

## 加一个字段，再写一遍

现在在 `x` 和 `y` 之间加一个 `char tag`。`x` 还在 0，`tag` 在 8，`y` 要 8 字节对齐，所以 `tag` 后面补 7 字节，`y` 在 16；整个结构体从 16 变成 24，整块起点也从 `rbp-16` 挪到 `rbp-24`：

```asm
    movsd qword ptr [rbp-24], xmm0 ; x 在偏移 0
    mov byte ptr [rbp-16], 'A'     ; tag 在偏移 8
    movsd qword ptr [rbp-8], xmm0  ; y 在偏移 16
```

你每加一个字段，就要重算所有偏移和填充；如果字段顺序换一下，填充又变。

## 字段一加，偏移全变

你烦的不是“读写 8 字节”，是：

- 每个成员在哪个偏移；
- 中间补几字节；
- 对齐到几；
- 结构体作为参数怎么传（寄存器还是隐藏指针）。

于是我们想到：

> 能不能给成员起名字，让编译器按类型算偏移和填充？

## 先把念头写下来

于是我们写下：

```text
struct Point {
    double x;
    double y;
};

p.y = 3.0;
```

`p.y` 就是“成员名”，偏移由编译器算。

## C 给这个草案起了名

C 的写法：

```c
struct Point {
    double x;
    double y;
};

struct Point p;
p.y = 3.0;
```

对照汇编：

- `[rbp-8]` → `p.y`：`y` 在 `Point` 的偏移 8；
- `movsd qword ptr [rbp-8], xmm0` → `p.y = 3.0;`；
- 结构体定义 → 告诉编译器“`x` 在 0，`y` 在 8”。

混排的版本：

```c
struct S {
    char c;
    int  i;
};
```

- `char c` → 偏移 0，1 字节；
- 3 字节填充 → 为了让 `int` 对齐到 4；
- `int i` → 偏移 4，4 字节；
- `sizeof(S)` → 8。

同一块地址还可以用 `union` 解释成不同类型（`union Value { int i; double d; };`），位域则把几个小整数塞进一个存储单元；它们不是三个程序的主线，详见 [附录](appendix-rare.md)。

C 隐去了：每个成员的偏移、填充几字节、对齐到几、结构体作为参数怎么传。成员访问还是 `base + offset`，只是 `p.y` 替你写。

## 字符串：先自己写一遍

任务：求一个字符串的长度。

先这样写：

```asm
; rdi = 字符串指针；rax = 长度
    xor eax, eax
loop:
    cmp byte ptr [rdi+rax], 0
    je  done
    inc rax
    jmp loop
done:
```

你在逐字节找 0；找到就停。

## 字符串一长，就得一直扫

你烦的不是“读字节”，是：

- 字符串长度没有存，每次都要扫；
- 忘了补 0，就会读过头；
- 字符串里不能有 0，否则被当成结尾；
- 拷贝时不知道目标多大，容易溢出。

另一个念头冒出来：

> 能不能约定“字符串以 0 结尾”，让所有函数用同一个规则，不用每次自己记长度？

## C 给这个约定起了名

C 的写法：

```c
char w[64];
snprintf(w, sizeof(w), "%s", buf);
size_t n = strlen(w);
```

对照汇编：

- `xor eax, eax` → `size_t n = 0;`；
- `cmp byte ptr [rdi+rax], 0` / `je done` → `w[n] == '\0'`；
- `inc rax` → `++n`；
- `jmp loop` → `strlen` 内部的循环；
- `snprintf` → 拷入并补结尾 0；
- `strlen(w)` → 上面那段“逐字节找 0”。

C 隐去了：0 在哪里、什么时候补、长度怎么算、循环怎么写。`cmp`/`inc`/`jmp` 还在 `strlen` 里面，只是不用你写。

## 三个程序里（Stage 07-struct）

这一阶段把 06 的数组/参数收进结构体，任务/结果不变：

- A：`struct Text { const char* s; int n; }`，`count` 接收结构体，数 `t.s`（3）。
- B：`struct Expr { int a,b,c; }`，`eval` 接收结构体，算 `(a+b)*c`（9）。
- C：`struct Table { int* data; int rows; int cols; }`，`at` 接收表，取 `t.data[1*3+1]`（5）。

Stage 07 的完整代码在 [`stages/07-struct`](../../samples/ch3/stages/07-struct/)，用退出码验证（`3/9/5`）。最终版（`samples/ch3/`）是 stage 08，不在这里摆。

## 压缩了什么

结构体：成员访问还是 `base + offset`；压掉的是“每个成员偏移多少、中间补几字节、对齐到几”。C 用 `struct` 把偏移账压成成员名。

字符串：逐字节找 0 的循环还在（`strlen` 里）；压掉的是“长度怎么记、结尾怎么约定、拷贝时怎么保证不越界”。C 用“0 结尾”这个约定把长度账压成一个字节，代价是每次都要扫。

## 设计取舍（标准 + 推断）

> 标注：[标准] 条款见 [SOURCES.md](../SOURCES.md)；没有文献支撑的内容标为 [推断]。

结构体的问题：不同机器对齐要求不同；如果标准钉死“成员紧挨着”，未对齐访问可能慢/崩；如果让编译器随便排，跨编译器/跨语言又对不上。

标准可选的做法（[推断]）：

1. 钉死 packed 布局——可移植，但性能差、可能不支持未对齐访问；
2. 按声明顺序 + 合适对齐，具体偏移由实现/ABI 定——C 选的路；
3. 让编译器完全自由重排——优化空间大，但和 C 的“内存可见”冲突。

C 选 2：标准保证顺序和“合适对齐”，ABI 保证同一平台上偏移一致；代价是 `sizeof`/偏移依赖 ABI，不能直接拿结构体字节做序列化。

字符串的问题：可变长文本怎么表示？两条路：

1. 长度前缀（Pascal 式）——`strlen` O(1)，但长度字段和字符数组分开，指针指向中间要额外处理；
2. 0 结尾——C 选的路；没有长度字段，`char*` 就能传，Unix/系统调用也这么用。

代价是 `strlen` 要扫、字符串不能含 0、容易越界；C++ 的 `std::string`/`string_view` 后来用“指针+长度”补这个洞。

**展开验证**：结构体成员就是 `base + offset`；字符串就是 `char*` + 逐字节循环；C++ 的 `std::string`/`string_view` 只是把长度和所有权包起来，机器层还是这些。

`enum` 见 [零成本边栏](sidebar-zero-cost.md)；`union`/位域见 [附录](appendix-rare.md)。它们分别给整数、共享存储、位级布局起名，但不进三个程序的主线。

下一节：小结。
