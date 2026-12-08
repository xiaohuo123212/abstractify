struct Expr { int a, b, c; };

int eval(struct Expr e) {
    if (e.c == 0) return 1;
    int sum = 0;
    for (int i = 0; i < e.c; ++i) sum += e.a + e.b;
    return sum;
}

int main(void) {
    struct Expr e = {1, 2, 3};
    return eval(e);
}
