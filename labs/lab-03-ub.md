# Lab 3：UB 实验室

> 目标：亲眼看到“有符号溢出是 UB”不是一句口号，而是编译器的合同。
> 前置：会 `gcc`/`clang`、会看退出码；读完 3.2 和 [UB 边栏](../ch03/sidebar-contract-ub.md)。

## 1. 起点

```c
#include <limits.h>
#include <stdio.h>

__attribute__((noinline))
int f(int x) {
    int y = x + 1;
    return y > x;
}

int main(void) {
    printf("%d %d\n", f(1), f(INT_MAX));
    return 0;
}
```

## 2. 跑两个优化级别

```sh
gcc -O0 -o ub0 ub.c
gcc -O2 -o ub2 ub.c
./ub0
./ub2
```

预期（x86-64 GCC）：

```text
1 0
1 1
```

## 3. 解释

- `f(INT_MAX)`：`INT_MAX + 1` 在机器上回绕成 `INT_MIN`，所以 `y > x` 为假 → `-O0` 输出 0。
- `-O2`：编译器假设“有符号溢出不会发生”，把 `y > x` 优化成恒真 → 输出 1。
- 两个结果都“符合标准”，因为标准没有规定溢出后的结果。

## 4. 用 sanitizer 抓

```sh
gcc -O0 -fsanitize=undefined -fno-sanitize-recover=undefined -o ub_ubsan ub.c
./ub_ubsan
```

如果运行时触发有符号溢出，UBSan 会报 `signed integer overflow` 并（在 `-fno-sanitize-recover` 下）退出。注意：优化可能让某些 UB 不触发；这不是 sanitizer 的错，是 UB 本来就不保证。

## 5. 用 `-fwrapv` 改合同

```sh
gcc -O2 -fwrapv -o ub_wrap ub.c
./ub_wrap
```

`-fwrapv` 让有符号溢出按补码回绕（非标准选项）；这时 `-O2` 也应输出 `1 0`。它不是 C 标准，只是 GCC/Clang 的扩展。

## 6. 安全版本

```c
unsigned f_unsigned(unsigned x) {
    unsigned y = x + 1u;
    return y > x;
}
```

无符号运算按 2 的幂回绕，标准有规定；`f_unsigned(UINT_MAX)` 是 0。或者用 `__builtin_add_overflow` 检查：

```c
int f_checked(int x, int* out) {
    int y;
    if (__builtin_add_overflow(x, 1, &y)) return 0; /* 溢出 */
    *out = y;
    return 1;
}
```

## 7. 练习

1. 把 `f` 改成 `x + 100 < x`，在 `-O0`/`-O2` 下分别输出什么？为什么？
2. 用 `-fsanitize=undefined` 跑第 1 题；结果和 `-O2` 一致吗？
3. 写一个 `unsigned` 版本，证明它对 `UINT_MAX` 也“正确回绕”。
4. 用 `-fwrapv` 重跑，记录哪些输出变了。

## 8. AI 提示阶梯

```text
提示 1：这条 `add` 在机器上做了什么？溢出后寄存器里是什么？
提示 2：编译器在 `-O2` 下能不能假设 `x+1` 不溢出？这个假设从哪来？
提示 3：如果标准规定“必须回绕”，编译器会失去哪些优化？
```

AI 默认只给提示，不给答案；读者先写预测，再跑。

## 9. 完成条件

- 能解释 `1 0` 和 `1 1` 的差异；
- 能说出 `-fwrapv` 改了什么合同；
- 能写 `unsigned`/`__builtin_add_overflow` 的安全版本；
- 能用 sanitizer 或 `-O2` 复现至少一个 UB 行为；
- 能说出“为什么标准不规定回绕”的一个代价。
