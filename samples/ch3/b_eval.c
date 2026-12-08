#include <ctype.h>
#include <stddef.h>
#include <stdio.h>

typedef struct {
    const char* s;
    size_t i;
    int ok;
} Parser;

int parse_expr(Parser* p);

static int eat_int(Parser* p) {
    int v = 0;
    while (isdigit((unsigned char)p->s[p->i]))
        v = v * 10 + (p->s[p->i++] - '0');
    return v;
}

static int parse_factor(Parser* p) {
    if (p->s[p->i] == '(') {
        ++p->i;
        int v = parse_expr(p);
        if (!p->ok) return 0;
        if (p->s[p->i] != ')') { p->ok = 0; return 0; }
        ++p->i;
        return v;
    }
    if (isdigit((unsigned char)p->s[p->i]))
        return eat_int(p);
    p->ok = 0;
    return 0;
}

static int parse_term(Parser* p) {
    int v = parse_factor(p);
    while (p->ok && (p->s[p->i] == '*' || p->s[p->i] == '/')) {
        char op = p->s[p->i++];
        int rhs = parse_factor(p);
        if (!p->ok) return 0;
        if (op == '/' && rhs == 0) { p->ok = 0; return 0; }
        v = op == '*' ? v * rhs : v / rhs;
    }
    return v;
}

int parse_expr(Parser* p) {
    int v = parse_term(p);
    while (p->ok && (p->s[p->i] == '+' || p->s[p->i] == '-')) {
        char op = p->s[p->i++];
        int rhs = parse_term(p);
        if (!p->ok) return 0;
        v = op == '+' ? v + rhs : v - rhs;
    }
    return v;
}

int main(void) {
    Parser p = {"1+2*(3-4)", 0, 1};
    int v = parse_expr(&p);
    if (p.ok && p.s[p.i] == '\0')
        printf("ok %d\n", v);
    else
        printf("err\n");
    return 0;
}
