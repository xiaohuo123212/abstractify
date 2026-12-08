# C++ 分册：抽象收多少钱

> 这不是一本 C++ 语法书。每个特性看三件事：
>
> 1. **成本**：运行时、代码量、编译时间、复杂度，赔不赔得起；
> 2. **机制**：它编译成什么，对象模型/汇编长什么样；
> 3. **提案**：委员会为什么选这条，不选别的。
>
> 第一版先写 lambda。依据是 WG21 的 [N1968](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2006/n1968.pdf)（2006，lambda 的设计空间）和 [N2550](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2008/n2550.pdf)（2008，monomorphic lambda wording）。

## 1. 直觉：如果只做“匿名函数”

如果只把 lambda 当“没有名字的函数”，最直接的设计是：

- 它只需要一个入口地址；
- 函数指针就能表示；
- 捕获？不需要，函数指针没有状态。

但 C++ 的 lambda 不是这个定位。N1968 开篇先把术语分开：lambda 表达式、lambda 函数、closure。它明确说：**lambda 表达式定义一个对象**，不是“一个没有名字的函数”。

这个定位一变，问题就变了：

- 函数指针无状态，够用吗？
- 如果要有状态，状态放哪？
- 状态和代码怎么绑在一起？
- 绑在一起之后，类型是什么？

## 2. 提案：委员会面对的是什么问题

N1968 先给了一个手写函数对象的例子（大意）：

```cpp
struct less_than_i {
    int i;
    less_than_i(int i) : i(i) {}
    bool operator()(int x) const { return x < i; }
};

find_if(v.begin(), v.end(), less_than_i(i));
```

要传一个“带状态的比较”，得写一整个类：成员、构造函数、类名；类名还污染外层命名空间；定义点和调用点分离。

N1968 的问题陈述不是“函数指针太慢”，而是**摩擦**：

- 为了一个只用一次的函数对象，要写一整个类；
- `bind1st`/`bind2nd` 表达力有限；
- TR1 的 `bind` 好一些，但语义不容易记；
- Boost.Lambda、FC++、Phoenix 等库各自定义了一套占位符 DSL；
- 成员函数/成员模板取地址还要 cast 或显式实例化。

N2550 把痛点压成一句：手写函数对象的样板“太啰嗦，不适合用来创建只用一次的函数对象”。

所以委员会要填的空白是：

> STL 算法已经确立了“传行为”的风格，但语言只给了函数指针（无状态）和手写函数对象（有状态但啰嗦），中间没有东西。

## 3. 选择：翻译到函数对象

N1968 说 closures 的“自然表示”是 C++ function objects。N2550 把语义定死：**lambda 的语义通过翻译到函数对象来定义**。

委员会面前至少有四条路：

- A：真正的匿名函数，运行时分配闭包（像 Scheme/ML）；
- B：语法糖，编译期翻译到函数对象；
- C：扩展函数指针，让它带状态；
- D：把 Boost.Lambda 的占位符 DSL 吸收进语言。

C++ 选了 B。这个选择一落地，后面的细节基本被锁死：

- 每个 lambda 表达式产生一个**唯一的匿名类**；
- 捕获的变量成为该类的成员；
- 值捕获默认不可改，所以 `operator()` 默认 `const`；
- 因为类型唯一且匿名，只能用 `auto` 接；
- 调用点可以直接内联，不经过 `std::function` 的类型擦除。

这不是“语法规定要背”，而是“先选了 B，后面只能这样”。

## 4. 机制：lambda 变成了什么

```cpp
int i = 10;
auto less = [i](int x) { return x < i; };
```

大致等价于：

```cpp
struct __Lambda {
    int i;
    bool operator()(int x) const { return x < i; }
};

__Lambda less{i};
```

- `i` 是值捕获 → 成员 `int i`；
- `operator()` 默认 `const` → 不能改成员 `i`；
- `less` 是一个对象，不是函数指针；
- 每个 lambda 的 `__Lambda` 都是不同型号，所以 `auto` 是自然选择。

如果按引用捕获：

```cpp
auto less = [&i](int x) { return x < i; };
```

成员就是一个引用/指针；生命周期由程序员保证。

## 5. 成本：省了什么，收了什么

省掉的：

- 手写类名/成员/构造函数的样板；
- 定义点和调用点分离；
- 函数指针无法带状态的问题。

收下的：

- 每个 lambda 是唯一类型 → 模板实例化/代码膨胀的风险；
- 捕获引用 → 悬空风险；
- 值捕获默认 `const` → 想改要写 `mutable`；
- 放进 `std::function` → 类型擦除/间接调用/可能堆分配；
- 编译时间/错误信息变长。

所以 lambda 不是“免费的函数”，它是“零开销的函数对象语法”，前提是编译器能内联、你不做类型擦除。

## 6. 三视角小结

- **成本**：手写 functor 的样板成本 vs 唯一类型/模板膨胀/生命周期风险；
- **机制**：lambda → 唯一匿名类 + 捕获成员 + `operator()`；
- **提案**：N1968 把问题定义为“函数对象的摩擦”，N2550 把语义定义为“翻译到函数对象”。

下一节可以写 `auto`（N1984）、范围 for、`constexpr`、move、concept、协程——每个都按“成本/机制/提案”三视角写。

## 来源

- [N1968](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2006/n1968.pdf)：Lambda expressions and closures for C++（2006）。
- [N2550](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2008/n2550.pdf)：Lambda Expressions and Closures: Wording for Monomorphic Lambdas（2008）。
- 机制部分用 Compiler Explorer / `objdump` 验证；这里给的是等价结构，不是某个编译器的固定输出。
