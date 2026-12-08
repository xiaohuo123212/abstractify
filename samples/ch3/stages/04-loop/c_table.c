int main(void) {
    int data[6] = {1, 2, 3, 4, 5, 6};
    int r = 1, c = 1;
    if (r >= 2 || c >= 3) return 1;
    int idx = 0;
    for (int i = 0; i < r; ++i) idx += 3;
    idx += c;
    return data[idx];
}
