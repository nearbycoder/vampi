ENTRY(_start)
PHDRS { note PT_NOTE; text PT_LOAD FLAGS(5); ro PT_LOAD FLAGS(4); data PT_LOAD FLAGS(6); tls PT_TLS; }
SECTIONS {
    . = 1M;
    .note.pvh : { KEEP(*(.note.pvh)) } :text :note
    .text : { *(.text.boot) *(.text .text.*) } :text
    . = ALIGN(4K);
    .rodata : { *(.rodata .rodata.*) } :ro
    .eh_frame : { *(.eh_frame) } :ro
    . = ALIGN(4K);
    .tdata : ALIGN(64) { __tdata_start = .; *(.tdata .tdata.*) *(.tbss .tbss.*) } :data :tls
    __tls_size = ALIGN(SIZEOF(.tdata), 64);
    .data : { *(.data .data.*) } :data
    .init_array : { KEEP(*(.init_array .init_array.*)) } :data
    .bss : { *(.bss .bss.*) *(COMMON) } :data
    . = ALIGN(4K);
    __kernel_end = .;
}
