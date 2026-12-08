int eval(const int* ops) {
    int a = ops[0], b = ops[1], c = ops[2];
    if (c == 0) return 1;
    int sum = 0;
    for (int i = 0; i < c; ++i) sum += a + b;
    return sum;
}

int main(void) {
    int ops[3] = {1, 2, 3};
    return eval(ops);
}
