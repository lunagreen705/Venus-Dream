#!/bin/bash
set -eu
flags='-Os -mabi=ms -mno-red-zone -fshort-wchar -ffreestanding -fno-asynchronous-unwind-tables -fno-stack-protector -fno-ident -fpie -fno-jump-tables -maccumulate-outgoing-args -fno-tree-loop-distribute-patterns'
mkdir -p obj
lib(){
 local lib=$1;shift
 (cd obj
 echo "LIBRARY $lib.dll" > import.def
 echo EXPORTS >> import.def
 printf '%s\n' "$@" >> import.def
 printf 'void %s(void){}\n' "$@" > symbols.c
 gcc -c $flags symbols.c; objcopy -O pe-x86-64 symbols.o symbols.obj
 ld -mi386pep --dll -e 0 -o "$lib.dll" import.def symbols.obj --out-implib "$lib.a")
}
lib KERNEL32 CreateFileW CreateFileA GetFileSize WriteFile ReadFile FlushFileBuffers CloseHandle CopyFileA MoveFileExA GetModuleFileNameW SetCurrentDirectoryW GetFileAttributesW ExpandEnvironmentStringsW GetTickCount64 ExitProcess CreateProcessW
lib USER32 MessageBoxW
lib BCRYPT BCryptGenRandom
lib WS2_32 WSAStartup bind listen getsockname recv send closesocket setsockopt select socket accept
for type in EDITOR GAME;do
 gcc $flags -D_WIN32 -D$type -S host.c -o obj/main.s
 python assemble.py obj/main.s obj/main.obj
 if [ "$type" = EDITOR ];then dest=維納斯之夢編輯器;else dest=維納斯之夢;fi
 ld -mi386pep --subsystem windows:6.0 --dynamicbase --nxcompat -e entry -s -o "../$dest.exe" obj/main.obj obj/*.a
done
