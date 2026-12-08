int count(const char* s) {
    int n = 0;
    for (int i = 0; s[i] != '\0'; ++i) ++n;
    if (n > 0) return n;
    return 0;
}

int main(void) {
    return count("cat");
}
