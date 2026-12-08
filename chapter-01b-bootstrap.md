# 副章 自举：用 C 写 C 的编译器

> 正文见 [第二章](ch02-assembly.md)。
>
> 第二章说，汇编是给机器动作起的名字。那么编译器是什么？一个把名字翻译成拼法的程序。
>
> 问题来了：要编译 C，得先有一个 C 编译器；第一个 C 编译器，是用什么写的？

这就是自举（bootstrapping）要回答的问题。它也是本书方法的极限测试：如果 C 真的只是名字，那么"用 C 写一个把 C 翻译成汇编的程序"就不该是魔法——编译器自己，也只是同一批拼法的组合。

---

## 1. 鸡生蛋

要跑 C 程序，先得有 C 编译器；要写 C 编译器，又得先能跑 C 程序。绕不出去。

现实里的绕法是三步：

```
手写引导编译器（汇编 / 别的语言，只认 C 的一个子集）
        │ 编译
        ▼
用 C 写的完整编译器源码
        │ 编译
        ▼
可执行的 C 编译器
        │ 编译它自己
        ▼
同一个 C 编译器（自举完成）
```

第一步的引导编译器不需要认全 C，只要认够"能把完整编译器的源码编译出来"的那一部分。完整编译器一旦跑起来，就能编译自己；从那以后，语言的新版本可以不断用旧版本编译出来。

这条路的关键不在"编译器有多神"，而在"编译器的工作可以被 C 表达"。

## 2. 历史：编译器一边长大，一边用自己重写

C 不是先设计完、再一次性自举的。它和它的编译器是一起长的。

- B 的编译器早期是用 TMG 写的；TMG 是一门专门写编译器的语言，本身又用 PDP-7 汇编实现。
- 1971 年的 NB 给 B 加上类型；1972 年改名 C；1973 年 Unix 用 C 重写。
- 编译器不是"写完再自举"，而是"长出一个新特性，就用这个新特性重写自己"。

里奇保存过一份叫 `prestruct-c` 的快照：编译器刚刚开始改用 `struct` 写自己。那是一张冻结在磁带里的过渡化石——语言的构造，正在被用来构造语言自己。

## 3. 为什么可能

编译器的工作可以拆成第一章那五类动作：

- 读字符、认关键字：循环 + 比较 + 查表；
- 认语法：递归调用（`parse_expr` 调 `parse_term`，再调 `parse_factor`）；
- 生成代码：查表 + 算偏移 + 写字节；
- 报错：返回值 + 标记。

这些恰好都是 C 能表达的东西。所以"用 C 写 C 的编译器"不是循环论证，而是：**用同一批拼法，去描述"拼法是怎么被翻译出来的"。**

自举成功，等于说：这门语言的表达力，足够覆盖它自己的翻译规则。

## 4. 一个警告：自举也是信任链

1984 年，肯·汤普森在图灵奖演讲《Reflections on Trusting Trust》里演示了一件事：一个自举的编译器可以在生成的可执行文件里植入后门，而这个后门不出现在任何源码里。你审查 `compiler.c`，看不出问题；问题在"编译 `compiler.c` 的那个编译器"里。

所以"能自举"既是能力，也是风险。现代的对策之一是**可复现构建**：同一份源码、同一套工具链，任何人重新编译都能得到逐字节相同的二进制；对不上，就说明链条里混进了别的东西。

本书不展开安全，只留下这个提醒：**自举把信任从"源码"转移到了"工具链"上。**

## 5. 收束

自举把第一章的命题推到极限：

> 名字可以描述自己的构造。

但读的顺序不能反。先看拼法，再看名字；先看机器，再看语言。自举只证明"名字足够表达拼法"，不证明"名字比拼法更根本"。编译器再会自举，它生成的仍然是 `mov`、`cmp`、`jmp`、`call`、`lea`。

---

### 来源

- Dennis M. Ritchie, *The Development of the C Language*（1993）：<https://www.bell-labs.com/usr/dmr/www/chist.html>
- Wikipedia, *Self-hosting (compilers)*：<https://en.wikipedia.org/wiki/Self-hosting_(compilers)>
- Ken Thompson, *Reflections on Trusting Trust*（1984）：<https://www.cs.cmu.edu/~rdriley/487/papers/Thompson_1984_ReflectionsonTrustingTrust.pdf>
- 关于 B 编译器与 TMG：Linköping University, *Bootstrapping of a Compiler* 讲义：<https://www.ida.liu.se/~TDDB44/lectures/PDF-OH2018/14-Bootstrapping.pdf>
- C 语言年表（1971 NB / 1972 改名 / 1973 Unix 重写）：cppreference, *C language history*：<https://en.cppreference.com/w/c/language/history>
