# 3.13 C 预处理：在编译器看到代码之前

**本节的新东西**：C 预处理是编译前的一遍文本处理：`#include` 把头文件粘进来，`#define` 做文本替换，`#if` 决定哪段代码留下。它不理解类型，也不生成机器码；它只改文本。

## 先看重复

A 里到处是同一个大小：

```c
WordCount freq[512];
char buf[64];
scanf("%63s", buf);
```

如果 512 和 64 散在很多地方，改一个大小就要全局搜；漏一处，数组和循环就对不上。

汇编里你已经见过宏：`.macro`/`.set` 在汇编前做文本替换。C 的预处理器做的是同一类事，只是它在**编译器之前**，而且管的是 C 源文件。

## 于是我们想到

如果能把“常量”和“一段声明”写一次，让编译器在编译前把它们展开到用到的地方，就不用重复抄，也不用担心改漏。

C 给这个念头起了名：

```c
#define MAX_WORDS 512
#define MAX_WORD  64

WordCount freq[MAX_WORDS];
char buf[MAX_WORD];
scanf("%63s", buf);   /* 63 = MAX_WORD - 1，留一个位置给 0 */
```

`MAX_WORDS` 在预处理阶段被替换成 `512`，编译器看到的是 `WordCount freq[512];`。

字符串化 `#` 可以把宏变成字符串，但别拿它直接拼 `scanf` 的宽度（`MAX_WORD` 是 64，`%64s` 会多写一个字节）；宽度要么写常量，要么单独定义格式串。

## #include：把头文件粘进来

```c
#include <stdio.h>
#include "table.h"
```

- `<...>`：系统头文件；
- `"..."`：先找当前目录/项目路径；
- 预处理器把整个头文件内容复制到这一行，再继续。

所以头文件里通常放：

- 函数声明（原型）；
- 结构体/枚举/宏定义；
- `extern` 变量声明。

不放在头文件里：函数定义、全局变量定义（否则多个 `.c` 包含会重复定义）。

头文件用 include guard 防重复包含：

```c
#ifndef TABLE_H
#define TABLE_H
/* ... */
#endif
```

或者 `#pragma once`（非标准，但常见）。

## 条件编译

```c
#ifdef DEBUG
    printf("r=%d c=%d\n", r, c);
#endif

#if defined(_WIN32)
    /* Windows */
#elif defined(__linux__)
    /* Linux */
#endif
```

预处理器根据宏是否定义/值是多少，决定哪段文本留下。被去掉的代码不会进编译器，也不生成机器码。

## 宏的坑

宏是文本替换，不是函数：

```c
#define SQUARE(x) x * x
SQUARE(1 + 2)   /* 展开成 1 + 2 * 1 + 2 = 5，不是 9 */
```

所以要加括号：

```c
#define SQUARE(x) ((x) * (x))
```

但括号也挡不住“重复求值”：

```c
#define MAX(a, b) ((a) > (b) ? (a) : (b))
int m = MAX(i++, j++);   /* i/j 可能被加两次 */
```

多语句宏要用 `do { ... } while (0)` 包起来：

```c
#define SWAP(a, b) do { \
    int t = (a); (a) = (b); (b) = t; \
} while (0)
```

`#` 把参数变成字符串，`##` 把两个 token 粘起来：

```c
#define STR(x) #x
#define CAT(a, b) a##b
```

这些是预处理器特有的能力，也是它容易出错的原因。

## 预处理和汇编宏的区别

- 汇编宏：汇编器在汇编前展开，替换的是汇编文本；
- C 预处理：编译器在编译前展开，替换的是 C 源文本；
- 两者都不是函数，都没有类型检查；
- C 预处理还负责 `#include`/条件编译，这是汇编宏通常不做的。

不要把它们混成一节：第二章讲“汇编器宏”，这一节讲“C 预处理器”。

## 三个程序里（Stage 08-lib）

- A 的 `MAX_WORDS`/`MAX_WORD` 是 `#define`；`#include <stdio.h>`/`<string.h>`/`<ctype.h>` 把头文件粘进来；`snprintf`/`strcmp`/`tolower` 的声明来自这些头文件。
- B 的 `#include <stdio.h>`/`<stddef.h>`/`<ctype.h>`；`Parser` 定义在 `.c` 里，没有单独头文件；如果拆成 `parser.h`，就要 include guard。
- C 的 `#include <stdio.h>`；`Table` 定义在 `.c` 里；`printf` 的声明来自 `stdio.h`。

## 压缩了什么

预处理压掉的是“重复声明/重复常量/条件编译”的账：

- `#define MAX_WORDS 512` 压掉“512 散在很多地方”的账；
- `#include "table.h"` 压掉“每个 `.c` 都手抄一遍结构体/原型”的账；
- `#if` 压掉“为不同平台维护多份源文件”的账。

它没有压掉“文本替换”的本质：宏展开后还是文本，编译器看到的还是 C 代码；没有类型检查，也没有运行时开销。

## 规则出处

预处理指令/宏展开的语义见 C17 6.10。为什么 C 用“头文件文本粘贴”而不是 modules，属于 feature 级历史，本书不展开；标注见 [SOURCES.md](../SOURCES.md)。

## 下一节

库函数：C 之后的下一层抽象。
