# 章-节计划 v2

> 特性清单见 `LANGUAGE-FEATURES.md`；写作口径见 `AUTHOR-INTENT.md`；本文件只排“先写哪章、每节写什么”。
> v1 的问题是只排了语法，没有把对象模型、链接、UB、重载解析、模板推导、异常展开这些“语言特性”排进去；v2 补上。
> C 目标 C17（C23 差异只提）；C++ 目标 C++23。

## 第零章 为什么是 C（`why-c-alternatives.md`）

- 0.1 C 的生态位：裸机、无强制运行时、分别编译/稳定 ABI、可实现其他语言。
- 0.2 替代方案的非通用性：汇编、Fortran、Lisp、Pascal/Ada、Java、Python；Rust 是“另一种通用”，C++ 是继承。
- 0.3 论证边界：不是“其他语言更差”，是“谁能同时满足 C 的生态位”。

## 第一章 二进制（`ch01-binary.md`）

- 1.1 字节、地址、小端：位/字节/十六进制/地址/指针/小端/类型是编译期的事。
- 1.2 程序就是字节：指令是字节；机器码；把“读字节”交给第二章。

## 第二章 汇编（`ch02-assembly.md`）

- 2.1 汇编是什么：助记符、Intel/AT&T、标签、注释。
- 2.2 寄存器：八个盒子、名字来历、宽度名、`rip`/`rflags`。
- 2.3 内存寻址：`[base+index*scale+disp]`。
- 2.4 指令：搬（`mov`/`lea`）；宽度与扩展；算（`add`/`sub`/`imul`）；位运算；除法；比较与标志；跳转；`setcc`/`cmov`；栈；调用；浮点。
- 2.4b 汇编里的子程序：重复代码逼出来的抽象；单独文件 `ch02-subroutines.md`。
- 2.4c 数据指示符：给存储起名、定宽；单独文件 `ch02-data-directives.md`。
- 2.4d 汇编宏：给重复文本起名；单独文件 `ch02-macros.md`。
- 2.5 栈是什么：LIFO、`rsp`/`rbp`、栈帧、`leave`、递归、可视化。
- 2.6 四个节目：3+4、1..n、取大、带局部数据的子程序、push/pop 交换。
- 2.7 小结：搬、算、比、跳、栈、调用、宽度、扩展、位运算、除法、浮点。

## 第三章 C（`ch03/`）

> 叙述方向：先给任务和汇编，让读者被重复/偏移/标签/调用协议逼烦，再提出“我想要什么”，写成草案，最后才看到 C 的名字。不是先给 C 再拆汇编。
> 三个程序按 stage 0–8 长大，正文只引当前阶段的 region，不摆完整程序；见 `samples/ch3/stages/`。

### 3.1 变量与类型（`s01-variables-types.md`）

- 先写三个变量的汇编；加一个变量，偏移全变。
- 烦：偏移、宽度、符号、作用域。
- 想要：名字 + 类型 + 编译器排偏移。
- C：声明；`sizeof`/对齐/存储期。
- 设计取舍：最小范围 vs 钉死宽度；可移植性 vs 可预测性。

### 3.2 表达式（`s02-expressions.md`）

- 先写 `(a+b)*c-d` 的汇编；换成 `(a+b)*(c-d)`，寄存器/顺序重排。
- 烦：中间结果放哪、先算谁、spill。
- 想要：直接写式子。
- C：表达式、优先级、转换；求值顺序/UB 的缝。
- 设计取舍：给编译器重排自由 vs 给程序员确定性。

### 3.3 if（`s03-if.md`）

- 先写 if/else 的汇编；嵌套后标签不够用。
- 烦：标签、取反、跳过 else。
- 想要：条件 + 块。
- C：`if/else`、`&&`/`||` 短路。
- 设计取舍：短路让 `p && p->x` 安全；混比转无符号是兼容取舍。

### 3.4 循环（`s04-loops.md`）

- 先写 while 的汇编；加 `continue`/`break`，标签越来越多。
- 烦：标签、回跳、break/continue 目标。
- 想要：结构化循环。
- C：`for`/`while`/`do`、`break`/`continue`；C99 for 声明。
- 设计取舍：C89 兼容 vs C99 作用域收窄。

### 3.5 函数（`s05-functions.md`）

- 先写一次调用的汇编；三个调用点/递归后协议重复。
- 烦：参数寄存器、栈帧、返回值、保存寄存器。
- 想要：函数名(参数)。
- C：函数签名、按值传递、递归、函数指针。
- 前置：第二章 `ch02-subroutines.md` 已讲“子程序是第一次抽象”；C 是第二次（签名/类型）。
- 设计取舍：按值 vs 按引用；ABI 为什么不管。

### 3.6 数组（`s06-arrays.md`）

- 先写 `a[3]`、`m[1][2]` 的地址算术；换维度/类型就重算。
- 烦：基址、步长、行主序、越界。
- 想要：下标。
- C：`a[i]`、数组退化、指针算术、行主序。
- 设计取舍：描述符/边界检查 vs 零开销裸指针。

### 3.7 结构体与字符串（`s07-structs-strings.md`）

- 先写成员偏移；加字段后偏移/填充全变。
- 先写找 0 的字符串循环；每次扫。
- 烦：偏移/填充、长度/结尾。
- 想要：成员名 + 结尾约定。
- C：`struct`、填充/对齐、0 结尾字符串。
- 设计取舍：packed vs 实现定义布局；长度前缀 vs 0 结尾。

### 3.8 小结（`s08-summary.md`）

- 发明链：变量 → 表达式 → if → 循环 → 函数 → 数组 → 结构体/字符串。
- 三个程序回收；还没写的 C 特性。

### 3.9 switch 与 goto（`s09-switch-goto.md`）

- 先写比较链 + 标签；分支多了/稀疏了，烦。
- 想要“等于哪个值就跳到哪”的表。
- C：`switch`/`case`/`default`/`break`/fallthrough；`goto`/标签。
- 机器：比较链 vs 跳转表；`break` = `jmp end`。
- 设计取舍：整数 case、默认 fallthrough、保留 goto（cleanup）。

### 3.10 const / volatile / restrict（`s10-qualifiers.md`）

- 三个限定符，三种“向编译器许的诺”：只读、可观察、无别名。
- 机器层：`const` 不产生只读内存；`volatile` 禁止某些优化；`restrict` 是别名契约。
- 三个程序：`const Table*`、`const char*`、输入缓冲区。

### 3.13 C 预处理（`s13-preprocessor.md`）

- `#include`、`#define`、条件编译、宏的坑。
- 和第二章汇编宏对照：都是文本替换，但 C 预处理在编译前。
- 三个程序：`MAX_WORDS`、头文件、条件编译。

### 3.14 库函数：下一层抽象（`s14-library.md`）

- 层次：汇编 → C 语言结构 → C 标准库 → 系统调用 → 内核/硬件。
- `strlen`/`strcmp`：循环 + 提前退出；库只改实现，不改契约。
- `qsort`：`void*` + `size` + 函数指针；按字节交换；真实实现用快排/内省排序。
- `printf`：变参 + 格式解析 + `write`；格式串与参数类型不匹配是 UB。
- 可变参数并入本节：`va_list`/`va_start`/`va_arg`/`va_end`、默认参数提升。
- `malloc`/`free`：空闲链表/`brk`/`mmap`；只讲思路，不展开分配器。
- 设计取舍只规定行为不规定实现：可替换（glibc/musl/嵌入式），代价是细节不保证。
- 三个程序：A 的 `strcmp`/`snprintf`/`qsort`；B/C 的 `printf`。

### 边栏：零成本抽象（`sidebar-zero-cost.md`）

- `enum` 是整数名字；`typedef` 是类型别名；`const` 是编译期承诺。
- 它们压掉名字/类型检查的账，不产生新机器动作，所以不进主线。

### 附录：边角与只提（`appendix-rare.md`）

- `union`/位域：共用地址、位级布局；布局实现定义，三个程序不用。
- `_Static_assert`/`_Generic`/`_Alignas`：编译期检查/类型选择/对齐。
- C23：`bool`/`nullptr`/`typeof`/`constexpr`/`auto`/`_BitInt`/`#embed` 等，只提。
- `setjmp`/`longjmp`、`_Atomic`、VLA、柔性数组：只提，不展开。
### 附章：C 编译器简述（`ch03/compiler.md`）

- 放在 3.14 与附录之后做“回程”，不放进 3.1–3.14 的发明链。
- 预处理 → 词法 → 语法/AST → 语义 → IR → 优化 → 代码生成 → 汇编/链接。
- 拿 `at` 做例子，看 C 语句怎么落回 `mov`/`imul`/`movsd`。
- 讲“为什么编译器长这样”的历史取舍：单遍 vs 多遍、前端/后端分离、IR 优化、ABI、自举。
- 不做性能结论；只说明压缩是可逆的。
## 第四章 C++98（`ch04-cpp98/`）

### 4.1 名字、作用域、链接、ODR（`s01-names.md`）

- 语法：声明/定义、名字查找、命名空间、`using`、匿名命名空间、`extern "C"`（提）。
- 语义：作用域、链接、ODR、单一定义、内部/外部链接。
- 机器：名字修饰（mangle）、符号；不展开链接器。

### 4.2 类型系统与对象模型（`s02-object-model.md`）

- 语法：基本类型、类、枚举、联合、引用、指针到成员、cv 限定、数组、函数类型。
- 语义：对象表示、布局、对齐、填充、生命周期、值类别（lvalue/rvalue）、临时对象、对象切片（提）。
- 机器：布局/偏移；引用通常是指针；值类别影响重载。

### 4.3 类（`s03-class.md`）

- 语法：`class`/`struct`、访问控制、成员函数、`this`、`const` 成员函数、`static` 成员、`friend`、`mutable`、`explicit`、转换运算符、嵌套类。
- 语义：成员布局、`this` 调整、静态成员存储、访问控制是编译期。
- 机器：成员函数隐藏 `this`；静态成员无 `this`；成员偏移。

### 4.4 构造、析构、RAII（`s04-ctor-dtor-raii.md`）

- 语法：构造/默认构造/拷贝构造/移动（11 再讲）、初始化列表、析构、`explicit`、委托构造（11）。
- 语义：对象生命周期、构造/析构顺序、栈展开中的析构、RAII。
- 机器：构造/析构调用、成员初始化顺序、栈对象销毁。

### 4.5 拷贝与赋值（`s05-copy.md`）

- 语法：拷贝构造、拷贝赋值、`= default`/`= delete`（11 讲）、rule of three、深浅拷贝。
- 语义：按成员拷贝、自赋值、异常安全、资源所有权。
- 机器：逐成员拷贝、指针复制、析构旧资源。

### 4.6 运算符重载与重载解析（`s06-overload.md`）

- 语法：成员/非成员运算符、`operator+`、`[]`、`()`、`<<`、赋值、自增/自减、转换运算符。
- 语义：重载解析、标准转换/用户定义转换、二义性、ADL（提）、`explicit`。
- 机器：普通函数调用；`operator()` 让对象可调用；转换运算符是隐藏调用。

### 4.7 继承、虚函数、多态、RTTI（`s07-inheritance.md`）

- 语法：继承、`virtual`、纯虚、抽象类、`override`（11）、`final`（11）、`dynamic_cast`/`typeid`、多继承/虚继承（只提）。
- 语义：对象布局、vptr/vtable、虚调用、指针调整、RTTI、切片。
- 机器：虚表、间接调用、`this` 调整、类型信息。

### 4.8 模板（`s08-template.md`）

- 语法：函数/类模板、参数推导、实例化、特化、偏特化、非类型参数、模板模板参数、别名模板（11）。
- 语义：两阶段查找、依赖名、实例化、ODR、代码膨胀（提）、TMP 边界（提）。
- 机器：每个实例生成一份代码；没有运行时类型。

### 4.9 异常（`s09-exception.md`）

- 语法：`throw`、`try`/`catch`、异常类型、`noexcept`（11）、异常规格（提）、栈展开。
- 语义：异常传播、栈展开、析构、异常安全保证、`std::exception` 层次。
- 机器：异常表/展开，不是 `call`/`ret`；只讲机制。

### 4.10 new / delete 与分配器（`s10-new-delete.md`）

- 语法：`new`/`delete`、`new[]`/`delete[]`、定位 new、`operator new/delete`、分配器（提）。
- 语义：分配 + 构造、析构 + 释放、失败处理、数组 cookie（提）。
- 机器：分配器调用、构造/析构调用。

### 4.11 命名空间（`s11-namespace.md`）

- 语法：`namespace`、`using` 声明/指令、匿名命名空间、内联命名空间（11）。
- 语义：名字查找、链接、ADL（提）。
- 机器：名字修饰；无运行时动作。

### 4.12 STL 容器、迭代器、算法、仿函数（`s12-stl.md`）

- 语法：`vector`/`map`/`set`/`list`/`deque`/`stack`/`queue`/`priority_queue`、迭代器、算法、仿函数、适配器、`pair`。
- 语义：复杂度（只提）、迭代器失效（提）、值语义、分配器（提）。
- 机器：连续存储、树/哈希、迭代器就是指针/对象；算法是循环。

### 4.13 iostream、string、locale、limits（`s13-io-string.md`）

- 语法：`iostream`、`string`、`locale`（提）、`numeric_limits`、`auto_ptr`（提历史）。
- 语义：流状态、格式化、字符串所有权、SSO（提）。
- 机器：库调用、缓冲区、动态分配。

## 第五章 C++11 / C++14（`ch05-cpp11-14/`）

### 5.1 auto、decltype、返回类型推导（`s01-auto.md`）

- 语法：`auto`、`decltype`、`decltype(auto)`、尾置返回类型、C++14 返回类型推导。
- 语义：类型推导规则、引用/const 保留、表达式类型。
- 机器：编译期；无运行时动作。

### 5.2 范围 for（`s02-range-for.md`）

- 语法：`for (auto x : r)`、引用、`begin`/`end`。
- 语义：范围表达式求值一次、迭代器、修改元素。
- 机器：迭代循环。

### 5.3 lambda 与捕获（`s03-lambda.md`）

- 语法：lambda、捕获列表、参数、返回类型、`mutable`、泛型 lambda、初始化捕获。
- 语义：闭包类型、捕获方式、生命周期、按值/引用捕获的风险。
- 机器：匿名类 + `operator()`；捕获是成员；泛型 lambda 是模板 `operator()`。

### 5.4 值类别、move、forward（`s04-move.md`）

- 语法：右值引用、`std::move`、`std::forward`、移动构造/赋值、引用折叠。
- 语义：值类别、移动后状态、完美转发、`noexcept` 与移动。
- 机器：指针搬移/置空；移动构造就是成员搬移。

### 5.5 constexpr、static_assert（`s05-constexpr.md`）

- 语法：`constexpr` 变量/函数、`static_assert`、C++14 放宽。
- 语义：编译期求值、常量表达式、`constexpr` 与 `const` 的区别。
- 机器：编译期计算；运行期可能仍生成代码。

### 5.6 现代基础（`s06-modern-basics.md`）

- 语法：`nullptr`、`using` 别名、统一初始化、`initializer_list`、`enum class`、`override`/`final`、`noexcept`、`default`/`delete`、委托/继承构造、`alignas`/`alignof`、`thread_local`、原始字符串、自定义字面量、`array`/`tuple`。
- 语义：窄化转换、初始化列表优先级、`noexcept` 与异常、对齐、线程存储期。
- 机器：大多是编译期约束；`nullptr` 是 0 地址；`thread_local` 是 TLS。

### 5.7 unordered 容器（`s07-unordered.md`）

- 语法：`unordered_map`/`unordered_set`、哈希、桶、自定义哈希/相等。
- 语义：哈希要求、迭代顺序、负载因子、迭代器失效。
- 机器：桶数组 + 链表/开放寻址。

### 5.8 function、bind、ref（`s08-function.md`）

- 语法：`std::function`、`std::bind`、`std::ref`、`std::mem_fn`。
- 语义：类型擦除、复制/移动、悬空引用。
- 机器：虚调用/函数指针包装。

### 5.9 智能指针（`s09-smart-pointer.md`）

- 语法：`unique_ptr`、`shared_ptr`、`weak_ptr`、`make_unique`（14）、自定义删除器。
- 语义：所有权、引用计数、循环引用、线程安全（提）。
- 机器：RAII、控制块、原子计数。

### 5.10 变参模板、别名模板、类型特征（`s10-variadic.md`）

- 语法：参数包、递归展开、fold（17）、`using` 别名模板、`enable_if`、`void_t`、类型特征。
- 语义：推导、实例化、SFINAE（提）、TMP 边界（提）。
- 机器：每个实例生成代码。

### 5.11 并发边界（`s11-concurrency.md`，只提）

- 语法：`thread`、`mutex`、`condition_variable`、`future`/`promise`/`async`、`atomic`、内存序。
- 语义：数据竞争、happens-before（提）、锁。
- 机器：`lock`/`cmpxchg`/fence；本书不展开。

### 5.12 C++14 补充（`s12-cpp14.md`）

- 语法：返回类型推导、放宽 `constexpr`、变量模板、二进制字面量、数字分隔符、`make_unique`。
- 语义：编译期为主。

## 第六章 C++17（`ch06-cpp17/`）

### 6.1 结构化绑定（`s01-structured-binding.md`）

- 语法：`auto [a,b]`、数组/结构体绑定、引用绑定。
- 语义：绑定对象的生命周期、拷贝/引用。
- 机器：逐成员读取；没有新指令。

### 6.2 if 初始化与 if constexpr（`s02-if-init.md`）

- 语法：`if (init; cond)`、`if constexpr`。
- 语义：作用域收窄、编译期分支丢弃。
- 机器：编译期选择；运行时仍是分支。

### 6.3 optional 与 any（`s03-optional.md`）

- 语法：`optional<T>`、`nullopt`、`value_or`、`any`。
- 语义：值 + 标记、类型擦除、异常/不抛出。
- 机器：值 + 标记；`any` 有分配/虚调用。

### 6.4 variant 与 visit（`s04-variant.md`）

- 语法：`variant`、`visit`、`holds_alternative`、`get`。
- 语义：标签 + 联合体、异常、访问者返回类型。
- 机器：标签 + 联合体；`visit` 跳转表/函数指针。

### 6.5 string_view（`s05-string-view.md`）

- 语法：`string_view`、子串、不拥有。
- 语义：生命周期、悬空、不保证 0 结尾。
- 机器：指针 + 长度。

### 6.6 CTAD 与推导指引（`s06-ctad.md`）

- 语法：类模板参数推导、推导指引。
- 语义：推导规则、与构造函数的关系。
- 机器：编译期；无运行时动作。

### 6.7 fold 表达式（`s07-fold.md`）

- 语法：一元/二元 fold、`(... op pack)`。
- 语义：空包规则、运算符结合。
- 机器：展开成表达式。

### 6.8 inline 变量、嵌套命名空间、属性（`s08-inline-namespace.md`）

- 语法：`inline` 变量、`namespace a::b`、`[[nodiscard]]`/`[[maybe_unused]]`/`[[fallthrough]]`。
- 语义：链接、ODR、编译期提示。
- 机器：无运行时动作。

### 6.9 filesystem（`s09-filesystem.md`）

- 语法：`path`、目录遍历、文件状态、错误码/异常。
- 语义：平台差异、错误处理。
- 机器：系统调用封装。

### 6.10 库杂项（`s10-library-misc.md`）

- 语法：`byte`、`apply`、`invoke`、`scoped_lock`、`launder`、`as_const`、`size`/`data`、`clamp`/`gcd`/`lcm`、`reduce`/`transform_reduce`；并行算法/pmr 只提。
- 语义：按需。
- 机器：库调用。

## 第七章 C++20（`ch07-cpp20/`）

### 7.1 concepts 与 requires（`s01-concepts.md`）

- 语法：`concept`、`requires`、约束、简写、subsumption。
- 语义：约束归一化、重载参与、错误信息。
- 机器：编译期检查。

### 7.2 ranges 与 views（`s02-ranges.md`）

- 语法：range concepts、`views::filter/transform/take/drop/reverse/join`、管道、惰性。
- 语义：迭代器/哨兵、借用范围、悬空。
- 机器：迭代器组合；循环封装。

### 7.3 三路比较（`s03-spaceship.md`）

- 语法：`<=>`、比较类别、`= default`。
- 语义：生成哪些关系、与 `==` 的关系。
- 机器：一次比较生成全部关系。

### 7.4 format（`s04-format.md`）

- 语法：`std::format`、格式串、`{}`、编译期格式检查（提）。
- 语义：类型安全、运行时解析。
- 机器：格式化库调用。

### 7.5 span（`s05-span.md`）

- 语法：`span<T>`、连续视图、子视图、静态/动态 extent。
- 语义：不拥有、生命周期、越界。
- 机器：指针 + 长度。

### 7.6 协程（`s06-coroutine.md`）

- 语法：`co_await`/`co_yield`/`co_return`、promise、awaiter。
- 语义：挂起/恢复、协程帧、生命周期、分配。
- 机器：状态机、堆上帧。

### 7.7 consteval、constinit（`s07-consteval.md`）

- 语法：`consteval`、`constinit`、`if consteval`（23 细讲）。
- 语义：立即函数、静态初始化。
- 机器：编译期求值。

### 7.8 库杂项与 modules（`s08-misc.md`）

- 语法：指定初始化、模板 lambda、`bit_cast`、`source_location`、`jthread`/`stop_token`、`latch`/`barrier`/`semaphore`（提）、`atomic_ref`、`ssize`/`midpoint`/`erase_if`、`starts_with`/`ends_with`、`numbers`/`endian`/`to_array`、`construct_at`/`destroy_at`、`assume_aligned`、`is_constant_evaluated`、chrono 日历、ranges 算法；modules 只提。
- 语义：按需。
- 机器：库调用；`bit_cast` 是位复制。

## 第八章 C++23（`ch08-cpp23/`）

### 8.1 generator（`s01-generator.md`）

- 语法：`std::generator`、`co_yield`。
- 语义：惰性序列、协程帧、生命周期。
- 机器：状态机。

### 8.2 expected（`s02-expected.md`）

- 语法：`expected<T,E>`、`unexpected`、`value`/`error`。
- 语义：值 + 错误、不抛异常、`and_then`/`transform`（下一节）。
- 机器：值 + 标记。

### 8.3 单子操作（`s03-monadic.md`）

- 语法：`and_then`、`transform`、`or_else`（optional/expected）。
- 语义：链式短路、错误传播。
- 机器：分支 + 返回值。

### 8.4 flat_map / flat_set（`s04-flat-map.md`）

- 语法：`flat_map`、`flat_set`、`contains`。
- 语义：排序数组、插入代价、迭代器失效。
- 机器：排序数组 + 二分。

### 8.5 ranges::to（`s05-ranges-to.md`）

- 语法：`ranges::to<Container>`。
- 语义：视图收口、构造。
- 机器：一次构造容器。

### 8.6 print / println（`s06-print.md`）

- 语法：`print`/`println`、格式串。
- 语义：类型安全、输出。
- 机器：格式化 + 输出。

### 8.7 mdspan 与 m[i,j]（`s07-mdspan.md`）

- 语法：`mdspan`、extents、layout、`m[i,j]`。
- 语义：视图、步长、越界。
- 机器：指针 + 步长 + 维数；一次取址。

### 8.8 deducing this（`s08-deducing-this.md`）

- 语法：显式对象参数 `this auto&&`。
- 语义：值类别推导、CRTP 替代。
- 机器：函数模板。

### 8.9 static operator()（`s09-static-call.md`）

- 语法：`static operator()`。
- 语义：无状态可调用。
- 机器：无 `this`。

### 8.10 if consteval（`s10-if-consteval.md`）

- 语法：`if consteval`。
- 语义：编译期/运行期分流。
- 机器：编译期选择。

### 8.11 move_only_function（`s11-move-only.md`）

- 语法：`std::move_only_function`。
- 语义：只移可调用、所有权。
- 机器：类型擦除 + 移动。

### 8.12 to_underlying（`s12-to-underlying.md`）

- 语法：`std::to_underlying`。
- 语义：枚举转底层整数。
- 机器：无操作/转换。

### 8.13 库杂项（`s13-misc.md`）

- 语法：`byteswap`、`stacktrace`、`unreachable`、`views::zip/enumerate/chunk`、`ranges::fold`、`out_ptr`、`string::contains`。
- 语义：按需。
- 机器：库调用/循环。

### 8.14 #embed（预告）（`s14-embed.md`）

- 语法：`#embed`。
- 语义：编译期嵌入字节。
- 机器：数据段。

## 副章

- 自举（`chapter-01b-bootstrap.md`）
- 字节为什么是 8 位
- 一条指令的一生
- 栈为什么向下长
- 两个补码
- 编译器前端/IR/后端

## 与当前文件的关系

- 第三章 C 已重写为“先做汇编、再被逼烦、再发明 C”的叙述，按节拆到 `ch03/`：`s01-variables-types.md`、`s02-expressions.md`、`s03-if.md`、`s04-loops.md`、`s05-functions.md`、`s06-arrays.md`、`s07-structs-strings.md`、`s08-summary.md`、`s09-switch-goto.md`、`s10-qualifiers.md`、`s13-preprocessor.md`、`s14-library.md`；边栏 `sidebar-zero-cost.md`；附录 `appendix-rare.md`；附章 `compiler.md`；索引是 `ch03/README.md`。
- 主线覆盖 3.1–3.10、3.13–3.14；`enum`/`typedef`/`const` 降为零成本边栏，`union`/位域、`_Static_assert`/`_Generic`/`_Alignas`、C23、`setjmp`/`_Atomic`/VLA 降为附录/只提。
- 3.1 已补 `typedef`/初始化器/指定初始化/复合字面量/柔性数组/VLA/链接/`inline`/`_Noreturn`；`_Static_assert`/`_Generic`/`_Alignas` 移到附录；3.2 已补位运算/移位/复合赋值/逗号；3.7 的 `union`/位域在附录、`enum` 在边栏，3.5 的可变参数并入 3.14，C 预处理在 3.13。
- 旧稿在 `archive/ch03-monolithic.md`、`archive/ch03-old-sections/`、`archive/ch03-v2/`、`archive/ch03-v3/`、`archive/ch03-v4/`。
- 第一章 `ch01-binary.md`、第二章 `ch02-assembly.md` 已按“本节新东西 / 三个程序 / 为什么当年这么做”重写；前两章没有委员会，只有 ISA/ABI/C 标准的设计取舍。第二章新增三个单独文件：`ch02-subroutines.md`、`ch02-data-directives.md`、`ch02-macros.md`。
- C++ 章节尚未开写。
