int main(void) {
    const char* s = "cat";
    if (s[0] == 'c') goto yes;
    return 0;
yes:
    return 3;
}
