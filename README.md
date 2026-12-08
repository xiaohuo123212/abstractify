# Abstractify

一套讲“抽象收多少钱”的小书：从机器码、汇编出发，看 C 如何把重复的“账”压成名字；再看 C++ 的提案、机制和成本；再往外是 Rust、设计。

当前状态：C 分册草稿；C++ 分册刚开 lambda 一章；自顶向下分册只有大纲。

- 在线阅读（GitHub Pages）：`https://<user>.github.io/abstractify/`
- 书稿入口：[index.md](index.md)
- C 分册：[c-book/](c-book/)
- C++ 分册：[cpp/cpp.md](cpp/cpp.md)
- 丛书结构：[c-book/SERIES.md](c-book/SERIES.md)
- 来源与标注：[c-book/SOURCES.md](c-book/SOURCES.md)
- 程序面板：[web/program-view.html](web/program-view.html)
- 部署步骤：[DEPLOY.md](DEPLOY.md)

## 结构

```text
c-book/                      C 分册：章节、计划、实验、来源
cpp/cpp.md                   C++ 分册：从 lambda 开始
samples/ch3/                 C 版三个程序
samples/ch3/stages/          阶段化小程序 00–09
web/program-view.html        程序面板（静态原型）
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
