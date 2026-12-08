.intel_syntax noprefix

.data
msg:    .asciz "cat"

.text
.globl main
main:
    lea  rsi, [rip + msg]
    xor  eax, eax          # n = 0
.Lloop:
    cmp  byte ptr [rsi + rax], 0
    je   .Ldone
    inc  rax               # ++n
    jmp  .Lloop
.Ldone:
    ret                    # return n（退出码 3）
