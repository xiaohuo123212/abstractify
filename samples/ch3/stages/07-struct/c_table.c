struct Table { int* data; int rows; int cols; };

int at(struct Table t, int r, int c) {
    if (r >= t.rows || c >= t.cols) return 1;
    return t.data[r * t.cols + c];
}

int main(void) {
    int data[6] = {1, 2, 3, 4, 5, 6};
    struct Table t = {data, 2, 3};
    return at(t, 1, 1);
}
