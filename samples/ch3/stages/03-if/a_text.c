int main(void) {
    const char* s = "cat";
    int n = 0;
    while (s[n] != '\0') ++n;
    if (n > 0) return n;
    return 0;
}
