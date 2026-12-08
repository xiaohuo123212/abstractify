# 全书语言特性路线图（v2）

> 完整特性清单见 `LANGUAGE-FEATURES.md`；章-节计划见 `CURRICULUM.md`；写作口径见 `AUTHOR-INTENT.md`。
> 状态：`[ ]` 未写；`[~]` 草稿/未补齐；`[x]` 完成（术语已解释、机器层已对上、可运行示例已补）。
> C 目标 C17（C23 只提）；C++ 目标 C++23。

当前进度：机器基础完成；C 主线 3.1–3.10、3.13–3.14 + 边栏/附录 + 编译器附章均有草稿，按验收清单还未逐节勾完；`setjmp`/`_Atomic`/VLA 只提。下一步：逐节自查/补漏，然后开 C++98。

## 0 机器基础

- [x] C 的边界：其他方案的非通用性 — `why-c-alternatives.md`
- [x] 二进制：字节、地址、小端 — `ch01-binary.md`
- [x] 汇编：寄存器、指令、宽度、栈、调用、浮点 — `ch02-assembly.md`
- [x] 汇编里的子程序：重复代码逼出来的抽象 — `ch02-subroutines.md`
- [x] 数据指示符：给存储起名、定宽 — `ch02-data-directives.md`
- [x] 汇编宏：给重复文本起名 — `ch02-macros.md`
- [x] 可视化：可编辑、可单步的汇编页面 — `playground/`
- [x] 程序阶段 00–07、09-control：可编译/可跑，退出码验证 — `samples/ch3/stages/`
- [x] 网页程序面板：时间轴/差异/展开；静态原型已接 00–09，可直接 `file://` 打开 — `web/program-view.html`（站点接入另计）

## 1 C

- [~] 3.1 变量与类型 — `ch03/s01-variables-types.md`（草稿）
- [~] 3.2 表达式、转换与 UB — `ch03/s02-expressions.md`（草稿）
- [~] 3.3 if — `ch03/s03-if.md`（草稿）
- [~] 3.4 循环 — `ch03/s04-loops.md`（草稿；switch/goto 见 3.9）
- [~] 3.5 函数 — `ch03/s05-functions.md`（草稿；可变参数并入 3.14）
- [~] 3.6 数组 — `ch03/s06-arrays.md`（草稿）
- [~] 3.7 结构体与字符串 — `ch03/s07-structs-strings.md`（草稿；enum 见边栏，union/位域见附录）
- [~] 3.8 小结 — `ch03/s08-summary.md`（草稿）
- [~] 3.9 switch 与 goto — `ch03/s09-switch-goto.md`（草稿）
- [~] 3.10 const / volatile / restrict — `ch03/s10-qualifiers.md`（草稿）
- [~] 3.13 C 预处理 — `ch03/s13-preprocessor.md`（草稿）
- [~] 3.14 库函数：下一层抽象（含可变参数） — `ch03/s14-library.md`（草稿）
- [~] 边栏：零成本抽象（enum/typedef/const） — `ch03/sidebar-zero-cost.md`
- [~] 附录：union/位域、`_Static_assert`/`_Generic`/`_Alignas`、C23、只提项 — `ch03/appendix-rare.md`
- [~] 附章：C 编译器简述 — `ch03/compiler.md`（草稿）

## 2 C++98

- [ ] 4.1 名字、作用域、链接、ODR — `ch04-cpp98/s01-names.md`
- [ ] 4.2 类型系统与对象模型 — `ch04-cpp98/s02-object-model.md`
- [ ] 4.3 类、this、const/static/friend/mutable/explicit — `ch04-cpp98/s03-class.md`
- [ ] 4.4 构造、析构、RAII — `ch04-cpp98/s04-ctor-dtor-raii.md`
- [ ] 4.5 拷贝与赋值、rule of three — `ch04-cpp98/s05-copy.md`
- [ ] 4.6 运算符重载与重载解析 — `ch04-cpp98/s06-overload.md`
- [ ] 4.7 继承、虚函数、多态、RTTI、多继承边界 — `ch04-cpp98/s07-inheritance.md`
- [ ] 4.8 模板：推导、实例化、特化、TMP 边界 — `ch04-cpp98/s08-template.md`
- [ ] 4.9 异常：抛出、捕获、栈展开、异常安全 — `ch04-cpp98/s09-exception.md`
- [ ] 4.10 new / delete 与分配器 — `ch04-cpp98/s10-new-delete.md`
- [ ] 4.11 命名空间 — `ch04-cpp98/s11-namespace.md`
- [ ] 4.12 STL 容器、迭代器、算法、仿函数 — `ch04-cpp98/s12-stl.md`
- [ ] 4.13 iostream、string、locale、limits — `ch04-cpp98/s13-io-string.md`

## 3 C++11 / C++14

- [ ] 5.1 auto、decltype、返回类型推导 — `ch05-cpp11-14/s01-auto.md`
- [ ] 5.2 范围 for — `ch05-cpp11-14/s02-range-for.md`
- [ ] 5.3 lambda、捕获、泛型 lambda、初始化捕获 — `ch05-cpp11-14/s03-lambda.md`
- [ ] 5.4 值类别、move、forward、移动构造 — `ch05-cpp11-14/s04-move.md`
- [ ] 5.5 constexpr、static_assert — `ch05-cpp11-14/s05-constexpr.md`
- [ ] 5.6 现代基础：nullptr/using/初始化/enum class/override/noexcept/default-delete/alignas/thread_local/字面量/array/tuple — `ch05-cpp11-14/s06-modern-basics.md`
- [ ] 5.7 unordered 容器 — `ch05-cpp11-14/s07-unordered.md`
- [ ] 5.8 function、bind、ref、mem_fn — `ch05-cpp11-14/s08-function.md`
- [ ] 5.9 智能指针 — `ch05-cpp11-14/s09-smart-pointer.md`
- [ ] 5.10 变参模板、别名模板、类型特征 — `ch05-cpp11-14/s10-variadic.md`
- [ ] 5.11 并发边界：thread/mutex/atomic/内存模型（只提） — `ch05-cpp11-14/s11-concurrency.md`
- [ ] 5.12 C++14 补充 — `ch05-cpp11-14/s12-cpp14.md`

## 4 C++17

- [ ] 6.1 结构化绑定 — `ch06-cpp17/s01-structured-binding.md`
- [ ] 6.2 if 初始化、if constexpr — `ch06-cpp17/s02-if-init.md`
- [ ] 6.3 optional、any — `ch06-cpp17/s03-optional.md`
- [ ] 6.4 variant、visit — `ch06-cpp17/s04-variant.md`
- [ ] 6.5 string_view — `ch06-cpp17/s05-string-view.md`
- [ ] 6.6 CTAD、推导指引 — `ch06-cpp17/s06-ctad.md`
- [ ] 6.7 fold 表达式 — `ch06-cpp17/s07-fold.md`
- [ ] 6.8 inline 变量、嵌套命名空间、属性 — `ch06-cpp17/s08-inline-namespace.md`
- [ ] 6.9 filesystem — `ch06-cpp17/s09-filesystem.md`
- [ ] 6.10 库杂项：byte/apply/invoke/scoped_lock/launder/as_const/… — `ch06-cpp17/s10-library-misc.md`

## 5 C++20

- [ ] 7.1 concepts、requires、约束归一化 — `ch07-cpp20/s01-concepts.md`
- [ ] 7.2 ranges、views、range concepts — `ch07-cpp20/s02-ranges.md`
- [ ] 7.3 三路比较 `<=>` — `ch07-cpp20/s03-spaceship.md`
- [ ] 7.4 format — `ch07-cpp20/s04-format.md`
- [ ] 7.5 span — `ch07-cpp20/s05-span.md`
- [ ] 7.6 协程：帧、挂起、生命周期 — `ch07-cpp20/s06-coroutine.md`
- [ ] 7.7 consteval、constinit — `ch07-cpp20/s07-consteval.md`
- [ ] 7.8 库杂项与 modules（modules 只提） — `ch07-cpp20/s08-misc.md`

## 6 C++23

- [ ] 8.1 generator — `ch08-cpp23/s01-generator.md`
- [ ] 8.2 expected — `ch08-cpp23/s02-expected.md`
- [ ] 8.3 单子操作 and_then/transform — `ch08-cpp23/s03-monadic.md`
- [ ] 8.4 flat_map / flat_set — `ch08-cpp23/s04-flat-map.md`
- [ ] 8.5 ranges::to — `ch08-cpp23/s05-ranges-to.md`
- [ ] 8.6 print / println — `ch08-cpp23/s06-print.md`
- [ ] 8.7 mdspan 与 m[i,j] — `ch08-cpp23/s07-mdspan.md`
- [ ] 8.8 deducing this — `ch08-cpp23/s08-deducing-this.md`
- [ ] 8.9 static operator() — `ch08-cpp23/s09-static-call.md`
- [ ] 8.10 if consteval — `ch08-cpp23/s10-if-consteval.md`
- [ ] 8.11 move_only_function — `ch08-cpp23/s11-move-only.md`
- [ ] 8.12 to_underlying — `ch08-cpp23/s12-to-underlying.md`
- [ ] 8.13 库杂项：byteswap/stacktrace/unreachable/zip/… — `ch08-cpp23/s13-misc.md`
- [ ] 8.14 #embed（预告） — `ch08-cpp23/s14-embed.md`

## 副章

- [x] 自举 — `chapter-01b-bootstrap.md`
- [x] 字节为什么是 8 位 — `sidebar-byte-8-bits.md`
- [x] 一条指令的一生 — `sidebar-instruction-life.md`
- [ ] 栈为什么向下长
- [ ] 两个补码
- [ ] 编译器前端/IR/后端

## 不写 / 只提

理由见 `CURRICULUM.md` 末尾：VLA、复数、`_Atomic`、多重继承/虚继承、模板元编程、modules、线程/原子/内存模型、SIMD/性能。

## 下一节

- 先把 3.1 类型补齐（对象表示、对齐、初始化），再 3.2 声明/链接，3.3 表达式/UB。
- 当前 `ch03/s01-types.md`、`s02-conversions.md`、`s03-if.md` 是草稿，路径按 v2 会重排，未完成前不勾 `[x]`。

- [~] C++ lambda 样章 — `../cpp/cpp.md`