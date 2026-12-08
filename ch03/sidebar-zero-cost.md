# 边栏：零成本抽象（enum、typedef、const）

> 这些不是“没有内容”，而是“编译完就没了”。它们压掉的是名字/类型检查的账，不产生新的机器动作。
> 所以不单独开节，只在需要时提一句。

## enum：给整数常量起名

```c
enum Err { OK = 0, ERR_DIV, ERR_CHAR };
```

- `OK`/`ERR_DIV`/`ERR_CHAR` 就是整数 0/1/2；
- `enum Err e` 还是一个整数，大小/底层类型由实现定；
- `switch (e)` 还是比较/跳转；
- 没有“枚举指令”。

它压掉的是“魔数”的账；没有压掉机器动作。C++ 的 `enum class` 加了作用域/类型检查，C 没加，为了兼容和简单。

## typedef：给类型起名字

```c
typedef struct { char w[64]; int c; } WordCount;
```

`WordCount` 不是新类型，只是别名；`sizeof`/布局完全一样，机器层没有动作。它压掉的是“每次写 `struct { ... }`”的账。

## const：向编译器许的诺

```c
double sum_col(const Table* t, int c);
```

`const` 主要是编译期约束/诊断：它不保证放在只读内存，也不产生指令；局部 `const` 还在栈上。它压掉的是“这个函数不会改表”的沟通账，让调用者和优化器都敢假设。

## 一句话

有些抽象是“压掉账、不压动作”；它们值得知道，但不值得单独一章。看到 `enum`/`typedef`/`const`，先问：它有没有新增机器动作？没有，就归到这里。
