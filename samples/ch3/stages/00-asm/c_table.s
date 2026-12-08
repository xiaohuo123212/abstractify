.intel_syntax noprefix

.data
data:   .long 10, 20, 30

.text
.globl main
main:
    lea  rsi, [rip + data]
    mov  eax, dword ptr [rsi + 4]   # data[1]
    ret                            # 退出码 20
