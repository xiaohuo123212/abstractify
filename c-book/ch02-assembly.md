# 第二章 汇编：给字节起名字

> 汇编是地基：后面解释 C 的每个语法，都要落到这些机器动作上。
> 本章不要求背指令表；只讲八个寄存器、十来条常用指令，说明它们的名字来源、用途，然后给出四个小程序。

## 2.1 汇编是什么

三个程序 A/B/C 的 C 版在第三章；本章先考察它们核心函数的汇编：A 的 `by_count`、B 的 `parse_factor`、C 的 `at`。

**本节的新东西**：汇编是给字节起名字；一条汇编基本对应一条机器指令；助记符、Intel/AT&T 两种写法、标签、汇编器。

**三个程序里**：A 的 `by_count`、B 的 `parse_factor`、C 的 `at`，在机器里都是同一类字节；读成汇编后，第一个词分别是 `push`、`push`、`push`——因为它们都要建栈帧。

**历史取舍：为什么这样设计**：这里没有语言委员会。把字节读成助记符的是**汇编器**，不是 WG21；函数名怎么修饰、参数放哪，是 ABI 定的；C 标准不规定汇编长什么样。

早期程序要手写绝对地址/机器码，改一处就要重算地址；符号汇编器用标签替代地址，由汇编器计算地址，从而避免修改程序时重算。这也是汇编里大量使用标签的原因。

机器只认字节。汇编是"人读的版本"：一条汇编基本对应一条机器指令。

本章把"一段可以被 `call` 的代码"称为**子程序**；后面讲 C 时，它就是 C 的函数。

汇编中的每个词都是英文缩写的助记符（mnemonic）。例如 `mov` 是 move，`add` 是 addition，`call` 是 call。因此，学汇编主要是识别这些缩写。

写法上，本书用 Intel 形式：

- `mov 目的, 源`，含义是"把右边放进左边"；
- 内存写 `[地址]`；
- 注释用 `;`；
- 标签写成 `名字:`。

GCC（C/C++ 编译器）默认采用 AT&T 形式（`mov %rsi, %rdi`，源在前、多一个 `%`）。两种写法说的是同一件事，本书采用 Intel 形式，以减少符号。GCC 加 `-masm=intel` 就能看到同样的形式。

本章先按 64 位讨论；宽度、扩展、位运算、除法、浮点在 2.4 里按需补。

## 2.2 八个寄存器：手边的存储单元

**本节的新东西**：寄存器；`rax`/`eax`/`ax`/`al` 的宽度；`rdi`/`rsi`/`rdx`/`rcx` 的参数角色；`rsp`/`rbp` 的栈角色；`rip` 和 `rflags`。

**三个程序里**：A 的计数用 `eax`/`ecx`（`int` 4 字节）；B 的 `Parser*` 用 `rdi`，`size_t i` 用 `rsi`，返回的 `int` 用 `eax`；C 的 `double` 结果在 `xmm0`，行/列下标在 `eax`/`edx`，表指针在 `rdi`。

**历史取舍：为什么这样设计**：x86-64 把 8 个通用寄存器扩成 16 个，是 ISA 的设计；前六个整数参数放 `rdi`/`rsi`/`rdx`/`rcx`/`r8`/`r9`，是 SysV ABI 的约定；C 标准不规定这些。为什么分“调用者保存/被调用者保存”？为了让调用双方都知道该保存哪些寄存器——这是 ABI 在“调用要快”和“代码要小”之间的取舍。

寄存器是 CPU 内部的少量高速存储单元。运算时，CPU 把数据从内存取到寄存器，算完再写回内存。

x86-64 有十六个通用寄存器，入门阶段只需认识八个。其名称来源如下：

最早 8086 的寄存器是 8 位的 A、B、C、D。16 位版本叫 AX、BX、CX、DX；这里的 `x` 的确切来历有不同说法（常见解释是"扩展/成对"），它不是像 accumulator 那样的英文词缩写。32 位版本在前面加 `e`（extended，扩展），64 位版本在前面加 `r`（register，寄存器）。

`rax` 读作 R-A-X：`r` 表示 64 位寄存器，`a` 是累加器（accumulator），`x` 是历史后缀。`rbx`、`rcx`、`rdx` 同理：最后一个字母表示角色，前面的 `r` 只说明宽度。

即使不记来历，也可以按位置判断：`r` 表示 64 位宽度，`ax` 表示累加器身份，`x` 是 16 位时代留下的后缀。

### rax：累加器

`rax` 的 `a` 是 **accumulator**，累加器。

可以把它看作算术运算的默认位置：结果常放在这里，子程序的返回值也放在这里。写 `3 + 4` 时，编译器很可能先把 3 放进 `rax`，再加 4。

```asm
mov rax, 3
add rax, 4      ; rax = 7
```

### rbx：基址寄存器

`rbx` 的 `b` 是 **base**，基址。

历史上它用来存一个基地址。现在它是一个通用寄存器，什么都能放。有一条规矩要记住：子程序如果用了 `rbx`，返回前要把它还原——因为调用者可能正用着它。

### rcx：计数器

`rcx` 的 `c` 是 **counter**，计数器。

循环数数的时候习惯用它，因此常见 `rcx` 作为循环变量。它还有一个身份：调用子程序时，它是第四个参数。

### rdx：数据寄存器

`rdx` 的 `d` 是 **data**，数据。

它常当第三个参数用。做乘法时，如果结果太大，高一半会放在它这里；本章先不讨论这个细节。

### rsi：源索引

`rsi` 是 **source index**，源索引。

名字来自字符串复制：源数据从哪儿来。调用子程序时，它是第二个参数。

### rdi：目的索引

`rdi` 是 **destination index**，目的索引。

和 `rsi` 配对：数据要往哪儿去。调用子程序时，它是第一个参数。因此"第一个参数"和"目的"经常是同一个寄存器。

### rbp：基址指针

`rbp` 是 **base pointer**，基址指针，也叫帧指针。

它标记一个子程序栈帧的底部。栈帧是什么，2.5 会讲。现在只需要知道：`[rbp-8]`、`[rbp-16]` 这种写法，通常是在访问子程序自己的局部数据。

### rsp：栈指针

`rsp` 是 **stack pointer**，栈指针。

它永远指着栈的最上面。`push` 会让它往下走，`pop` 会让它往上走。栈也放在 2.5 讲。

### 另外两个：rip 和 rflags

`rip` 是 **instruction pointer**，指令指针。它记着"下一条要执行哪条指令"。程序就是 `rip` 一条条往下走。

`rflags` 是标志寄存器。比较的结果——相等、谁大谁小——记在这里。条件跳转要看它。

至于 `rax` 和 `eax`、`al` 的关系：`rax` 是八字节，`eax` 是它的低四字节，`al` 是最低一字节。名字里的 `r` 来自 register，`e` 来自 extended。本章先统一按八字节讨论，宽度的区别以后遇到再说。

## 2.3 内存怎么取：地址可以算

**本节的新东西**：`[base + index*scale + disp]`；地址是一条算术式子；`scale` 只能是 1/2/4/8；数组、指针、结构体成员都落在这条式子上。

**三个程序里**：A 的 `freq[i]` 地址是 `freq + i*68`（`WordCount` 是 68 字节，不能用一个 scale，编译器用乘法）；B 的 `p->s[p->i]` 是“先取 `s`，再加 `i`，再读 1 字节”；C 的 `at` 是 `base + (r*cols + c)*8`，一条 `imul` 加一次 `lea`。

**历史取舍：为什么这样设计**：C 标准直接把 `a[i]` 定义成 `*(a+i)`（C17 6.5.2.1），这是 C 标准的选择：数组不是新东西，只是指针算术的写法。C 之前，汇编已经用“基址 + 下标 × 元素大小”取数组；x86 把“乘加 + 偏移”做进寻址方式，是 ISA 的设计。C 只是把这个公式写成 `a[i]`，省掉手算，但保留了“数组就是连续内存”的机器模型。结构体成员的偏移、填充、对齐则是实现定义（6.7.2.1）——C 只保证成员按声明顺序、按平台对齐，具体几个字节由 ABI 决定。

内存用地址访问，写法是 `[地址]`。地址不一定是光秃秃一个数，它可以写成：

```
[base + index * scale + disp]
```

- `base`：基地址，通常是个寄存器；
- `index`：下标，通常也是个寄存器；
- `scale`：每个元素多大，只能是 1、2、4、8；
- `disp`：固定偏移，可以是负数。

所以 `[rbp-8]` 的意思是"从 `rbp` 往下 8 个字节"；`[rax+rcx*4]` 的意思是"从 `rax` 开始，再往后走 `rcx` 个 4 字节"。

举几个例子可以看出它有多直接：

```asm
mov rax, [rbp-8]        ; 取 rbp-8 处的 8 个字节
mov [rbp-8], rax        ; 把 rax 存到 rbp-8
mov rax, [rbx+8]        ; 取 rbx 往后 8 字节处的值
mov rax, [rbx+rcx*4]    ; 取"第 rcx 个 4 字节元素"
```

x86 把"乘法加法"做进了寻址方式。所以取"第 i 个 4 字节元素"不需要先算地址再取，一条 `mov` 就能完成。这一点在解释数组时非常关键。

## 2.4 指令：每个名字都是一个英文词

**本节的新东西**：搬（`mov`/`lea`）、宽度（`byte/word/dword/qword ptr`、`movsx/movzx/movsxd`）、算（`add/sub/imul`、位运算、`idiv/div`）、比（`cmp/test`、ZF/SF/CF/OF）、跳（`jmp/jcc`）、把比较变成值（`setcc`/`cmov`）、栈（`push/pop`）、调用（`call/ret`）、浮点（`xmm`/`movsd`/`cvt`）。

**三个程序里**：A 主要用 `mov`/`cmp`/`jcc`/`add` 处理 `int` 计数；B 用 `movsx`/`movzx` 读 `char`、用 `call` 递归、用 `cmp`/`jcc` 检查 `ok`；C 用 `imul`/`lea` 算地址、用 `movsd` 读 `double`。

**历史取舍：为什么这样设计**：这里没有 WG21。指令是 ISA 定的；`cmp` 之后跳不跳、参数放哪个寄存器，是 ABI 定的；C 标准只规定**语义**——比如有符号溢出是未定义行为、整数要提升、`&&` 要短路。C 标准把“怎么算”留给实现，把“什么算合法”写进标准；C99 Rationale 里对“不规定求值顺序、不给有符号溢出下定义”的解释，都是为了让实现能优化、能跨平台。

下面这些指令，是本章要认的全部。先认常用的搬、算、比、跳、栈、调用；宽度、扩展、位运算、除法和浮点，在对应的地方跟着补。

### mov：move，搬

`mov` 是 **move**，搬。但它实际是**复制**：源操作数仍然存在，并非"移动"。

```asm
mov rax, 7              ; rax = 7
mov rcx, rax            ; rcx = rax（rax 还在）
mov rax, [rbp-8]        ; 从内存读
mov [rbp-8], rax        ; 写到内存
```

这里有一件很重要的事：**寄存器里放的既可以是数，也可以是地址。** `mov rax, 7` 放的是数；`lea rax, [rbp-8]` 放的是地址。机器不区分这两种东西——都是 8 个字节。把它当地址去访问内存，它就是指针；把它当数去加减，它就是整数。这正是第一章说的"一切皆字节"：寄存器里的内容不变，变的是使用方式。

`mov` 不改变任何比较结果。它只搬数据，不参与"谁大谁小"的判断。

### lea：load effective address，取有效地址

`lea` 是 **load effective address**，取有效地址。

它只算方括号里的地址，**不读内存**。所以它常被拿来当加法、乘法用：

```asm
lea rax, [rbp-8]        ; rax = rbp - 8（是地址，不是里面的值）
lea rax, [rax+rcx*4]    ; rax = rax + rcx*4
```

`mov rax, [rbp-8]` 和 `lea rax, [rbp-8]` 只差一个词，意思完全不同：前者去柜子里取东西，后者只抄门牌号。

也可以从"寄存器里的 8 字节"来理解：`lea` 把算出来的地址放进寄存器，`mov` 把地址里的内容放进寄存器。同一个寄存器装的是指针还是值，取决于下一条指令如何解释它。

### 宽度与扩展：movb / movw / movl / movq

前面一直按 8 字节看，是因为这样好懂。C 的类型有 1、2、4、8 字节，所以汇编必须能指定"动几个字节"。

先认寄存器的宽度名字：`rax` 是 8 字节，`eax` 是低 4 字节，`ax` 是低 2 字节，`al` 是最低 1 字节。写 `eax` 会把 `rax` 的高 32 位清零；写 `al` 只改最低 8 位，高 56 位不动。

指令也有宽度后缀：`movb` 搬 1 字节，`movw` 搬 2 字节，`movl` 搬 4 字节，`movq` 搬 8 字节。`add`、`sub`、`cmp` 这些也一样。写 `mov` 不带后缀时，宽度由寄存器或内存操作数决定。

内存操作数用 `byte ptr`、`word ptr`、`dword ptr`、`qword ptr` 指定宽度：

- `byte`：1 字节；
- `word`：2 字节；
- `dword`：double word，4 字节；
- `qword`：quad word，8 字节；
- `ptr`：pointer，表示后面是地址。

```asm
mov byte ptr [rbp-1], -1      ; 写 1 字节
mov dword ptr [rbp-4], 123    ; 写 4 字节
```

把小的读进大的，需要扩展。`movsx` 是 **move with sign extension**（符号扩展），`movzx` 是 **move with zero extension**（零扩展）：

```asm
movsx eax, byte ptr [rbp-1]   ; 读 1 字节，高位补符号位
movzx eax, byte ptr [rbp-2]   ; 读 1 字节，高位补 0
movsxd rax, dword ptr [rbp-4] ; 读 4 字节，符号扩展到 8 字节
```

`movsxd` 是 **move with sign extension, doubleword to quadword**：4 字节符号扩展到 8 字节。

什么时候用哪个？看 C 的类型：`char` 有符号，读成 `int` 用 `movsx`；`unsigned char` 用 `movzx`；`int` 转 `long` 用 `movsxd`。这些在第三章会用到。

### add：addition，加

```asm
add rax, rcx            ; rax = rax + rcx
add rax, 1              ; rax = rax + 1
```

`add` 会把结果和"有没有进位、是不是零"记到标志里，后面的比较会用到。

### sub：subtraction，减

```asm
sub rax, rcx            ; rax = rax - rcx
sub rsp, 8              ; 栈顶往下挪 8 字节
```

### imul：integer multiply，整数乘

```asm
imul rax, rcx           ; rax = rax * rcx
imul rax, 2             ; rax = rax * 2
```

`imul` 是 **integer multiply**，整数乘法。浮点乘法是另一套指令，本章不管。

### 位运算：and / or / xor / not / shl / shr / sar

C 的 `&`、`|`、`^`、`~`、`<<`、`>>` 在汇编里有一一对应的指令。

`and` 是按位与：两位都是 1 才得 1。`or` 是按位或：有一位是 1 就得 1。`xor` 是按位异或：两位不同才得 1。`not` 是按位取反：0 变 1，1 变 0。

```asm
and eax, 0x0f     ; 只留低 4 位
or  eax, 0x80     ; 把最高位置 1
xor eax, eax      ; 清零（自己异或自己）
not eax           ; 全部取反
```

移位：`shl` 左移（shift left），`shr` 逻辑右移（高位补 0），`sar` 算术右移（高位补符号位）。C 的 `>>` 对有符号数通常编译成 `sar`，对无符号数编译成 `shr`。

```asm
shl eax, 3        ; 左移 3 位，相当于乘 8
shr eax, 1        ; 无符号右移
sar eax, 1        ; 有符号右移
```

这些指令会改标志位；`xor eax, eax` 还会把零标志置 1，所以它既是清零，也是"把结果变成 0"。

### 除法：idiv / div

整数除法比加减复杂：被除数放在 `rdx:rax` 两个寄存器里。

有符号除法用 `idiv`，先 `cqo`（把 `rax` 的符号扩展到 `rdx`），再除：

```asm
cqo
idiv rcx        ; rax = 商，rdx = 余数
```

无符号除法用 `div`，先 `xor edx, edx` 把高位清零：

```asm
xor edx, edx
div rcx
```

32 位版本用 `cdq` 代替 `cqo`。除数为 0 会触发硬件异常；C 里是未定义行为。

### cmp：compare，比较

`cmp` 是 **compare**，比较。但它的做法很特别：**做一次减法，然后把结果扔掉，只记住"谁大谁小"**。

```asm
cmp rax, rcx            ; 算 rax - rcx，但不保存结果
```

它只把结果记在标志里。光有 `cmp` 什么也不会发生，必须后面跟一条条件跳转，才知道要拿这个结果干什么。

### test：test，测

`test` 是 **test**，测。它做一次**按位与**，把结果扔掉，只记标志。

按位与是什么？把两个数写成二进制，对齐，逐位看：两位都是 1，这一位才是 1；否则是 0。比如：

```
  1010
& 0110
= 0010
```

`test rax, rax` 等价于 `rax & rax`，结果仍是 `rax` 本身；因此它实际是在判断"`rax` 是否为 0"。

```asm
test rax, rax
jz   empty              ; 如果 rax 是 0，跳到 empty
```

`jz` 是 **jump if zero**，零就跳。它和 `je` 是同一条指令的两个名字，都看"结果是不是零"这个标志。

### jmp：jump，跳

`jmp` 是 **jump**，跳。

```asm
jmp loop
```

无条件跳到 `loop` 这个标签，不问任何问题。循环的回跳就是它。

**标签**是给某一行代码起的名字。在那一行前面写 `loop:`，就是命名 `loop`；汇编器（把汇编翻译成机器码的程序）会把 `jmp loop` 换成"跳到那一行的地址"。机器看到的始终是地址，名字只是供人阅读的符号。

### je / jne / jl / jg / jle / jge：条件跳

这些是 **jump if ...** 的缩写，看刚才 `cmp`/`test` 记下的结果决定跳不跳：

- `je` = jump if **equal**，相等就跳；
- `jne` = jump if **not equal**，不相等就跳；
- `jl` = jump if **less**，小于就跳；
- `jle` = jump if **less or equal**，小于等于就跳；
- `jg` = jump if **greater**，大于就跳；
- `jge` = jump if **greater or equal**，大于等于就跳。

```asm
cmp rax, rcx
jg  bigger              ; rax > rcx 就跳到 bigger
```

注意：`cmp rax, rcx` 算的是 `rax - rcx`，所以 `jg` 判断的是"`rax` 大于 `rcx`"。如果反过来写，结果也反过来。

### setcc 和 cmov：把比较变成值

`cmp` 之后不一定只能跳。有时候要把"比较结果"变成一个 0/1 的值，这时用 `setcc`。

`setcc` 是 **set if condition code**，按条件把 1 字节设成 0 或 1：`sete`/`setne` 是相等/不等，`setl`/`setg`/`setle`/`setge` 是有符号小于/大于/小于等于/大于等于，`setb`/`seta` 是无符号。

```asm
cmp eax, ecx
setl al           ; eax < ecx 就把 al 设成 1
movzx eax, al     ; 把 1 字节扩成 4 字节
```

`cmov` 是 **conditional move**，条件传送：不跳转，直接根据条件把一个值搬过去。

```asm
cmp eax, ecx
cmovl eax, ecx    ; 如果 eax < ecx，eax = ecx
```

`cmov` 属于"用数据选择代替跳转"，以后遇到再展开。

### push：压栈；pop：弹栈

```asm
push rax                ; 把 rax 放到栈顶
pop  rbx                ; 从栈顶取出，放进 rbx
```

`push` 和 `pop` 操作的是栈，2.5 详细讲。

### call：调用；ret：返回

```asm
call twice_plus         ; 调用子程序
...
ret                     ; 从子程序返回
```

`call` 是 **call**，调用；`ret` 是 **return**，返回。它们怎么配合，2.5 讲。

子程序本身也是一种抽象：为什么要把重复代码收成一个 `call`，见 [ch02-subroutines.md](ch02-subroutines.md)。

### 浮点：xmm0、movsd、cvt

浮点不走 `rax`，走 `xmm0`–`xmm15`。`movsd` 搬一个 `double`（move scalar double）。

```asm
movsd xmm0, qword ptr [rbp-8]   ; 读 double
movsd qword ptr [rbp-8], xmm0   ; 写 double
addsd xmm0, xmm1                 ; 浮点加
```

整数和浮点互转：

- `cvtsi2sd`：有符号整数 → double；
- `cvttsd2si`：double → 有符号整数，向零截断；
- `cvtss2sd`：float → double；
- `cvtsd2ss`：double → float。

```asm
cvtsi2sd xmm0, eax
cvttsd2si eax, xmm0
```

浮点参数和返回值也走 `xmm`：`double` 返回值在 `xmm0`。

## 2.5 栈是什么

在进栈之前，补两个前置抽象：**数据指示符**（`.data`/`.long`/`.quad`，给存储起名、定宽）见 [ch02-data-directives.md](ch02-data-directives.md)；**汇编宏**（`.macro`，给重复文本起名）见 [ch02-macros.md](ch02-macros.md)。它们和子程序一样，是 C 之前就有的抽象。

**本节的新东西**：栈是后进先出的一块内存；`rsp` 指栈顶，`rbp` 指帧底；`push`/`pop` 一次 8 字节；`call` 压返回地址、`ret` 弹出；栈帧里放局部数据和参数；递归就是帧一层层叠。

**三个程序里**：B 的 `parse_factor` 是最典型的例子——每读一个左括号就 `call parse_expr`，栈上多一帧；A 的 `main` 调用 `scanf`/`qsort`，C 的 `at`/`sum_col` 是叶子函数，可以不要栈帧。

**历史取舍：为什么这样设计**：C 标准规定“调用一个函数会发生什么”，但不规定栈怎么长、参数放哪、谁清理；这些是 SysV ABI 定的。ABI 的取舍是“栈向下长、返回地址压在栈顶、前六个整数参数放寄存器”，是为了让调用约定统一、让不同编译器编出的代码能互相调用。C 标准只保证函数调用的语义，不保证机器层的实现。

前面一直说"栈"，现在把它讲清楚。

### 栈可以类比为一摞盘子

**栈**（stack）是一块内存，但它的用法有规矩：**后进先出**（LIFO，last in first out）。

可以把栈类比为一摞盘子：

- 只能往最上面放一个新盘子（`push`）；
- 也只能从最上面拿走一个盘子（`pop`）；
- 最上面那个盘子的位置，由 `rsp`（栈指针）指着。

内存里的栈是从高地址往低地址长的。`push` 时 `rsp` 减 8，`pop` 时 `rsp` 加 8。一次放入或取出 8 个字节，相当于一个"盘子"。

### 为什么需要栈

因为子程序会嵌套调用。

A 调用 B，B 调用 C。C 干完要回到 B，B 干完要回到 A。机器怎么知道"回到哪"？每次调用时，把"回来的地址"记下来，按后进先出的顺序取——最后进去的 C 先回来，然后 B，然后 A。

这就是栈最原始的用途：**记回程车票**。

`call` 做的事就是：把下一条指令的地址压到栈顶，然后跳到目标。`ret` 做的事就是：从栈顶弹出地址，跳回去。

### 栈帧：每个子程序划一块桌面

只有回程车票还不够。子程序还要放自己的局部数据，而且嵌套时不能互相踩。

所以每次调用，子程序会先给自己划一块区域，叫**栈帧**（stack frame）：

```asm
push rbp                ; 保存上一块桌面的边界
mov  rbp, rsp           ; 自己的桌面边界
sub  rsp, 32            ; 往下腾 32 字节放局部数据
```

- `rbp` 是这块桌面的**底**；
- `rsp` 是这块桌面的**顶**；
- 局部数据放在 `[rbp-8]`、`[rbp-16]` 这些位置；
- 走的时候用 `leave` 把桌面收掉，再 `ret`。

`leave` 的意思是 "leave the frame"（离开栈帧）。它实际合并了两条动作：先把 `rsp` 拨回 `rbp`，一次性丢弃所有局部数据；再从栈顶弹出旧的 `rbp`，恢复调用者的栈帧边界。

这里再强调一次两个指针：**`rbp` 是当前栈帧的底（基址指针），`rsp` 是当前栈顶（栈指针）**。`leave` 之后，`rsp` 正好指着返回地址；`ret` 再把它弹出来，跳回调用者。

画成图是这样（地址从上往下变小）：

```
高地址
+------------------+
| 调用者的数据      |
+------------------+
| 返回地址          |  <- call 压进来的"回程车票"
+------------------+
| 旧 rbp            |  <- push rbp
+------------------+  <- rbp
| 局部数据          |
| ...              |
+------------------+  <- rsp
低地址
```

每个子程序都有自己的 `rbp` 和 `rsp`，所以嵌套调用时，桌面是一层一层叠起来的。递归就是同一个子程序叠很多层桌面。

### 调用约定：参数和返回值放哪

调用不是只有"跳过去"。参数要传，返回值要拿，这些位置是大家事先约好的：

- 前四个参数放 `rdi`、`rsi`、`rdx`、`rcx`；
- 返回值放 `rax`；
- 返回地址由 `call` 压栈、`ret` 弹出；
- 局部数据放 `[rbp-8]` 往下。

更细的规矩（谁负责保存哪些寄存器、栈怎么对齐、结构体怎么返回）先不管。本章只需要这四条。

### 把栈画出来

光看文字不够，栈要看见才容易懂。本节配了一个可运行页面：[playground/index.html](../playground/index.html)。左边可以改汇编，右边能看 `rax`、`rsp`、`rbp` 和栈上的格子；点"单步"往前走一条指令，点"运行"直接跑完。下面用 `twice_plus(5)` 走一遍，画三张快照。

第一张，调用前：`rsp` 和 `rbp` 都在栈底，栈是空的。

```
rsp/rbp -> 0x8000  （栈顶，也是栈底）
```

第二张，`call twice_plus` 之后、`push rbp` 之前：`call` 把返回地址压进来了，`rsp` 往下走了 8。

```
0x7ff8  返回地址        <- rsp
0x8000  （栈底）        <- rbp
```

第三张，`twice_plus` 建完帧、存完局部数据 `x = 5` 之后：

```
0x7ff8  返回地址
0x7ff0  旧 rbp          <- rbp
0x7fe8  5（局部数据 x）  <- rsp
0x8000  （栈底）
```

`rbp` 指着"自己的桌面边界"，`rsp` 指着"桌面当前用到哪儿"。`leave` 就是把 `rsp` 拨回 `rbp`，再弹出旧 `rbp`；`ret` 再把返回地址弹出来。

这些地址是教学用的简化：真实栈的地址每次运行都可能不同，栈也不一定从 `0x8000` 开始。重要的是相对位置。

## 2.6 四个小节目

**本节的新东西**：把前面的寄存器、宽度、算术、比较、跳转、栈、调用拼成可以运行的小程序；每一条指令都能在节目里找到用处。

**三个程序里**：A 的过滤循环对应“1 加到 n”的骨架（计数 + 比较 + 回跳）；B 的递归下降对应“带局部数据的子程序”（建帧、`call`、`ret`）；C 的 `at` 对应“地址算术”节目（`imul` + `add` + `lea` + `movsd`）。

**历史取舍：为什么这样设计**：这些节目没有新的设计决定，只是把 ABI 和 ISA 的规矩用一遍。真正属于语言标准的是它们背后的 C 语义：参数按值传递、递归的每一层有自己的局部变量、数组下标是地址算术。

现在用刚学的东西写几个小节目。每个都短，逐行读。每个节目都能在 [playground/index.html](../playground/index.html) 里改、跑、单步；下面先按静态代码讲。

### 节目一：3 加 4

```asm
; 输出：rax = 7
add_two:
    mov rax, 3
    add rax, 4
    ret
```

- `mov rax, 3`：把 3 放进累加器。
- `add rax, 4`：加上 4，`rax` 变成 7。
- `ret`：返回，结果留在 `rax`。

调用它：

```asm
call add_two
; 现在 rax = 7
```

### 节目二：从 1 加到 n

```asm
; 输入：rdi = n
; 输出：rax = 1 + 2 + ... + n
sum_to:
    mov rax, 0          ; rax 存和
    mov rcx, 1          ; rcx 当计数器 i
loop:
    cmp rcx, rdi        ; 比较 i 和 n
    jg  done            ; i > n 就结束
    add rax, rcx        ; 和 += i
    add rcx, 1          ; ++i
    jmp loop            ; 回到比较
done:
    ret
```

这里第一次同时用到了四个东西：

- `rax` 当累加器（名字的来历终于用上了）；
- `rcx` 当计数器（名字的来历也用上了）；
- `cmp` + `jg` 做循环条件；
- `jmp` 做回跳。

`rdi` 是第一个参数，调用前放进去：

```asm
mov rdi, 10
call sum_to
; 现在 rax = 55
```

### 节目三：两个数里取大的

```asm
; 输入：rdi = a，rsi = b
; 输出：rax = 较大的那个
max_two:
    mov rax, rdi        ; 先假设 a 大
    cmp rsi, rax        ; 比较 b 和 a
    jle done            ; b <= a 就保持
    mov rax, rsi        ; 否则 b 更大
done:
    ret
```

注意 `cmp rsi, rax` 算的是 `rsi - rax`，所以 `jle` 的意思是"`rsi` 小于等于 `rax`"，也就是"b 不大于 a"。

### 节目四：带局部数据的子程序

这里的"局部数据"是什么？就是这次调用自己的数据：参数存进来、中间结果、临时变量。它放在本栈帧的 `[rbp-8]` 这些位置；别的调用看不到，本子程序返回后也就没了。

```asm
; 输入：rdi = x
; 输出：rax = (x + 1) * 2
twice_plus:
    push rbp
    mov  rbp, rsp
    sub  rsp, 8
    mov  [rbp-8], rdi   ; 把 x 存进局部数据
    mov  rax, [rbp-8]   ; 取回 x
    add  rax, 1
    imul rax, 2
    leave
    ret
```

- 前三行建栈帧，`[rbp-8]` 是局部数据的位置。
- 中间三行干活。
- `leave` 收掉栈帧，`ret` 回去。

调用它：

```asm
mov rdi, 5
call twice_plus
; 现在 rax = 12
```

### 顺便看一眼栈的后进先出

```asm
; 交换 rax 和 rbx
mov rax, 1
mov rbx, 2
push rax            ; 栈顶：1
push rbx            ; 栈顶：2，下面是 1
pop  rax            ; rax = 2
pop  rbx            ; rbx = 1
ret
```

先放进去的 1 后出来，这就是后进先出。栈不是"随便存东西的地方"，它的规矩就是"最后放的先拿"。

## 2.7 本章小结

**本节的新东西**：没有新东西。本节只回顾：搬、算、比、跳、栈、调用、宽度、扩展、位运算、除法、浮点，在三个程序里各自落在哪。

**三个程序里**：A 的核心是 `by_count`（比较 + 返回）和 `main` 里的计数循环；B 的核心是 `parse_factor` 的递归调用；C 的核心是 `at` 的地址算术。三个程序加起来，就是本章所有指令的组合。

**历史取舍：为什么这样设计**：本节没有新的设计决定。唯一要记住的是：C 标准管“语义”，ABI 管“机器层怎么排”，ISA 管“指令长什么样”。三者不是同一层。

读完后应能：

- 说出 `rax` 是累加器、`rcx` 是计数器、`rsp` 是栈指针、`rbp` 是帧指针；
- 认出 `mov`/`lea`/`add`/`sub`/`imul`/`cmp`/`test`/`jmp`/`je`/`jne`/`jl`/`jg`/`jle`/`jge`/`push`/`pop`/`call`/`ret`；
- 认出宽度后缀、`byte/word/dword/qword ptr`、`movsx/movzx/movsxd`、`and/or/xor/not/shl/shr/sar`、`idiv/div`、`setl/setg`、`cmov`、`movsd`、`cvtsi2sd`、`cvttsd2si`；
- 看懂"建栈帧 → 干活 → 拆栈帧 → 返回"的流程；
- 说出子程序/`call`/`ret` 本身为什么是抽象：它把重复代码收成一份，见 [ch02-subroutines.md](ch02-subroutines.md)；
- 说出数据指示符为什么是抽象：它把“地址 + 宽度 + 初值”收成标签和 `.long`/`.quad`，见 [ch02-data-directives.md](ch02-data-directives.md)；
- 说出宏为什么是抽象：它把重复文本收成一个名字，见 [ch02-macros.md](ch02-macros.md)；
- 自己写一个"从 1 加到 n"的小循环。

还没学的：`cdq`/`cqo` 的更多细节、调用约定里谁保存哪些寄存器、栈对齐、结构体返回的隐藏指针。这些都不影响下一章。

下一章开始，用本章的动作，去解释 C 的语法。

插页：[一条指令的一生](sidebar-instruction-life.md)——取指、译码、执行、写回，`rip` 怎么走，分支预测为什么需要。

## 本章来源

- [SysV AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)：参数寄存器、栈对齐、调用约定。
- [Intel SDM](https://www.intel.com/sdm)：指令编码、寄存器宽度、寻址方式。
- [C17 草案 N2176](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2176.pdf)：C 只规定语义、不规定机器层的那些条款。
- [C99 Rationale](https://www.open-std.org/jtc1/sc22/wg14/www/C99RationaleV5.10.pdf)：求值顺序、有符号溢出、数组/指针等价的历史解释。
