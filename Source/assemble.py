from ctypes import *
import sys,re
l=CDLL('libLLVM-19.so')
P=c_void_p; S=c_char_p; I=c_int
def ll(name,ret,*args):
 f=getattr(l,'LLVM'+name);f.argtypes=args;f.restype=ret;return f
for a in ['TargetInfo','Target','TargetMC','AsmPrinter','AsmParser']:ll('InitializeX86'+a,None)()
t=b'x86_64-pc-windows-msvc'
target=P();err=S()
assert not ll('GetTargetFromTriple',I,S,P,P)(t,byref(target),byref(err))
m=ll('ModuleCreateWithName',P,S)(b'main')
ll('SetTarget',None,P,S)(m,t)
machine=ll('CreateTargetMachine',P,P,S,S,S,I,I,I)(target,t,b'generic',b'',2,0,0)
s=open(sys.argv[1]).read().replace('@PLT','')
s=re.sub(r'^\s*\.(?:file|type|size|local|section\s+\.note).*','',s,flags=re.M)
s=re.sub(r'\.section\s+\.rodata.*','.section .rdata,"dr"',s)
s=re.sub(r'\.comm\s+([^,]+),(\d+),(\d+)',r'.bss\n.balign \3\n\1:\n.zero \2',s)
s=re.sub(r'\.align (\d+)',r'.balign \1',s)
s=s.replace('.string\t','.asciz\t')
ll('SetModuleInlineAsm',None,P,S)(m,s.encode())
assert not ll('TargetMachineEmitToFile',I,P,P,S,I,P)(machine,m,sys.argv[2].encode(),1,byref(err)),err.value
