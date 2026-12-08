---
title: Abstractify
---

# Abstractify

一套讲“抽象收多少钱”的小书：从机器码/汇编出发，看 C 如何把重复的账压成名字；再看 C++ 的提案、机制和成本；再往外是 Rust、设计。

当前状态：C 分册草稿；C++ 分册刚开 lambda 一章；自顶向下分册只有大纲。

## 读

### C 分册

- [先设计，再实现：从需求到架构](c-book/DESIGN-BOOK.md)（大纲）
- [C 的边界：其他方案为什么不够通用](c-book/why-c-alternatives.md)
- [第一章 二进制](c-book/ch01-binary.md)
- [第二章 汇编](c-book/ch02-assembly.md)
  - [汇编里的子程序](c-book/ch02-subroutines.md)
  - [数据指示符](c-book/ch02-data-directives.md)
  - [汇编宏](c-book/ch02-macros.md)
- [第三章 C](c-book/ch03/README.md)
- [插页：字节为什么是 8 位](c-book/sidebar-byte-8-bits.md)
- [插页：一条指令的一生](c-book/sidebar-instruction-life.md)

### C++ 分册

- [C++：抽象收多少钱](cpp/cpp.md)
  - 第一节：lambda（N1968/N2550）

## 程序

三个贯穿程序 A/B/C 按阶段长大：

- [程序面板：Stage 00–09](web/program-view.html)
- [阶段说明](samples/ch3/stages/README.md)
- [正文 → 阶段映射](samples/ch3/stages/MAPPING.md)

## 实验与 AI

- [实验册](c-book/LABS.md)：9 个 stage 实验 + UB/库函数边栏。
- [AI 助教](c-book/AI-COMPANION.md)：阶段 diff review、提示阶梯、设计评审。

## 计划与状态

- [丛书结构](c-book/SERIES.md)
- [来源与标注](c-book/SOURCES.md)
- [路线图](c-book/ROADMAP.md)
- [章-节计划](c-book/CURRICULUM.md)
- [语言特性清单](c-book/LANGUAGE-FEATURES.md)
- [写作口径](c-book/AUTHOR-INTENT.md)
