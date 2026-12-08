# 第三章 C：从汇编到 C

> 这一章不从 C 出发去拆汇编，而是反过来：先给任务和汇编，让你自己被标签、偏移、寄存器、调用协议逼烦；你再提出“我想要什么”，写成草案；最后才看到 C 给这个草案起了什么名字。
> 三个程序 A/B/C 按阶段长大：正文只引当前阶段的片段，完整阶段在 `samples/ch3/stages/`；不再一上来摆 60 行成品。
> 每节开头写“本节的新东西”，然后指出它在当前阶段程序里的位置；必要的设计取舍用 `[标准]`/`[Rationale]`/`[推断]` 标注，见 [SOURCES.md](../SOURCES.md)，不把推断写成委员会原话。

## 主线

- [3.1 变量与类型：名字与宽度](s01-variables-types.md)
- [3.2 表达式：把指令写成式子](s02-expressions.md)
- [3.3 if：条件与块](s03-if.md)
- [3.4 循环：让回跳有个形状](s04-loops.md)
- [3.5 函数：调用协议的名字](s05-functions.md)
- [3.6 数组：下标的来历](s06-arrays.md)
- [3.7 结构体与字符串：偏移与结尾](s07-structs-strings.md)
- [3.8 小结：你发明了哪些名字](s08-summary.md)
- [3.9 switch 与 goto：多路分支和显式跳转](s09-switch-goto.md)
- [3.10 const、volatile、restrict：三种“向编译器许的诺”](s10-qualifiers.md)
- [3.13 C 预处理：在编译器看到代码之前](s13-preprocessor.md)
- [3.14 库函数：下一层抽象](s14-library.md)

## 边栏 / 附录

- [零成本抽象：enum、typedef、const](sidebar-zero-cost.md)
- [C 的 UB 合同：有符号溢出](sidebar-contract-ub.md)
- [附录：union/位域、`_Static_assert`/`_Generic`/`_Alignas`、C23、只提项](appendix-rare.md)
- [附章：C 编译器简述](compiler.md)

## 来源

- [C17 草案 N2176](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2176.pdf)：类型、转换、求值顺序、链接、数组下标、结构体布局。
- [C99 Rationale](https://www.open-std.org/jtc1/sc22/wg14/www/C99RationaleV5.10.pdf)：尺寸不钉死、求值顺序、有符号溢出、数组/指针等价的历史解释。
- [SysV AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)：参数寄存器、栈对齐、结构体返回。
- [WG14](https://www.open-std.org/jtc1/sc22/wg14/)：C 标准委员会主页。