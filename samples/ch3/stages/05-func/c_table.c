int at(const int* data, int rows, int cols, int r, int c) {
    if (r >= rows || c >= cols) return 1;
    int idx = 0;
    for (int i = 0; i < r; ++i) idx += cols;
    idx += c;
    return data[idx];
}

int main(void) {
    int data[6] = {1, 2, 3, 4, 5, 6};
    return at(data, 2, 3, 1, 1);
}
