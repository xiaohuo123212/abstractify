#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_WORDS 512
#define MAX_WORD  64

typedef struct {
    char w[MAX_WORD];
    int  c;
} WordCount;

static int is_stop(const char* w) {
    return strcmp(w, "the") == 0 || strcmp(w, "and") == 0 || strcmp(w, "you") == 0;
}

static int by_count(const void* a, const void* b) {
    const WordCount* x = (const WordCount*)a;
    const WordCount* y = (const WordCount*)b;
    if (x->c != y->c) return y->c - x->c;
    return strcmp(x->w, y->w);
}

int main(int argc, char** argv) {
    int K = argc > 1 ? atoi(argv[1]) : 10;
    WordCount freq[MAX_WORDS];
    int n = 0;
    char buf[MAX_WORD];

    while (scanf("%63s", buf) == 1) {
        for (char* p = buf; *p; ++p)
            *p = (char)tolower((unsigned char)*p);
        if (is_stop(buf)) continue;

        int found = -1;
        for (int i = 0; i < n; ++i) {
            if (strcmp(freq[i].w, buf) == 0) { found = i; break; }
        }
        if (found < 0) {
            if (n >= MAX_WORDS) break;
            snprintf(freq[n].w, MAX_WORD, "%s", buf);
            freq[n].c = 1;
            ++n;
        } else {
            ++freq[found].c;
        }
    }

    qsort(freq, (size_t)n, sizeof(WordCount), by_count);
    for (int i = 0; i < K && i < n; ++i)
        printf("%s %d\n", freq[i].w, freq[i].c);
    return 0;
}
