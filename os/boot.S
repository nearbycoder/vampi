# PVH entry: 32-bit protected mode, paging off. Leaves the CPU in 64-bit mode with 4 GiB
# identity mapped, SSE and AVX on, FS pointing at one static TLS block, then calls C.
    .section .note.pvh, "a", @note
    .long 4, 4, 18                      # name size, value size, XEN_ELFNOTE_PHYS32_ENTRY
    .asciz "Xen"
    .long _start

    .section .text.boot, "ax"
    .code32
    .globl _start
_start:
    cli
    cld
    movl %ebx, pvh_start_info           # PVH passes struct hvm_start_info * in %ebx
    movl $stack_top, %esp
    movl $pdpt + 3, pml4                # page tables: 4 x 512 pages of 2 MiB
    movl $pd + 3, %eax
    movl $pdpt, %edi
    movl $4, %ecx
1:  movl %eax, (%edi)
    addl $4096, %eax
    addl $8, %edi
    loop 1b
    movl $0x83, %eax
    movl $pd, %edi
    movl $2048, %ecx
2:  movl %eax, (%edi)
    addl $0x200000, %eax
    addl $8, %edi
    loop 2b
    movl $0x40620, %eax                 # CR4: PAE, OSFXSR, OSXMMEXCPT, OSXSAVE
    movl %eax, %cr4
    movl $pml4, %eax
    movl %eax, %cr3
    movl $0xC0000080, %ecx              # EFER.LME
    rdmsr
    orl $0x100, %eax
    wrmsr
    movl $0x80010033, %eax              # CR0: PG WP NE ET MP PE, EM clear
    movl %eax, %cr0
    lgdt gdt_ptr
    ljmp $8, $long_mode

    .code64
long_mode:
    movw $16, %ax
    movw %ax, %ds
    movw %ax, %es
    movw %ax, %ss
    xorl %ecx, %ecx                     # XCR0: x87, SSE, AVX. Blood builds for x86-64-v3
    xgetbv
    orl $7, %eax
    xsetbv
    movl $__tdata_start, %esi           # copy the TLS image
    movl $tls_block, %edi
    movl $__tls_size, %ecx
    rep movsb
    movl $tls_block, %eax               # the thread pointer sits just past the TLS image
    addl $__tls_size, %eax
    movl %eax, (%rax)                   # x86-64 ABI: %fs:0 holds its own address
    xorl %edx, %edx
    movl $0xC0000100, %ecx              # FS_BASE
    wrmsr
    call boot_main
5:  hlt
    jmp 5b

    .globl _setjmp, _longjmp
_setjmp:
    movq %rbx, (%rdi); movq %rbp, 8(%rdi); movq %r12, 16(%rdi); movq %r13, 24(%rdi)
    movq %r14, 32(%rdi); movq %r15, 40(%rdi)
    leaq 8(%rsp), %rdx; movq %rdx, 48(%rdi)
    movq (%rsp), %rdx; movq %rdx, 56(%rdi)
    xorl %eax, %eax
    ret
_longjmp:
    movl %esi, %eax
    testl %eax, %eax
    jnz 6f
    incl %eax
6:  movq (%rdi), %rbx; movq 8(%rdi), %rbp; movq 16(%rdi), %r12; movq 24(%rdi), %r13
    movq 32(%rdi), %r14; movq 40(%rdi), %r15; movq 48(%rdi), %rsp
    jmp *56(%rdi)

# Each CPU exception names itself and stops the machine.
    .globl fault_stubs, tick_stub
fault_stubs:
    .set n, 0
    .rept 32
    .balign 16
    movl $n, %edi
    movq %rsp, %rsi
    jmp fault
    .set n, n + 1
    .endr
# The timer. IST 1 gives it a private stack, because Blood keeps data below %rsp (the red zone).
tick_stub:
    pushq %rax; pushq %rcx; pushq %rdx; pushq %rsi; pushq %rdi
    pushq %r8; pushq %r9; pushq %r10; pushq %r11
    movl $7, %eax
    xorl %edx, %edx
    xsave64 fpu_area
    cld
    subq $8, %rsp
    movq tick_count, %rdi
    call *tick_handler
    movq %rax, tick_count
    addq $8, %rsp
    movl $7, %eax
    xorl %edx, %edx
    xrstor64 fpu_area
    popq %r11; popq %r10; popq %r9; popq %r8
    popq %rdi; popq %rsi; popq %rdx; popq %rcx; popq %rax
    iretq

    .data
    .balign 8
    .globl gdt, pvh_start_info
pvh_start_info: .quad 0
gdt: .quad 0, 0x00AF9A000000FFFF, 0x00CF92000000FFFF, 0, 0      # null, code, data, TSS
gdt_ptr: .word 39
    .long gdt

    .bss
    .balign 4096
pml4: .skip 4096
pdpt: .skip 4096
pd: .skip 4096 * 4
fpu_area: .skip 4096
tls_block: .skip 65536
    .skip 262144
stack_top:
    .section .note.GNU-stack, "", @progbits
