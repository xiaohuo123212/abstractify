#include <stdio.h>

typedef struct {
    double* data;
    int rows;
    int cols;
} Table;

static double at(const Table* t, int r, int c) {
    return t->data[r * t->cols + c];
}

static double sum_col(const Table* t, int c) {
    double s = 0;
    for (int r = 0; r < t->rows; ++r)
        s += at(t, r, c);
    return s;
}

static double at_checked(const Table* t, int r, int c, int* ok) {
    if (r < 0 || r >= t->rows || c < 0 || c >= t->cols) {
        *ok = 0;
        return 0;
    }
    *ok = 1;
    return at(t, r, c);
}

int main(void) {
    double data[6] = {1, 2, 3, 4, 5, 6};
    Table t = {data, 2, 3};
    int ok = 1;
    printf("at(1,2) = %.1f\n", at(&t, 1, 2));
    printf("sum_col(2) = %.1f\n", sum_col(&t, 2));
    double v = at_checked(&t, 5, 0, &ok);
    printf("at_checked(5,0) = %.1f, ok = %d\n", v, ok);
    return 0;
}
