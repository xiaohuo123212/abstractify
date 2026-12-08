---
title: Abstractify
---

# Abstractify

一本讲“压缩”的书：从机器码、汇编出发，看 C 如何把重复的“账”压成名字，再看库函数如何把下一层账压成调用。

现在 C 章是草稿；C++ 还没开始。

## 读

- [先设计，再实现：从需求到架构](DESIGN-BOOK.md)（大纲）
- [C 的边界：其他方案为什么不够通用](why-c-alternatives.md)
- [第一章 二进制](ch01-binary.md)
- [第二章 汇编](ch02-assembly.md)
  - [汇编里的子程序](ch02-subroutines.md)
  - [数据指示符](ch02-data-directives.md)
  - [汇编宏](ch02-macros.md)
- [第三章 C](ch03/README.md)
- [插页：字节为什么是 8 位](sidebar-byte-8-bits.md)
- [插页：一条指令的一生](sidebar-instruction-life.md)

## 程序

三个贯穿程序 A/B/C 按阶段长大：

- [程序面板：Stage 00–09](web/program-view.html)
- [阶段说明](samples/ch3/stages/README.md)
- [正文 → 阶段映射](samples/ch3/stages/MAPPING.md)

## 实验与 AI

- [实验册](LABS.md)：从 objdump 到 allocator，8 个可验证实验。
- [AI 助教](AI-COMPANION.md)：提示阶梯、代码 review、反例生成、设计评审。

## 计划与状态

- [丛书结构](SERIES.md)
- [来源与标注](SOURCES.md)
- [路线图](ROADMAP.md)
- [章-节计划](CURRICULUM.md)
- [语言特性清单](LANGUAGE-FEATURES.md)
- [写作口径](AUTHOR-INTENT.md)
