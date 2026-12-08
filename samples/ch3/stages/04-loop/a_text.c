int main(void) {
    const char* s = "cat";
    int n = 0;
    for (int i = 0; s[i] != '\0'; ++i) ++n;
    if (n > 0) return n;
    return 0;
}
