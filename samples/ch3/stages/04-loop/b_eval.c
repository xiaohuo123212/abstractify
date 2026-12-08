int main(void) {
    int a = 1, b = 2, c = 3;
    if (c == 0) return 1;
    int sum = 0;
    for (int i = 0; i < c; ++i) sum += a + b;
    return sum;
}
