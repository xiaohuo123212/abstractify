int at(const int data[2][3], int r, int c) {
    if (r >= 2 || c >= 3) return 1;
    return data[r][c];
}

int main(void) {
    int data[2][3] = {{1, 2, 3}, {4, 5, 6}};
    return at(data, 1, 1);
}
