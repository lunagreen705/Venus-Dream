// Windows x64 local desktop host. All paths below are relative to the EXE.
typedef unsigned int U;typedef unsigned long long Z;typedef unsigned short W;
typedef void* H;
extern U GetModuleFileNameW(H,W*,U),GetFileAttributesW(const W*),ExpandEnvironmentStringsW(const W*,W*,U),GetLastError(void);
extern int SetCurrentDirectoryW(W*),MessageBoxW(H,const W*,const W*,U),BCryptGenRandom(H,void*,U,U);
extern H CreateFileW(const W*,U,U,H,U,U,H);
extern H CreateFileA(const char*,U,U,H,U,U,H);
extern U GetFileSize(H,U*);
extern int ReadFile(H,void*,U,U*,H),WriteFile(H,const void*,U,U*,H),CloseHandle(H),MoveFileExA(const char*,const char*,U),CopyFileA(const char*,const char*,int),FlushFileBuffers(H);
extern Z GetTickCount64(void);
extern void ExitProcess(U);
extern int CreateProcessW(const W*,W*,H,H,int,U,H,W*,void*,void*);
extern int WSAStartup(W,void*),bind(Z,void*,int),listen(Z,int),getsockname(Z,void*,int*),recv(Z,char*,int,int),send(Z,const char*,int,int),closesocket(Z),setsockopt(Z,int,int,const char*,int),select(int,void*,void*,void*,void*);
extern Z socket(int,int,int),accept(Z,void*,int*);
#define CAP 66000000
#define BAD ((H)-1)
static char data[CAP+16384],prefix[64],head[1024],path[220],file[220],tmp[250];
static int length(const char*s){int n=0;while(s[n])n++;return n;}
static void add(char*b,const char*s){b+=length(b);while((*b++=*s++));}
static int starts(const char*a,const char*b){while(*b)if(*a++!=*b++)return 0;return 1;}
static int eq(const char*a,const char*b){return starts(a,b)&&!a[length(b)];}
static int letter(char c){return c>='a'&&c<='z'||c>='A'&&c<='Z';}
static int digit(char c){return c>='0'&&c<='9';}
static int number(char*s){int n=0;while(digit(*s)){if(n>100000000)return CAP+1;n=n*10+*s++-'0';}return n;}
static void dec(char*s,int n){if(n>9)dec(s,n/10);int i=length(s);s[i]='0'+n%10;s[i+1]=0;}
static char* header(char*s,const char*k){while(*s){if(*s++!='\n')continue;int j=0;while(k[j]&&((s[j]|32)==k[j]))j++;if(!k[j]){s+=j;while(*s==' ')s++;return s;}}return "";}
static int writeall(Z s,const char*p,int n){while(n>0){int z=send(s,p,n,0);if(z<1)return 0;n-=z;p+=z;}return 1;}
static void respond(Z s,int code,const char*type,const char*p,int n,int from,int total){
 head[0]=0;add(head,"HTTP/1.1 ");dec(head,code);add(head,code==200?" OK":code==206?" Partial Content":" Error");
 add(head,"\r\nContent-Type: ");add(head,type);add(head,"\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\nX-Frame-Options: SAMEORIGIN\r\nAccept-Ranges: bytes\r\nContent-Length: ");dec(head,n);
 if(code==206){add(head,"\r\nContent-Range: bytes ");dec(head,from);add(head,"-");dec(head,from+n-1);add(head,"/");dec(head,total);}
 add(head,"\r\n\r\n");if(writeall(s,head,length(head)))writeall(s,p,n);
}
static void status(Z s,int code){respond(s,code,"text/plain",code==200?"ok":"no",2,0,0);}
static const char* mime(const char*e){
#define EXT(a,b) if(eq(e,a))return b
 EXT("png","image/png");EXT("jpg","image/jpeg");EXT("jpeg","image/jpeg");EXT("webp","image/webp");EXT("mp3","audio/mpeg");EXT("ogg","audio/ogg");EXT("wav","audio/wav");EXT("flac","audio/flac");EXT("m4a","audio/mp4");EXT("mp4","video/mp4");EXT("webm","video/webm");return 0;
}
static const char* asset(const char*f){
 if(!starts(f,"Assets/"))return 0;
 const char*q=f+7;while(letter(*q))q++;if(*q!='/')return 0;
 const char*id=++q;while(letter(*q)||digit(*q)||*q=='_'||*q=='-')q++;
 if(*q!='.'||q-id<1||q-id>84)return 0;
 const char*m=mime(q+1);if(!m)return 0;
 if(starts(f,"Assets/Art/"))return eq(m,"image/png")?m:0;
 if(!starts(id,"a_"))return 0;
 return starts(f,"Assets/Images/")&&starts(m,"image/")||starts(f,"Assets/Audio/")&&starts(m,"audio/")||starts(f,"Assets/Video/")&&starts(m,"video/")?m:0;
}
static int store(const char*f,char*p,int n,int replace){
 tmp[0]=0;add(tmp,f);add(tmp,".writing");
 H h=CreateFileA(tmp,0x40000000,0,0,2,128,0);if(h==BAD)return 0;
 U done=0;int ok=WriteFile(h,p,n,&done,0)&&done==n&&FlushFileBuffers(h);CloseHandle(h);
 if(!ok)return 0;
 if(eq(f,"Project/project.json")&&!CopyFileA(f,"Project/previous.json",0))return 0;
 return MoveFileExA(tmp,f,8|replace);
}
static Z last;
static char origin[80];
static void route(Z s){
 int n=0,k=0;
 while(!k&&n<16000){int z=recv(s,data+n,16000-n,0);if(z<1)return;int i=n>3?n-3:0;n+=z;for(;i+3<n;i++)if(data[i]==13&&data[i+1]==10&&data[i+2]==13&&data[i+3]==10){k=i+4;break;}}
 if(!k)return;
 data[k-1]=0;int post=starts(data,"POST ");
 if(!post&&!starts(data,"GET "))return status(s,405);
 char*p=data+(post?5:4);
 if(!starts(p,prefix))return status(s,404);p+=length(prefix);
 int i=0;while(*p&&*p!=' '&&*p!='?'&&i<185)path[i++]=*p++;path[i]=0;
 if(*p!=' '&&*p!='?')return status(s,400);
 last=GetTickCount64();
 if(eq(path,"ping"))return status(s,200);
 if(eq(path,"favicon.ico"))return status(s,404);
 int project=eq(path,"Project/project.json"),state=eq(path,"Project/saves.json");
#ifndef EDITOR
 // The desktop game can write only these fixed snapshot names.
 state=state||eq(path,"Project/meta_profile.json")||eq(path,"Project/run_snapshot_before.json")
  ||eq(path,"Project/run_snapshot_1_day.json")||eq(path,"Project/run_snapshot_1_dusk.json")
  ||eq(path,"Project/run_snapshot_2_day.json")||eq(path,"Project/run_snapshot_2_dusk.json")
  ||eq(path,"Project/run_snapshot_3_day.json")||eq(path,"Project/run_snapshot_3_dusk.json");
#endif
 const char*m=asset(path);
 if(post){
 char*o=header(data,"origin:");if(!starts(o,origin)||o[length(origin)]!='\r')return status(s,403);
#ifdef EDITOR
 if(!project&&(!m||starts(path,"Assets/Art/")))return status(s,403);
#else
 if(!state)return status(s,403);
#endif
 int want=number(header(data,"content-length:"));if(want<1||want>CAP)return status(s,413);
 int got=n-k;while(got<want){int z=recv(s,data+k+got,want-got,0);if(z<=0)return;got+=z;}
 if((state||project)&&(data[k]!='{'||data[k+want-1]!='}'))return status(s,400);
 return status(s,store(path,data+k,want,project||state)?200:409);
 }
#ifdef EDITOR
 if(eq(path,"")){m="text/html; charset=utf-8";add(path,"App/editor.html");}
 if(eq(path,"App/game.html")||eq(path,"player.exe"))m="application/octet-stream";
#else
 if(eq(path,"")){m="text/html; charset=utf-8";add(path,"App/game.html");}
#endif
 if(project||state)m="application/json";
 if(!m)return status(s,404);
 char*r=header(data,"range:");int start=0,end=-1,range=starts(r,"bytes=");
 if(range){r+=6;start=number(r);while(digit(*r))r++;if(*r=='-'&&digit(r[1]))end=number(r+1);}
 H h;
 if(eq(path,"player.exe"))h=CreateFileW(L"維納斯之夢.exe",0x80000000,7,0,3,128,0);else
 h=CreateFileA(path,0x80000000,7,0,3,128,0);
 if(h==BAD)return status(s,404);
 U high=0,size=GetFileSize(h,&high),got=0;int ok=!high&&size<=CAP&&ReadFile(h,data,size,&got,0)&&got==size;CloseHandle(h);
 if(!ok)return status(s,500);
 if(end<0||end>=size)end=size-1;
 if(start>end)return status(s,416);
 respond(s,range?206:200,m,data+start,end-start+1,start,size);
}
static W root[2048],exe[2048],cmd[5000];
static void cat(W*b,const W*s){while(*b)b++;while((*b++=*s++));}
static void widen(W*b,char*s){while(*b)b++;while(*s)*b++=*s++;*b=0;}
static void fail(const W*s){MessageBoxW(0,s,L"維納斯之夢",16);ExitProcess(1);}
static int launch(const W*pat){
 if(ExpandEnvironmentStringsW(pat,exe,2048)>2048||GetFileAttributesW(exe)==0xffffffff)return 0;
 cmd[0]=0;cat(cmd,L"\"");cat(cmd,exe);cat(cmd,L"\" --new-window --window-size=1360,880 --app=");widen(cmd,origin);widen(cmd,prefix);
 Z si[13]={104},pi[3]={0};
 if(!CreateProcessW(exe,cmd,0,0,0,0,0,0,si,pi))return 0;
 CloseHandle((H)pi[1]);CloseHandle((H)pi[0]);return 1;
}
static char ws[1024];
void entry(void){
 U len=GetModuleFileNameW(0,root,2048);if(!len||len>=2048)fail(L"請把資料夾移到較短的路徑。");
 while(len&&root[len-1]!='\\')len--;root[len]=0;
 if(!SetCurrentDirectoryW(root)||GetFileAttributesW(L"Project\\project.json")==0xffffffff||GetFileAttributesW(
#ifdef EDITOR
 L"App\\editor.html"
#else
 L"App\\game.html"
#endif
 )==0xffffffff)fail(L"請完整解壓縮，保留 App、Assets 和 Project 與 EXE 在同一層。");
 if(WSAStartup(0x202,(void*)ws))fail(L"Windows 本機通訊初始化失敗。");
 Z srv=socket(2,1,6);U addr[4]={2,0x0100007f,0,0};int al=16;
 if(srv==(Z)-1||bind(srv,addr,16)||listen(srv,32)||getsockname(srv,addr,&al))fail(L"無法建立本機連線。");
 add(origin,"http://127.0.0.1:");dec(origin,((addr[0]>>16)&255)*256+(addr[0]>>24));
 unsigned char token[16];if(BCryptGenRandom(0,token,16,2))fail(L"無法產生本機識別碼。");
 const char*digits="0123456789abcdef";prefix[0]='/';for(int i=0;i<16;i++){prefix[1+2*i]=digits[token[i]>>4];prefix[2+2*i]=digits[token[i]&15];}prefix[33]='/';
 if(!launch(L"%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe")&&!launch(L"%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe")&&!launch(L"%LocalAppData%\\Microsoft\\Edge\\Application\\msedge.exe")&&!launch(L"%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe")&&!launch(L"%LocalAppData%\\Google\\Chrome\\Application\\chrome.exe")&&!launch(L"%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe"))fail(L"請安裝 Microsoft Edge 或 Google Chrome 後重試。");
 last=GetTickCount64();
 while(GetTickCount64()-last<360000){
 Z set[65];set[0]=1;set[1]=srv;int tv[2]={2,0};if(select(0,set,0,0,tv)<=0)continue;
 Z s=accept(srv,0,0);if(s==(Z)-1)continue;
 int wait=3000;setsockopt(s,65535,0x1006,(void*)&wait,4);setsockopt(s,65535,0x1005,(void*)&wait,4);route(s);closesocket(s);
 }
 closesocket(srv);ExitProcess(0);
}

#ifdef VENUS_CRT
int WinMain(void *instance,void *previous,char *args,int show){
 entry();return 0;
}
#endif
