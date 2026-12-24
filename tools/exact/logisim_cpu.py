"""Writes the finished circuit for the "your own processor" lab (deg-d8) as a Logisim Evolution 4.0 file.
  python3 tools/exact/logisim_cpu.py > data/deg-d8-cpu.circ
Test it (prints OUT and PC on every tick, 42 rows, ending at 0000 1100):
  python3 tools/exact/logisim_cpu.py --pins > t.circ
  java -Djava.awt.headless=true -jar logisim-evolution-4.0.0-all.jar -t table,halt t.circ"""
import sys
ROM="503 40e 504 40f 501 40d 500 40c 10c 20e 40c 10f 30d 40f 810 608 10c e00 f00".split()
CTL="000 001 003 00b 010 005 040 000 080 000 000 000 000 000 020 100".split()
LIB={'w':(0,'#Wiring'),'g':(1,'#Gates'),'p':(2,'#Plexers'),'a':(3,'#Arithmetic'),'m':(4,'#Memory'),'i':(5,'#I/O'),'b':(6,'#Base')}
out=[]; X=lambda k,v:f'<a name="{k}" val="{v}"/>'
def comp(l,name,x,y,attrs,extra=''):
    out.append(f'    <comp lib="{LIB[l][0]}" loc="({x},{y})" name="{name}">'+''.join(X(k,v) for k,v in attrs.items())+extra+'</comp>')
def tun(net,w,x,y,left):
    comp('w','Tunnel',x,y,{'facing':'east' if left else 'west','label':net,'width':w})
def text(s,x,y): comp('b','Text',x,y,{'text':s,'font':'SansSerif bold 16'})
def part(l,name,x,y,attrs,ports,extra=''):   # ports: (dx,dy,width,net,left?)
    comp(l,name,x,y,attrs,extra)
    for dx,dy,w,net,left in ports: tun(net,w,x+dx,y+dy,left)
def reg(label,x,y,d,q,en):
    part('m','Register',x,y,{'width':8,'label':label},[(60,30,8,q,False),(0,30,8,d,True),(0,50,1,en,True),(0,70,1,'CLK',True)])
def mux(x,y,a,b,s,o,w=8):
    part('p','Multiplexer',x,y,{'width':w,'enable':'false'},[(-30,-10,w,a,True),(-30,10,w,b,True),(-20,20,1,s,True),(0,0,w,o,False)])
def add(x,y,a,b,o,cin): part('a','Adder',x,y,{'width':8},[(-40,-10,8,a,True),(-40,10,8,b,True),(0,0,8,o,False)]+([(-20,-20,1,cin,True)] if cin else []))
def const(v,w,x,y,net): comp('w','Constant',x,y,{'width':w,'value':hex(v)}); tun(net,w,x,y,False)
def mem(name,aw,words): return '<a name="contents">addr/data: '+f'{aw} 12\n'+' '.join(words)+'\n</a>'
text('Program counter: add 1, or jump',200,60)
comp('w','Clock',80,100,{}); tun('CLK',1,80,100,False)
const(1,8,80,140,'ONE')
add(260,200,'PC','ONE','PCPLUS1',None)
mux(460,200,'PCPLUS1','OPERAND','TAKE','NEXTPC')
part('g','NOT Gate',620,120,{},[(0,0,1,'RUN',False),(-30,0,1,'HLT',True)])
reg('PC',640,170,'NEXTPC','PC','RUN')
text('Fetch and split the instruction',200,320)
part('m','ROM',160,350,{'addrWidth':8,'dataWidth':12,'label':'PROGRAM'},[(0,10,8,'PC',True),(240,60,12,'WORD',False)],mem('p',8,ROM))
def split(x,y,net,width,groups):
    a={'fanout':len(groups),'incoming':width,'appear':'right'}; b=0
    for gi,(n,w) in enumerate(groups):
        for _ in range(w): a[f'bit{b}']=gi; b+=1
    comp('w','Splitter',x,y,a); tun(net,width,x,y,True)
    for gi,(n,w) in enumerate(groups): tun(n,w,x+20,y+10*(gi+1),False)
split(620,380,'WORD',12,[('OPERAND',8),('OPCODE',4)])
text('Control table: one word for each opcode',200,560)
part('m','ROM',160,590,{'addrWidth':4,'dataWidth':9,'label':'CONTROL'},[(0,10,4,'OPCODE',True),(240,60,9,'CTRL',False)],mem('c',4,CTL).replace('4 12','4 9'))
split(620,600,'CTRL',9,[(n,1) for n in ('ALOAD','SRCALU','SRCIMM','SUB','WRITE','OUTLOAD','JMP','JZ','HLT')])
text('Data memory',880,320)
const(1,1,900,360,'HIGH')
part('m','RAM',1000,350,{'addrWidth':8,'dataWidth':8,'asyncread':'true','databus':'bibus','label':'DATA'},[(0,10,8,'OPERAND',True),(240,90,8,'MEMORY',False),(0,90,8,'A',True),(0,50,1,'WRITE',True),(0,60,1,'HIGH',True),(0,70,1,'CLK',True)])
text('Add or subtract, choose, store in A',880,560)
part('w','Bit Extender',960,680,{'in_width':1,'out_width':8,'type':'sign'},[(0,0,8,'SUBALL',False),(-40,0,1,'SUB',True)])
part('g','XOR Gate',1240,620,{'width':8,'size':30,'inputs':2},[(0,0,8,'B',False),(-40,-10,8,'MEMORY',True),(-40,10,8,'SUBALL',True)])
add(1440,620,'A','B','ALU','SUB')
mux(1240,760,'MEMORY','ALU','SRCALU','PICK1'); mux(1440,760,'PICK1','OPERAND','SRCIMM','PICK2')
reg('A',1600,700,'PICK2','A','ALOAD')
text('Jump if zero',200,820)
const(0,8,80,920,'ZERO8')
part('a','Comparator',260,880,{'width':8},[(-40,-10,8,'A',True),(-40,10,8,'ZERO8',True),(0,0,1,'AISZERO',False)])
part('g','AND Gate',520,880,{'size':30,'inputs':2},[(0,0,1,'JUMPZ',False),(-30,-10,1,'JZ',True),(-30,10,1,'AISZERO',True)])
part('g','OR Gate',740,880,{'size':30,'inputs':2},[(0,0,1,'TAKE',False),(-30,-10,1,'JMP',True),(-30,10,1,'JUMPZ',True)])
text('Output',880,820)
reg('OUT',1000,840,'A','OUT','OUTLOAD')
split(1240,860,'OUT',8,[('LOW4',4),('HIGH4',4)])
part('i','Hex Digit Display',1440,940,{},[(0,0,4,'HIGH4',True)])
part('i','Hex Digit Display',1600,940,{},[(0,0,4,'LOW4',True)])
if '--pins' in sys.argv:
    for i,(n,w,l) in enumerate([('OUT',8,'out'),('PC',8,'pc'),('HLT',1,'halt')]):
        comp('w','Pin',1800,1000+40*i,{'facing':'west','output':'true','width':w,'label':l}); tun(n,w,1800,1000+40*i,True)
print('<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<project source="4.0.0" version="1.0">\n'+''.join(f'  <lib desc="{d}" name="{n}"/>\n' for n,d in LIB.values())+'  <main name="main"/>\n  <circuit name="main">\n'+'\n'.join(out)+'\n  </circuit>\n</project>')
