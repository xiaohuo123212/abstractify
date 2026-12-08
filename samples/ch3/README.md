# samples/ch3 — 第三章的三个 C 程序

对应正文 `ch03/`。

> 这三个文件是**最终阶段（stage 08）**的完整程序，不是正文每一节都要摆出来的版本。
> 阶段化版本在 `stages/`：从 `00-asm` 开始，每一阶段用新抽象重写，正文只引当前阶段的 region。

| 文件 | 内容 |
|---|---|
| `a_text.c` | A 文本分析：读词、转小写、去停用词、计数、排序、取前 k |
| `b_eval.c` | B 表达式求值：递归下降，`Parser` 带 `ok` 错误标记 |
| `c_table.c` | C 表格：行主序 `double` 表，`at` / `sum_col` / `at_checked` |

## 编译与运行

```sh
gcc -std=c17 -O0 -Wall -Wextra -o a_text a_text.c
gcc -std=c17 -O0 -Wall -Wextra -o b_eval b_eval.c
gcc -std=c17 -O0 -Wall -Wextra -o c_table c_table.c

printf 'The quick brown fox and the lazy dog. the end you and the cat sat on the mat the cat ran' | ./a_text 3
./b_eval
./c_table
```

预期：

```
cat 2
brown 1
dog. 1

ok -1

at(1,2) = 6.0
sum_col(2) = 9.0
at_checked(5,0) = 0.0, ok = 0
```

演示输入按空白切词，所以 `dog.` 带标点；正式规格会把词限定为 `[A-Za-z]+`。

## 看汇编

在 Linux（或 GCC 加 `-mabi=sysv`）上：

```sh
gcc -std=c17 -O0 -c -o a_text.o a_text.c
objdump -d a_text.o | grep -A8 '<by_count>:'
```

B 看 `parse_factor`，C 看 `at`。
