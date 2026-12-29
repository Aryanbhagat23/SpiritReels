# Makes voice/graph.z from the voice parts: the plan of the model, with every big block of numbers replaced by its place in the download.
# Needs: pip install onnx. Run it again when the voice parts change, and put the new size in GRAPH in voice.worker.js.
import zlib,onnx,pathlib
V=pathlib.Path(__file__).parent.parent/'voice'
whole=b''.join(zlib.decompress((V/f'small{i:02d}.z').read_bytes(),31) for i in range(12));model=whole[:-7*511*256*2]
m=onnx.load_model_from_string(model);pos=0
for t in m.graph.initializer:
    d=t.raw_data
    if len(d)<1024:continue
    pos=model.index(d,pos);t.ClearField('raw_data');t.data_location=onnx.TensorProto.EXTERNAL
    for k,v in (('location','w'),('offset',pos),('length',len(d))):
        e=t.external_data.add();e.key=k;e.value=str(v)
c=zlib.compressobj(9,8,31);z=c.compress(m.SerializeToString())+c.flush();(V/'graph.z').write_bytes(z);print(len(z))
