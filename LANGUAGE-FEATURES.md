# 语言特性总清单（不是语法清单）

> 目标：把 C 和 C++ 的**语言特性**按标准、按语义类别列全，而不是只列“语法点”。
> 状态：`[写]` 进正文并有独立小节；`[提]` 只在一节里提一段；`[不写]` 明确不碰。
> C 目标：C17（C23 差异单独标）；C++ 目标：C++23（C++26 只提）。
> 位置写“章.节”，与 `CURRICULUM.md` 对应；C 章已按“发明链”重排为 3.1 变量/3.2 表达式/3.3 if/3.4 循环/3.5 函数/3.6 数组/3.7 结构体与字符串，下面旧的 3.x 位置号只作特性分组参考。

## C

### 1 词法与预处理

- 翻译阶段、源字符集/执行字符集、三字符与双字符 — [提] 3.1
- 注释、标识符、关键字、标点 — [提] 3.1
- 整数字面量：十进制/八进制/十六进制、后缀、C23 二进制与数字分隔符 — [写] 3.1
- 浮点字面量：后缀、十六进制浮点、`long double` — [写] 3.1
- 字符/字符串字面量：转义、宽字符、UTF 前缀、相邻拼接 — [写] 3.9
- 头文件名、预处理记号 — [提] 3.10
- `#include`、`#define`/`#undef`、宏参数、`#`/`##`、可变参数宏、C23 `__VA_OPT__` — [写] 3.10
- `#if`/`#ifdef`/`#ifndef`/`#elif`/`#else`/`#endif`、`defined` — [写] 3.10
- `#line`/`#error`/`#pragma`/`_Pragma`、预定义宏、include guard — [提] 3.10
- 条件编译、宏的展开与副作用 — [写] 3.10

### 2 类型与声明

- 基本类型：`char`、有/无符号整数、`short`/`int`/`long`/`long long`、`float`/`double`/`long double`、`_Bool` — [写] 3.1
- `void`、`size_t`/`ptrdiff_t`/`wchar_t`/`char16_t`/`char32_t`、定宽整数 — [写] 3.1
- 整数表示：补码、范围、位宽、`CHAR_BIT` — [写] 3.1
- 派生类型：指针、数组、函数、`struct`、`union`、`enum` — [写] 3.6/3.8
- 不完整类型、`void*`、函数指针、指针到成员（C 没有） — [写] 3.6
- VLA（C99；C11 可选） — [提] 3.7
- 柔性数组成员（C99） — [提] 3.8
- 位域 — [提] 3.8
- `_Atomic` 类型（C11） — [提] 3.9
- 类型限定符：`const`、`volatile`、`restrict`、`_Atomic` — [写] 3.1/3.9
- 存储类：`typedef`、`extern`、`static`、`auto`、`register`、`_Thread_local` — [写] 3.2
- 函数说明符：`inline`、`_Noreturn` — [提] 3.5
- 对齐：`_Alignas`、`_Alignof`、`alignof` — [提] 3.1
- 声明符、初始化器、聚合初始化、指定初始化（C99）、复合字面量 — [写] 3.1/3.8
- `_Static_assert`、`_Generic` — [提] 3.2
- 作用域、链接、存储期、生命周期、暂定定义 — [写] 3.2
- 单一定义规则（C 版）、外部/内部/无链接 — [写] 3.2

### 3 表达式、转换与未定义行为

- 左值/右值、对象与值、可修改左值 — [写] 3.3
- 运算符全集：后缀/前缀/一元/二元/三目/赋值/逗号 — [写] 3.3
- 优先级与结合性、括号 — [写] 3.3
- 整数提升、常用算术转换、赋值/实参/返回转换 — [写] 3.3
- 显式转换、强制类型转换、`(void)` — [写] 3.3
- `sizeof`、`_Alignof`、常量表达式 — [写] 3.3
- 求值顺序、序列点、未指定/未定义行为 — [写] 3.3
- 指针算术、数组到指针/函数到指针退化、one-past-end — [写] 3.7
- 指针来源、空指针、越界、别名（strict aliasing、`restrict`） — [写] 3.3/3.7
- 整数溢出、移位、位运算的 UB — [写] 3.3
- 位域布局、联合类型双关、有效类型 — [提] 3.8
- `_Generic` 选择 — [提] 3.3
- 复合字面量 — [提] 3.1

### 4 语句

- 标号、复合语句、表达式语句、空语句 — [写] 3.4
- `if`/`else`、`switch`/`case`/`default` — [写] 3.4/3.5
- `while`/`do`/`for`（含 C99 for 声明）、嵌套、`break`/`continue` — [写] 3.5
- `goto`、标签 — [写] 3.5
- `return`、`_Static_assert` 声明 — [写] 3.4/3.5

### 5 函数

- 声明/定义/原型、参数调整、返回类型、`void` — [写] 3.6
- 递归、函数指针、回调、间接调用 — [写] 3.6
- 可变参数 `...`、`va_list`/`va_start`/`va_arg`/`va_end`/`va_copy` — [提] 3.6
- `inline`、`_Noreturn`、`static` 函数、`main` 的两种形式与退出码 — [写] 3.6
- K&R 旧式函数定义 — [不写] 3.6（只提一句历史）
- 参数传递、返回值 ABI、结构体返回 — [写] 3.6

### 6 对象模型与语义

- 对象表示、填充、对齐、字节序、陷阱表示 — [写] 3.1
- 有效类型、严格别名、`restrict` — [写] 3.3
- 指针来源、空指针、越界、one-past-end、`void*` 往返 — [写] 3.7
- `const`/`volatile` 的语义（不是“只读内存”） — [写] 3.9
- 生命周期、临时对象、初始化顺序、聚合初始化 — [写] 3.1/3.8
- 序列点/求值顺序/UB 分类 — [写] 3.3
- 实现定义/未指定/未定义行为的区别 — [写] 3.3
- `setjmp`/`longjmp`、非局部跳转 — [提] 3.5
- 链接、ODR、暂定定义、外部符号 — [写] 3.2

### 7 库边界（只列本书会碰到的）

- `stdio`/`stdlib`/`string`/`math`/`ctype`/`time`/`stdarg`/`stdint`/`stdbool`/`stdalign`/`stdnoreturn` — [提] 3.14
- `stdatomic`/`threads`/`complex`/`setjmp`/`signal`/`locale`/`wchar`/`uchar` — [提] 附录
- 哪些是 C 标准库、哪些是 POSIX/平台扩展 — [提] 附录

### 8 C23 差异（只提）

- `bool`/`true`/`false`、`nullptr`、`typeof`/`typeof_unqual`、`constexpr`、`auto` 类型推导、`_BitInt`、`#embed`、`__VA_OPT__`、属性、二进制字面量、数字分隔符、`char8_t` — [提] 附录

## C++

### 1 C++98 核心语言

- 翻译单元/ODR、名字查找、作用域、链接 — [写] 4.1
- 类型系统：基本类型、类、枚举、联合、指针到成员、引用、cv 限定 — [写] 4.2
- 对象模型：布局、对齐、填充、生命周期、对象表示、值类别 — [写] 4.2
- 表达式、运算符、优先级、求值顺序 — [写] 4.2
- 标准转换、用户定义转换、重载解析 — [写] 4.6
- 语句、函数、默认参数、`inline`、重载 — [写] 4.3/4.6
- 类：特殊成员、访问控制、`this`、`const`/`static` 成员、`friend`、`mutable`、`explicit`、转换运算符 — [写] 4.3
- 构造/析构、初始化列表、RAII、拷贝构造/赋值、rule of three — [写] 4.4/4.5
- 继承、虚函数、纯虚、抽象类、多态、RTTI（`dynamic_cast`/`typeid`）、多继承/虚继承边界 — [写] 4.7
- 模板：函数/类模板、推导、实例化、特化、偏特化、非类型参数、模板模板参数、TMP 边界 — [写] 4.8
- 异常：`throw`/`try`/`catch`、栈展开、异常安全、异常规格 — [写] 4.9
- `new`/`delete`、数组、定位 new、分配器 — [写] 4.10
- 命名空间、`using` 声明/指令、匿名命名空间 — [写] 4.11
- 运算符重载（含 `[]`/`()`/`<<`/赋值/自增） — [写] 4.6
- C++98 库：iostream、string、STL 容器/迭代器/算法/仿函数/适配器、locale、limits、auto_ptr、complex、valarray、bitset、type_info、exception 层次 — [写/提] 4.12/4.13

### 2 C++11/14 核心与库

- `auto`/`decltype`、返回类型推导（14） — [写] 5.1
- 范围 for — [写] 5.2
- lambda、捕获、泛型 lambda、初始化捕获 — [写] 5.3
- 值类别、右值引用、move、forward、移动构造/赋值 — [写] 5.4
- `constexpr`、`static_assert`、放宽 constexpr（14） — [写] 5.5
- 现代基础：`nullptr`、`using` 别名、统一初始化、`initializer_list`、`enum class`、`override`/`final`、`noexcept`、`default`/`delete`、委托/继承构造、`alignas`/`alignof`、`thread_local`、原始字符串、自定义字面量、`std::array`/`tuple` — [写/提] 5.6
- `unordered_*`、哈希、桶 — [写] 5.7
- `function`/`bind`/`ref`/`mem_fn`、类型擦除 — [写] 5.8
- 智能指针：`unique_ptr`/`shared_ptr`/`weak_ptr`、`make_unique`（14） — [写] 5.9
- 变参模板、别名模板、类型特征、`enable_if`、`void_t` — [写] 5.10
- 并发边界：`thread`/`mutex`/`condition_variable`/`future`/`atomic`/内存模型 — [提] 5.11
- 库：chrono、ratio、random、regex、to_string/stoi、begin/end — [提] 5.12

### 3 C++17 核心与库

- 结构化绑定 — [写] 6.1
- `if` 初始化、`if constexpr` — [写] 6.2
- `optional`、`any` — [写] 6.3
- `variant`/`visit` — [写] 6.4
- `string_view` — [写] 6.5
- CTAD 与推导指引 — [写] 6.6
- fold 表达式 — [写] 6.7
- inline 变量、嵌套命名空间、属性 — [写] 6.8
- `filesystem` — [写] 6.9
- 库杂项：`byte`、`apply`、`invoke`、`scoped_lock`、`launder`、`as_const`、`size`/`data`、`clamp`/`gcd`/`lcm`、`reduce`/`transform_reduce`、并行算法（提）、`pmr`（提） — [提] 6.10

### 4 C++20 核心与库

- concepts/requires、约束归一化与 subsumption — [写] 7.1
- ranges/views、range concepts、惰性、管道 — [写] 7.2
- `<=>`、比较类别、`= default` — [写] 7.3
- `format` — [写] 7.4
- `span` — [写] 7.5
- 协程：`co_await`/`co_yield`/`co_return`、promise、帧与生命周期 — [写] 7.6
- `consteval`/`constinit`、`if consteval`（23 细讲） — [写] 7.7
- 库杂项：指定初始化、模板 lambda、`bit_cast`、`source_location`、`jthread`/`stop_token`、`latch`/`barrier`/`semaphore`（提）、`atomic_ref`、`ssize`/`midpoint`/`erase_if`、`starts_with`/`ends_with`、`numbers`/`endian`/`to_array`、`construct_at`/`destroy_at`、`assume_aligned`、`is_constant_evaluated`、chrono 日历、ranges 算法 — [写/提] 7.8
- modules — [提] 7.8

### 5 C++23 核心与库

- `generator` — [写] 8.1
- `expected` — [写] 8.2
- `and_then`/`transform`/`or_else`（optional/expected 单子） — [写] 8.3
- `flat_map`/`flat_set` — [写] 8.4
- `ranges::to` — [写] 8.5
- `print`/`println` — [写] 8.6
- `mdspan`、多维下标 `m[i,j]` — [写] 8.7/8.8
- deducing this — [写] 8.9
- `static operator()` — [写] 8.10
- `if consteval` — [写] 8.11
- `move_only_function` — [写] 8.12
- `to_underlying` — [写] 8.13
- 库杂项：`byteswap`、`stacktrace`、`unreachable`、`views::zip/enumerate/chunk`、`ranges::fold`、`out_ptr`、`string::contains` — [提] 8.14
- `#embed`（C++26 预告） — [提] 8.15

### 6 C++26 预告（只提）

- 反射、契约、模式匹配、`std::execution`、`std::simd`、`inplace_vector`、`hive` — [不写] 仅在副章/附录提一句

## 不写清单及理由

- **VLA**：C11 可选、C++ 无标准 VLA；动态栈与固定帧主线冲突；只在 3.7 提。
- **复数**：C++ 用 `std::complex`；多为库/SSE 调用；只在 3.1 提。
- **`_Atomic`**：并发内存模型、`lock`/`cmpxchg`/fence，独立主题；只在 3.9 提。
- **多重继承/虚继承**：多 vptr、指针调整 thunk、虚基类；只在 4.7 提“指针会变地址”。
- **模板元编程**：纯编译期，无新机器动作；只在 4.8/7.1 提。
- **modules**：构建/导入机制，不改生成代码；只在 7.8 提。
- **线程/原子/内存模型**：独立并发主题；[提] 5.11，不展开。
- **性能/SIMD/benchmark**：不写；本书只解释机制。
