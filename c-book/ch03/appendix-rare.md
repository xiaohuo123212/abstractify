# 附录：边角与只提

> 这里放“完整性需要、但压缩主线不需要展开”的东西。它们不进正文，不打断发明链。
> 读法：知道它们存在、知道代价；需要时再查标准/ABI。

## union 与位域

`union` 让几个成员共用一块地址：

```c
union Value { int i; double d; };
```

- 大小是最大成员的大小（满足对齐）；
- 所有成员从同一地址开始；
- 写一个、读另一个是类型双关，结果实现定义（可能是陷阱值），不要拿它做可移植序列化。

它压掉的是“同一地址、不同解释”的账；机器层就是同一地址 + 不同宽度。

位域把几个小整数塞进一个存储单元：

```c
struct Flags {
    unsigned ready : 1;
    unsigned mode  : 3;
    unsigned       : 4;
};
```

- 机器层还是 `and`/`or`/`shl`/`shr`；
- 布局（谁先谁后、从哪位开始、跨不跨单元）**实现定义**；
- 跨平台代码通常用显式掩码，只有和硬件/协议绑定时才用位域。

三个程序没有用 union/位域；它们不是三个程序的主线，所以只留这一段。

## _Static_assert、_Generic、_Alignas

```c
_Static_assert(sizeof(int) == 4, "need 32-bit int");

#define TYPE_NAME(x) _Generic((x), int: "int", double: "double", default: "other")

_Alignas(16) char buf[64];
```

- `_Static_assert`（C11）：编译期条件，不成立就报错；没有运行时动作。
- `_Generic`（C11）：按表达式类型选分支；编译期选，不产生运行时判断。
- `_Alignas`/`_Alignof`（C11）：指定/查询对齐；影响布局，不产生“对齐指令”。

它们压掉的是“编译期检查/类型选择/对齐”的账；三个程序没有直接用到，所以放附录。

## C23 差异

C23 补了 `bool`/`true`/`false`、`nullptr`、`typeof`/`typeof_unqual`、`constexpr`、`auto` 类型推导、`_BitInt`、`#embed`、`__VA_OPT__`、属性、二进制字面量、数字分隔符、`char8_t` 等。

- 多数是“别的语言/编译器扩展早就有，C 补上”；
- 不改变 ABI（`bool`/`nullptr` 还是 0/1，`typeof` 是编译期）；
- 本书按 C17 讲；C23 只提，不改前面例子。

## 只提，不展开

- `setjmp`/`longjmp`：跨函数非局部跳转，错误恢复用；和 `goto` 不是一回事。
- `_Atomic`：C11 原子类型，属于并发内存模型；不是“加个关键字就线程安全”。
- VLA：C99 变长数组，C11 可选，C++ 没有标准 VLA；栈上动态大小，容易爆栈。
- 柔性数组：结构体最后一个 `char data[]`，`malloc` 多分配；`sizeof` 不算它。

这些都在 `LANGUAGE-FEATURES.md` 里标了 `[提]`/`[不写]`；正文只在相关处点一句。
