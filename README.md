# Abstractify

一本讲“压缩”的书：从机器码、汇编出发，看 C 如何把重复的“账”压成名字，再看库函数如何把下一层账压成调用。

当前状态：C 章草稿；C++ 未开始。

- 在线阅读（GitHub Pages）：`https://<user>.github.io/abstractify/`
- 书稿入口：[index.md](index.md)
- C 的边界：[why-c-alternatives.md](why-c-alternatives.md)
- 丛书结构：[SERIES.md](SERIES.md)
- 自顶向下大纲：[DESIGN-BOOK.md](DESIGN-BOOK.md)
- 来源与标注：[SOURCES.md](SOURCES.md)
- 实验册：[LABS.md](LABS.md)
- AI 助教：[AI-COMPANION.md](AI-COMPANION.md)
- 程序面板：[web/program-view.html](web/program-view.html)
- 部署步骤：[DEPLOY.md](DEPLOY.md)

## 结构

```text
ch01-binary.md              第一章 二进制
ch02-assembly.md            第二章 汇编
ch02-subroutines.md         汇编里的子程序
ch02-data-directives.md     数据指示符
ch02-macros.md              汇编宏
ch03/                       第三章 C（按节拆分）
samples/ch3/                C 版三个程序
samples/ch3/stages/         阶段化小程序 00–09
web/program-view.html       程序面板（静态原型）
```

## 本地预览

程序面板直接双击即可（数据内嵌）：

```text
web/program-view.html
```

重新生成面板数据：

```sh
node web/build-data.js
```

## 部署

见 [DEPLOY.md](DEPLOY.md)。最短路径：建一个 public 仓库 → push → Settings/Pages → Deploy from a branch → `main` / root。
