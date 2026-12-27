#include "host.c"
int main(int argc,char**argv){
 int fd=socket(2,1,0);struct sockaddr_in addr={.sin_family=2,.sin_addr.s_addr=htonl(0x7f000001),.sin_port=htons(atoi(argv[1]))};
 int enable=1;setsockopt(fd,SOL_SOCKET,SO_REUSEADDR,&enable,sizeof(enable));
 if(bind(fd,(void*)&addr,sizeof(addr))||listen(fd,10))return 1;
 sprintf(origin,"http://127.0.0.1:%s",argv[1]);strcpy(prefix,"/test/");
 for(;;){int c=accept(fd,0,0);route(c);close(c);}
}
