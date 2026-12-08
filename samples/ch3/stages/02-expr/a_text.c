int main(void) {
    const char* s = "cat";
    int n = 0;
    while (s[n] != '\0')
        ++n;
    return n > 0 ? n : 0;   /* 退出码 3 */
}
