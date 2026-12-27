#include <stdio.h>
#include <sys/socket.h>
#include <unistd.h>
#include <arpa/inet.h>
#include <string.h>
#include <time.h>
#include <stdlib.h>
static H CreateFileA(const char*f,U a,int b,int c,int d,int e,int g){H h=fopen(f,d==2?"wb":"rb");return h?h:(H)-1;}
static int GetFileSize(H h,U*q){fseek(h,0,2);int n=ftell(h);rewind(h);return n;}
static int WriteFile(H h,char*p,U n,U*m,int z){*m=fwrite(p,1,n,h);return *m==n;}
static int ReadFile(H h,char*p,U n,U*m,int z){*m=fread(p,1,n,h);return *m==n;}
#define CloseHandle fclose
#define FlushFileBuffers(h) (!fflush(h))
#define MoveFileExA(s,t,r) (((r)&1||access(t,0))&&!rename(s,t))
#define CopyFileA(s,t,f) (!system("cp Project/project.json Project/previous.json"))
#define GetTickCount64() time(0)
