window.STAGE_META = [
  {
    "id": "00-asm",
    "title": "00 汇编",
    "dir": "00-asm"
  },
  {
    "id": "01-vars",
    "title": "01 变量/类型",
    "dir": "01-vars"
  },
  {
    "id": "02-expr",
    "title": "02 表达式",
    "dir": "02-expr"
  },
  {
    "id": "03-if",
    "title": "03 if",
    "dir": "03-if"
  },
  {
    "id": "04-loop",
    "title": "04 循环",
    "dir": "04-loop"
  },
  {
    "id": "05-func",
    "title": "05 函数",
    "dir": "05-func"
  },
  {
    "id": "06-array",
    "title": "06 数组",
    "dir": "06-array"
  },
  {
    "id": "07-struct",
    "title": "07 结构体",
    "dir": "07-struct"
  },
  {
    "id": "08-lib",
    "title": "08 库",
    "dir": null
  },
  {
    "id": "09-control",
    "title": "09 控制",
    "dir": "09-control"
  }
];
window.STAGE_DATA = {
  "00-asm": {
    "a_text": ".intel_syntax noprefix\n\n.data\nmsg:    .asciz \"cat\"\n\n.text\n.globl main\nmain:\n    lea  rsi, [rip + msg]\n    xor  eax, eax          # n = 0\n.Lloop:\n    cmp  byte ptr [rsi + rax], 0\n    je   .Ldone\n    inc  rax               # ++n\n    jmp  .Lloop\n.Ldone:\n    ret                    # return n（退出码 3）\n",
    "b_eval": ".intel_syntax noprefix\n\n.text\n.globl main\nmain:\n    mov eax, 3             # 1 + 2\n    ret                    # 退出码 3\n",
    "c_table": ".intel_syntax noprefix\n\n.data\ndata:   .long 10, 20, 30\n\n.text\n.globl main\nmain:\n    lea  rsi, [rip + data]\n    mov  eax, dword ptr [rsi + 4]   # data[1]\n    ret                            # 退出码 20\n"
  },
  "01-vars": {
    "a_text": "#include <stddef.h>\n\nint main(void) {\n    const char* s = \"cat\";\n    int n = 0;\n    while (s[n] != '\\0')\n        ++n;\n    return n;          /* 退出码 3 */\n}\n",
    "b_eval": "int main(void) {\n    int a = 1;\n    int b = 2;\n    return a + b;      /* 退出码 3 */\n}\n",
    "c_table": "int main(void) {\n    int data[3] = {10, 20, 30};\n    return data[1];    /* 退出码 20 */\n}\n"
  },
  "02-expr": {
    "a_text": "int main(void) {\n    const char* s = \"cat\";\n    int n = 0;\n    while (s[n] != '\\0')\n        ++n;\n    return n > 0 ? n : 0;   /* 退出码 3 */\n}\n",
    "b_eval": "int main(void) {\n    int a = 1;\n    int b = 2;\n    int c = 3;\n    return (a + b) * c;    /* 退出码 9 */\n}\n",
    "c_table": "int main(void) {\n    int data[6] = {1, 2, 3, 4, 5, 6};   /* 2 行 3 列 */\n    int r = 1;\n    int c = 1;\n    return data[r * 3 + c];              /* 退出码 5 */\n}\n"
  },
  "03-if": {
    "a_text": "int main(void) {\n    const char* s = \"cat\";\n    int n = 0;\n    while (s[n] != '\\0') ++n;\n    if (n > 0) return n;\n    return 0;\n}\n",
    "b_eval": "int main(void) {\n    int a = 1, b = 2, c = 3;\n    if (c == 0) return 1;\n    return (a + b) * c;\n}\n",
    "c_table": "int main(void) {\n    int data[6] = {1, 2, 3, 4, 5, 6};\n    int r = 1, c = 1;\n    if (r >= 2 || c >= 3) return 1;\n    return data[r * 3 + c];\n}\n"
  },
  "04-loop": {
    "a_text": "int main(void) {\n    const char* s = \"cat\";\n    int n = 0;\n    for (int i = 0; s[i] != '\\0'; ++i) ++n;\n    if (n > 0) return n;\n    return 0;\n}\n",
    "b_eval": "int main(void) {\n    int a = 1, b = 2, c = 3;\n    if (c == 0) return 1;\n    int sum = 0;\n    for (int i = 0; i < c; ++i) sum += a + b;\n    return sum;\n}\n",
    "c_table": "int main(void) {\n    int data[6] = {1, 2, 3, 4, 5, 6};\n    int r = 1, c = 1;\n    if (r >= 2 || c >= 3) return 1;\n    int idx = 0;\n    for (int i = 0; i < r; ++i) idx += 3;\n    idx += c;\n    return data[idx];\n}\n"
  },
  "05-func": {
    "a_text": "int count(const char* s) {\n    int n = 0;\n    for (int i = 0; s[i] != '\\0'; ++i) ++n;\n    if (n > 0) return n;\n    return 0;\n}\n\nint main(void) {\n    return count(\"cat\");\n}\n",
    "b_eval": "int eval(int a, int b, int c) {\n    if (c == 0) return 1;\n    int sum = 0;\n    for (int i = 0; i < c; ++i) sum += a + b;\n    return sum;\n}\n\nint main(void) {\n    return eval(1, 2, 3);\n}\n",
    "c_table": "int at(const int* data, int rows, int cols, int r, int c) {\n    if (r >= rows || c >= cols) return 1;\n    int idx = 0;\n    for (int i = 0; i < r; ++i) idx += cols;\n    idx += c;\n    return data[idx];\n}\n\nint main(void) {\n    int data[6] = {1, 2, 3, 4, 5, 6};\n    return at(data, 2, 3, 1, 1);\n}\n"
  },
  "06-array": {
    "a_text": "int count(const char* s) {\n    int n = 0;\n    for (int i = 0; s[i] != '\\0'; ++i) ++n;\n    return n;\n}\n\nint main(void) {\n    const char* words[1] = {\"cat\"};\n    return count(words[0]);\n}\n",
    "b_eval": "int eval(const int* ops) {\n    int a = ops[0], b = ops[1], c = ops[2];\n    if (c == 0) return 1;\n    int sum = 0;\n    for (int i = 0; i < c; ++i) sum += a + b;\n    return sum;\n}\n\nint main(void) {\n    int ops[3] = {1, 2, 3};\n    return eval(ops);\n}\n",
    "c_table": "int at(const int data[2][3], int r, int c) {\n    if (r >= 2 || c >= 3) return 1;\n    return data[r][c];\n}\n\nint main(void) {\n    int data[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    return at(data, 1, 1);\n}\n"
  },
  "07-struct": {
    "a_text": "struct Text { const char* s; int n; };\n\nint count(struct Text t) {\n    int n = 0;\n    for (int i = 0; t.s[i] != '\\0'; ++i) ++n;\n    t.n = n;\n    return t.n;\n}\n\nint main(void) {\n    struct Text t = {\"cat\", 0};\n    return count(t);\n}\n",
    "b_eval": "struct Expr { int a, b, c; };\n\nint eval(struct Expr e) {\n    if (e.c == 0) return 1;\n    int sum = 0;\n    for (int i = 0; i < e.c; ++i) sum += e.a + e.b;\n    return sum;\n}\n\nint main(void) {\n    struct Expr e = {1, 2, 3};\n    return eval(e);\n}\n",
    "c_table": "struct Table { int* data; int rows; int cols; };\n\nint at(struct Table t, int r, int c) {\n    if (r >= t.rows || c >= t.cols) return 1;\n    return t.data[r * t.cols + c];\n}\n\nint main(void) {\n    int data[6] = {1, 2, 3, 4, 5, 6};\n    struct Table t = {data, 2, 3};\n    return at(t, 1, 1);\n}\n"
  },
  "08-lib": {
    "a_text": "#include <ctype.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n#define MAX_WORDS 512\n#define MAX_WORD  64\n\ntypedef struct {\n    char w[MAX_WORD];\n    int  c;\n} WordCount;\n\nstatic int is_stop(const char* w) {\n    return strcmp(w, \"the\") == 0 || strcmp(w, \"and\") == 0 || strcmp(w, \"you\") == 0;\n}\n\nstatic int by_count(const void* a, const void* b) {\n    const WordCount* x = (const WordCount*)a;\n    const WordCount* y = (const WordCount*)b;\n    if (x->c != y->c) return y->c - x->c;\n    return strcmp(x->w, y->w);\n}\n\nint main(int argc, char** argv) {\n    int K = argc > 1 ? atoi(argv[1]) : 10;\n    WordCount freq[MAX_WORDS];\n    int n = 0;\n    char buf[MAX_WORD];\n\n    while (scanf(\"%63s\", buf) == 1) {\n        for (char* p = buf; *p; ++p)\n            *p = (char)tolower((unsigned char)*p);\n        if (is_stop(buf)) continue;\n\n        int found = -1;\n        for (int i = 0; i < n; ++i) {\n            if (strcmp(freq[i].w, buf) == 0) { found = i; break; }\n        }\n        if (found < 0) {\n            if (n >= MAX_WORDS) break;\n            snprintf(freq[n].w, MAX_WORD, \"%s\", buf);\n            freq[n].c = 1;\n            ++n;\n        } else {\n            ++freq[found].c;\n        }\n    }\n\n    qsort(freq, (size_t)n, sizeof(WordCount), by_count);\n    for (int i = 0; i < K && i < n; ++i)\n        printf(\"%s %d\\n\", freq[i].w, freq[i].c);\n    return 0;\n}\n",
    "b_eval": "#include <ctype.h>\n#include <stddef.h>\n#include <stdio.h>\n\ntypedef struct {\n    const char* s;\n    size_t i;\n    int ok;\n} Parser;\n\nint parse_expr(Parser* p);\n\nstatic int eat_int(Parser* p) {\n    int v = 0;\n    while (isdigit((unsigned char)p->s[p->i]))\n        v = v * 10 + (p->s[p->i++] - '0');\n    return v;\n}\n\nstatic int parse_factor(Parser* p) {\n    if (p->s[p->i] == '(') {\n        ++p->i;\n        int v = parse_expr(p);\n        if (!p->ok) return 0;\n        if (p->s[p->i] != ')') { p->ok = 0; return 0; }\n        ++p->i;\n        return v;\n    }\n    if (isdigit((unsigned char)p->s[p->i]))\n        return eat_int(p);\n    p->ok = 0;\n    return 0;\n}\n\nstatic int parse_term(Parser* p) {\n    int v = parse_factor(p);\n    while (p->ok && (p->s[p->i] == '*' || p->s[p->i] == '/')) {\n        char op = p->s[p->i++];\n        int rhs = parse_factor(p);\n        if (!p->ok) return 0;\n        if (op == '/' && rhs == 0) { p->ok = 0; return 0; }\n        v = op == '*' ? v * rhs : v / rhs;\n    }\n    return v;\n}\n\nint parse_expr(Parser* p) {\n    int v = parse_term(p);\n    while (p->ok && (p->s[p->i] == '+' || p->s[p->i] == '-')) {\n        char op = p->s[p->i++];\n        int rhs = parse_term(p);\n        if (!p->ok) return 0;\n        v = op == '+' ? v + rhs : v - rhs;\n    }\n    return v;\n}\n\nint main(void) {\n    Parser p = {\"1+2*(3-4)\", 0, 1};\n    int v = parse_expr(&p);\n    if (p.ok && p.s[p.i] == '\\0')\n        printf(\"ok %d\\n\", v);\n    else\n        printf(\"err\\n\");\n    return 0;\n}\n",
    "c_table": "#include <stdio.h>\n\ntypedef struct {\n    double* data;\n    int rows;\n    int cols;\n} Table;\n\nstatic double at(const Table* t, int r, int c) {\n    return t->data[r * t->cols + c];\n}\n\nstatic double sum_col(const Table* t, int c) {\n    double s = 0;\n    for (int r = 0; r < t->rows; ++r)\n        s += at(t, r, c);\n    return s;\n}\n\nstatic double at_checked(const Table* t, int r, int c, int* ok) {\n    if (r < 0 || r >= t->rows || c < 0 || c >= t->cols) {\n        *ok = 0;\n        return 0;\n    }\n    *ok = 1;\n    return at(t, r, c);\n}\n\nint main(void) {\n    double data[6] = {1, 2, 3, 4, 5, 6};\n    Table t = {data, 2, 3};\n    int ok = 1;\n    printf(\"at(1,2) = %.1f\\n\", at(&t, 1, 2));\n    printf(\"sum_col(2) = %.1f\\n\", sum_col(&t, 2));\n    double v = at_checked(&t, 5, 0, &ok);\n    printf(\"at_checked(5,0) = %.1f, ok = %d\\n\", v, ok);\n    return 0;\n}\n"
  },
  "09-control": {
    "a_text": "int main(void) {\n    const char* s = \"cat\";\n    if (s[0] == 'c') goto yes;\n    return 0;\nyes:\n    return 3;\n}\n",
    "b_eval": "int main(void) {\n    int op = 2;\n    switch (op) {\n    case 0: return 1;\n    case 1: return 2;\n    case 2: return 3;\n    default: return 9;\n    }\n}\n",
    "c_table": "int main(void) {\n    int code = 1;\n    switch (code) {\n    case 0: return 0;\n    case 1: return 5;\n    default: return 9;\n    }\n}\n"
  }
};
