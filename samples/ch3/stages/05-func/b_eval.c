int eval(int a, int b, int c) {
    if (c == 0) return 1;
    int sum = 0;
    for (int i = 0; i < c; ++i) sum += a + b;
    return sum;
}

int main(void) {
    return eval(1, 2, 3);
}
