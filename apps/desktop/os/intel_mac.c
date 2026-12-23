// On an Intel Mac `stat` and its like exist twice: as `_stat`, which fills in what Mac OS X 10.4 had, and as `_stat$INODE64`, which every
// program uses since. Blood 0.0.19 calls the first with the layout of the second, so sizes and kinds of files come out wrong. These take the
// place of the first in this program, and call the second. Nothing of this is there on other machines.
#if defined(__APPLE__) && defined(__x86_64__)
#include <sys/stat.h>

int vampi_stat(const char *path, struct stat *s) __asm("_stat");
int vampi_lstat(const char *path, struct stat *s) __asm("_lstat");
int vampi_fstat(int fd, struct stat *s) __asm("_fstat");
int vampi_fstatat(int fd, const char *path, struct stat *s, int flags) __asm("_fstatat");

int vampi_stat(const char *path, struct stat *s) { return stat(path, s); }
int vampi_lstat(const char *path, struct stat *s) { return lstat(path, s); }
int vampi_fstat(int fd, struct stat *s) { return fstat(fd, s); }
int vampi_fstatat(int fd, const char *path, struct stat *s, int flags) { return fstatat(fd, path, s, flags); }
#else
typedef int nothing_here;
#endif
