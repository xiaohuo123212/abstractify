// Regenerate web/program-view-data.js from samples/ch3/stages.
// Usage: node web/build-data.js
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const defs = [
  { id: "00-asm", title: "00 汇编", dir: "00-asm", ext: ".s" },
  { id: "01-vars", title: "01 变量/类型", dir: "01-vars", ext: ".c" },
  { id: "02-expr", title: "02 表达式", dir: "02-expr", ext: ".c" },
  { id: "03-if", title: "03 if", dir: "03-if", ext: ".c" },
  { id: "04-loop", title: "04 循环", dir: "04-loop", ext: ".c" },
  { id: "05-func", title: "05 函数", dir: "05-func", ext: ".c" },
  { id: "06-array", title: "06 数组", dir: "06-array", ext: ".c" },
  { id: "07-struct", title: "07 结构体", dir: "07-struct", ext: ".c" },
  { id: "08-lib", title: "08 库", dir: null, ext: ".c" },
  { id: "09-control", title: "09 控制", dir: "09-control", ext: ".c" }
];
const programs = ["a_text", "b_eval", "c_table"];
const meta = [];
const data = {};

for (const s of defs) {
  meta.push({ id: s.id, title: s.title, dir: s.dir });
  data[s.id] = {};
  for (const p of programs) {
    const file = s.id === "08-lib"
      ? path.join(root, "samples", "ch3", p + ".c")
      : path.join(root, "samples", "ch3", "stages", s.dir, p + s.ext);
    data[s.id][p] = fs.readFileSync(file, "utf8");
  }
}

const out =
  "window.STAGE_META = " + JSON.stringify(meta, null, 2) + ";\n" +
  "window.STAGE_DATA = " + JSON.stringify(data, null, 2) + ";\n";
fs.writeFileSync(path.join(root, "web", "program-view-data.js"), out, "utf8");
console.log("wrote web/program-view-data.js");
