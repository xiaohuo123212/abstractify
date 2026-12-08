# 3.14 库函数：下一层抽象

**本节的新东西**：库函数不是“语言之外的附件”，而是 C 之后的下一层压缩。`strlen` 把“逐字节找 0”压成一个调用，`qsort` 把“排序 + 按元素大小交换”压成一个调用，`printf` 把“格式解析 + 变参 + 输出”压成一个调用。它们自己也是用 C/汇编实现的；这一节选几个讲实现思路，不抄 libc。

## 层次

```text
机器码/汇编
  → C 语言结构（变量、循环、函数、数组、结构体）
  → C 标准库（strlen、qsort、printf）
  → 系统调用（write、read、mmap）
  → 内核/硬件
```

每往上一层，都是把下一层的“账”压成名字。C 语言把 `cmp`/`jmp`/`call` 压成 `for`/`if`/函数；库函数再把“循环、排序、格式化”压成一个调用；系统调用再把“陷入内核”压成一个函数。

## strlen：把循环压成一个调用

最朴素的实现：

```c
size_t my_strlen(const char* s) {
    const char* p = s;
    while (*p != '\0')
        ++p;
    return (size_t)(p - s);
}
```

机器层就是逐字节比较 + 指针加一。库里的 `strlen` 可能用字长/向量指令加速，但契约不变：**从 `s` 开始，数到第一个 0 为止**。

你调用 `strlen(w)`，压掉的是“写这个循环、处理边界、返回长度”的账；没有压掉“扫到 0”这个动作。库函数只是把这个动作收进一个名字。

## strcmp：把“逐字节比较 + 提前退出”压成一个调用

```c
int my_strcmp(const char* a, const char* b) {
    while (*a != '\0' && *a == *b) {
        ++a;
        ++b;
    }
    return (unsigned char)*a - (unsigned char)*b;
}
```

返回值是“第一个不同字节的差”，所以 `<0`/`0`/`>0` 表示小于/相等/大于。库函数把“循环 + 提前退出 + 符号”压成 `strcmp`；实现还是循环。

## qsort：把“排序 + 按元素大小交换”压成一个调用

`qsort` 的接口是：

```c
void qsort(void* base, size_t nmemb, size_t size,
           int (*compar)(const void*, const void*));
```

它不知道元素类型，只知道“基址、个数、每个元素多大、怎么比较”。一个能说明原理的简化版（选择排序）：

```c
static void swap_bytes(char* a, char* b, size_t n) {
    while (n--) {
        char t = *a;
        *a++ = *b;
        *b++ = t;
    }
}

void my_qsort(void* base, size_t n, size_t size,
              int (*cmp)(const void*, const void*)) {
    char* a = (char*)base;
    for (size_t i = 0; i < n; ++i) {
        size_t best = i;
        for (size_t j = i + 1; j < n; ++j)
            if (cmp(a + j * size, a + best * size) < 0)
                best = j;
        if (best != i)
            swap_bytes(a + i * size, a + best * size, size);
    }
}
```

真正的 `qsort` 通常用快速排序/内省排序，但核心不变：

- `void*` + `size` 让它对任意元素类型工作；
- 比较器是函数指针，排序算法不知道你的类型；
- 交换按字节进行，所以元素可以是结构体。

你调用 `qsort(freq, n, sizeof(WordCount), by_count)`，压掉的是“写排序、按 68 字节交换、处理比较”的账；没有压掉“比较/交换”这些动作。

## printf：把“格式解析 + 变参 + 输出”压成一个调用

`printf` 至少压了三层：

1. **变参**：格式串告诉它后面有几个、什么类型的参数；它用 `va_list` 取。
2. **格式解析**：`%d`/`%s`/`%f` 决定怎么把二进制变成字符。
3. **输出**：格式化到缓冲区，再 `write` 到文件描述符。

一个极简的 `print_int` + `write`：

```c
ssize_t write(int fd, const void* buf, size_t n);   /* 系统调用包装 */

static void print_int(int v) {
    char buf[32];
    int i = 0;
    unsigned u = (v < 0) ? -(unsigned)v : (unsigned)v;
    do {
        buf[i++] = (char)('0' + u % 10);
        u /= 10;
    } while (u);
    if (v < 0) buf[i++] = '-';
    for (int l = 0, r = i - 1; l < r; ++l, --r) {
        char t = buf[l]; buf[l] = buf[r]; buf[r] = t;
    }
    write(1, buf, (size_t)i);
}
```

`printf` 的主循环大致是：

```c
void my_printf(const char* fmt, ...) {
    va_list ap;
    va_start(ap, fmt);
    for (const char* p = fmt; *p; ++p) {
        if (*p != '%') { write(1, p, 1); continue; }
        ++p;
        if (*p == 'd') print_int(va_arg(ap, int));
        else if (*p == 's') {
            const char* s = va_arg(ap, const char*);
            write(1, s, my_strlen(s));
        }
    }
    va_end(ap);
}
```

真实实现要做缓冲、宽度/精度、长度修饰、locale、错误处理；但层次不变：**格式串 → 解析 → 取值 → 转字符 → 输出**。

这也解释了 `printf` 的坑：格式串是运行时字符串，编译器只能做有限检查；`%d` 配 `double` 是 UB，库函数自己也不知道你传错，因为它只按格式串取。

### 变参：printf 怎么知道后面有几个

`printf` 是可变参数函数：

```c
int printf(const char* fmt, ...);
```

`...` 表示“后面还有参数”，但 C 不知道有几个、什么类型。它靠两样东西：

1. `va_list` + `va_start`/`va_arg`/`va_end` 在参数区里走；
2. 格式串（`%d`/`%f`/`%s`）告诉它每个参数该按什么类型取。

```c
#include <stdarg.h>

int sum(int n, ...) {
    va_list ap;
    va_start(ap, n);          /* 从最后一个有名参数之后开始 */
    int s = 0;
    for (int i = 0; i < n; ++i)
        s += va_arg(ap, int); /* 取下一个，按 int 解释 */
    va_end(ap);
    return s;
}
```

机器层还是寄存器/栈：SysV 下整数参数先放 `rdi`/`rsi`/…，浮点放 `xmm0`–`xmm7`，多了放栈；`va_list` 记录当前取到哪。C 标准不规定 `va_list` 长什么样，只规定 `va_start`/`va_arg`/`va_end` 的语义。

坑：

- `char`/`short` 传进 `...` 会提升成 `int`，`float` 提升成 `double`；`va_arg(ap, char)` 通常是错的。
- `va_arg(ap, int)` 不是转换，是按 `int` 解释；类型不对是 UB。
- `printf("%d", 3.5)` 是 UB：格式串说 `int`，实际传的是 `double`。格式串就是类型合同，编译器只能做有限检查。

所以可变参数不是“免费的多参数”：它压掉了“为每个参数个数写一个函数”的账，但把类型合同交给了格式串/调用者。

## malloc/free：再下一层

`malloc`/`free` 把“向系统要一块堆内存”压成两个调用。实现通常是：

- 维护空闲链表/大小类；
- 小块从 `brk`/`sbrk` 扩展的堆里切；
- 大块用 `mmap`；
- `free` 把块还回空闲结构，不一定还给内核。

这一层再往下就是系统调用/内核。本书不展开分配器实现，但你要知道 `malloc` 不是魔法，它也是 C + 系统调用。

## 三个程序里（Stage 08-lib）

- A 的 `strcmp`/`snprintf`/`qsort`：`strcmp` 是逐字节循环，`snprintf` 是格式化 + 拷贝，`qsort` 是函数指针 + 按 68 字节交换。
- B 的 `printf`：格式化 + `write`；`parse_factor` 的 `printf` 输出是库调用，不是语言语法。
- C 的 `printf`：同上；`at` 本身是 C 函数，`printf` 是库函数，两者在机器层都是 `call`。

## 压缩了什么

- `strlen`：压掉“逐字节找 0”的循环账，保留“扫到 0”的动作；
- `strcmp`：压掉“循环 + 提前退出 + 符号”的账；
- `qsort`：压掉“排序算法 + 按元素大小交换”的账，保留比较/交换；
- `printf`：压掉“格式解析 + 变参 + 输出”的账，保留转换/写出的动作。

库函数不是“没有实现”，而是**实现被放到了下一层**。你调用它时看不见循环，但循环还在库里；库的下面是系统调用，系统调用的下面是内核/硬件。

## 设计取舍（标准 + 推断）

> 标注：[标准] 条款见 [SOURCES.md](../SOURCES.md)；没有文献支撑的内容标为 [推断]。

C 标准只规定库函数的**行为**，不规定实现：

- `strlen` 只要求“返回第一个 0 之前的长度”，不要求用哪种循环/向量指令；
- `qsort` 只要求“排序”，不要求快速排序，也不要求稳定；
- `printf` 只要求格式串的语义，不规定缓冲/系统调用；
- `malloc` 只要求“分配至少 size 字节”，不规定空闲链表/`mmap`。

为什么？因为库的实现要能换：glibc、musl、MSVC CRT、嵌入式 libc 可以不同；标准只保证接口/行为，实现自由竞争。代价是行为细节（`qsort` 稳定性、`printf` 的某些格式、`malloc` 的地址）不保证；需要可移植时，只能依赖标准写明的部分。

这也是“下一层抽象”的代价：你调用库函数，换来的是复用和可替换；失去的是对实现的直接控制。要控制，就往下走一层：自己写循环，或者直接系统调用。

## 下一节

附录：[边角与只提](appendix-rare.md)；附章：[C 编译器简述](compiler.md)。C23 差异在附录，只提，不改变前面的讲法。
