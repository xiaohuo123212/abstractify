int main(void) {
    int data[6] = {1, 2, 3, 4, 5, 6};
    int r = 1, c = 1;
    if (r >= 2 || c >= 3) return 1;
    return data[r * 3 + c];
}
