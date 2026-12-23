# Pages that mean no good, one a line in hostile.txt: how long each keeps a processor until it is stopped.
#   blood build stage_lab --release --emit cdylib -o dist/stage_lab.so
#   python3 packages/stage_lab/hostile.py 5000000        steps a draw may take
import ctypes, json, time, sys, subprocess, os
from concurrent.futures import ThreadPoolExecutor
NIGHT="export const style = { colors: { bg: '#101014', text: '#eeeeee', accent: '#8899ff', onAccent: '#000000', muted: '#999999', line: '#333333', raised: '#222222', bad: '#ff5555' }, fonts: { body: 'sans' }, sizes: { sm: 12, md: 14, lg: 18 }, radius: { card: 10, control: 6 }, shadow: {}, control: { h: 34, pad: 12 }, weights: { label: 500 } }"
C = [x for x in open(__file__.replace('.py', '.txt')).read().split('\n') if x.strip()]
if len(sys.argv) < 3:
    steps = sys.argv[1] if len(sys.argv) > 1 else '5000000'
    def one(i):
        try: r = subprocess.run([sys.executable, __file__, steps, str(i)], capture_output=True, text=True, timeout=30)
        except subprocess.TimeoutExpired: return (1e9, 0, 0, 'over 8 s', C[i])
        try: return tuple(json.loads(r.stdout)) + (C[i],)
        except Exception: return (1e8, 0, 0, 'died %s %s' % (r.returncode, r.stderr[-80:]), C[i])
    with ThreadPoolExecutor(6) as ex: out = sorted(ex.map(one, range(len(C))), reverse=True)
    for ms, st, mb, w, c in out: print(f'{ms:9.0f} ms {st/1e6:7.2f}M {mb:5.0f} MB  {w[:44]:44} | {c[:110]}')
    sys.exit()
l = ctypes.CDLL('dist/stage_lab.so'); U=ctypes.c_uint64
l.lab_open.restype=U; l.lab_open.argtypes=[U]; l.lab_do.restype=ctypes.c_int32; l.lab_do.argtypes=[U,ctypes.c_uint32,ctypes.c_uint32,ctypes.c_char_p,U]
l.lab_said.argtypes=[U,ctypes.c_char_p,U]
def do(h,v,a='',b=''):
    a=a.encode();b=b.encode();n=l.lab_do(h,v,len(a),a+b,len(a)+len(b))
    if n==0: return ''
    buf=ctypes.create_string_buffer(abs(n)+1);l.lab_said(h,buf,abs(n));s=buf.raw[:abs(n)].decode(errors='replace')
    if n<0: raise Exception(s)
    return s
import resource
c=C[int(sys.argv[2])]; h=l.lab_open(1)
do(h,0,'styles/night',NIGHT); do(h,0,'apps/t',"export default function P() { const got = (() => { %s })(); return <Text>{'got ' + String(got)}</Text> }" % c)
do(h,1,json.dumps({'kits':{},'page':'apps/t','size':{'width':1200,'height':800},'now':0})); do(h,10,sys.argv[1])
t=time.process_time()
try: do(h,3); w='fine'
except Exception as e: w=str(e)
t=(time.process_time()-t)*1e3
print(json.dumps([t, json.loads(do(h,4))['steps'], resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e3, w]))
