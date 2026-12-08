struct Text { const char* s; int n; };

int count(struct Text t) {
    int n = 0;
    for (int i = 0; t.s[i] != '\0'; ++i) ++n;
    t.n = n;
    return t.n;
}

int main(void) {
    struct Text t = {"cat", 0};
    return count(t);
}
