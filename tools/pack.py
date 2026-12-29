# Makes voice2/: the voice for Hindi, Spanish, French, Italian and Portuguese (Kokoro v1.0, Apache-2.0).
# Needs: pip install onnx numpy, and kokoro-v1.0.int8.onnx + voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx. Run: python pack.py <their folder> <voice2 folder>
import sys,zlib,json,pathlib,numpy as np,onnx
from concurrent.futures import ProcessPoolExecutor
D,O=map(pathlib.Path,sys.argv[1:3]);NAMES='hf_alpha hf_beta hm_omega hm_psi ef_dora em_alex em_santa ff_siwis if_sara im_nicola pf_dora pm_alex pm_santa'.split()
def gz(b):c=zlib.compressobj(9,8,31);return c.compress(b)+c.flush()
def main():
    O.mkdir(exist_ok=True);m=onnx.load(D/'kokoro-v1.0.int8.onnx');blob=bytearray();big={}
    for t in m.graph.initializer:
        d=t.raw_data
        if len(d)<1024:
            continue
        if t.data_type==1 and len(d)>400000:big[t.name]=(len(d),list(t.dims))
        while len(blob)%64:blob.append(0)
        at=len(blob);blob+=d;t.ClearField('raw_data');t.data_location=onnx.TensorProto.EXTERNAL
        for k,v in (('location','w'),('offset',at),('length',len(d))):
            e=t.external_data.add();e.key=k;e.value=str(v)
    print('still full numbers:',len(big),sum(v[0] for v in big.values()),list(big.items())[:12])
    while len(blob)%65536:blob.append(0)
    v=np.load(D/'voices-v1.0.bin');voices=np.concatenate([v[n].reshape(510,256) for n in NAMES]).astype('<f2').tobytes();whole=bytes(blob)+voices
    n=16;step=-(-len(whole)//n//65536)*65536;ends=[min(len(whole),step*(i+1)) for i in range(n)];g=gz(m.SerializeToString());(O/'graph.z').write_bytes(g)
    with ProcessPoolExecutor(4) as e:z=list(e.map(gz,[whole[a:b] for a,b in zip([0,*ends],ends)]))
    for i,b in enumerate(z):(O/f'small{i:02d}.z').write_bytes(b)
    T=json.load(open(pathlib.Path(__file__).parent/'cfg.json'))['vocab'];(O/'tokens.txt').write_text(''.join(f'{k} {v}\n' for k,v in T.items() if k.strip() or k==' '))
    print(json.dumps(dict(graph=len(g),sizes=[len(b) for b in z],ends=ends,names=NAMES,total=sum(map(len,z)))),[ (i.name,i.type.tensor_type.elem_type) for i in m.graph.input])
if __name__=='__main__':main()
