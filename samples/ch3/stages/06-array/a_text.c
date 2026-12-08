int count(const char* s) {
    int n = 0;
    for (int i = 0; s[i] != '\0'; ++i) ++n;
    return n;
}

int main(void) {
    const char* words[1] = {"cat"};
    return count(words[0]);
}
