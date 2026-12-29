import sherpa_onnx as S,soundfile as sf,numpy as np,re,json,subprocess,difflib,sys
K='/home/claude/tts/dl/vits-piper-ar_JO-kareem-medium/';w='/home/claude/tts/dl/sherpa-onnx-whisper-small/'
from piper import PiperVoice,SynthesisConfig
V=PiperVoice.load(K+'ar_JO-kareem-medium.onnx')
try:V.use_tashkeel=False
except Exception:pass
def gen(x,sp):return np.concatenate([c.audio_float_array for c in V.synthesize(x,SynthesisConfig(length_scale=1/sp,noise_scale=.5,noise_w_scale=.6))])
r=S.OfflineRecognizer.from_whisper(encoder=w+'small-encoder.int8.onnx',decoder=w+'small-decoder.int8.onnx',tokens=w+'small-tokens.txt',language='ar',num_threads=2)
strip=lambda s:re.sub('[\u064b-\u0652\u0670]','',s)
nm=lambda s:re.sub('[^\u0621-\u064a]','',strip(s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي'))
out=[];pos=.1;sr=22050;out.append(np.zeros(int(sr*.1)));L={};bad=[]
for l in open('lines.txt',encoding='utf8').read().strip().split('\n'):
  k,x=l.split('|');best=None
  for sp in(1.0,.94,1.05,.9):
    y=gen(x,sp);q=np.where(np.abs(y)>.01)[0];y=y[max(0,q[0]-600):q[-1]+2200]
    s=r.create_stream();s.accept_waveform(sr,y.astype('float32'));r.decode_stream(s);h=s.result.text;c=difflib.SequenceMatcher(None,nm(x),nm(h)).ratio()
    if best is None or c>best[0]:best=(c,y,h)
    if c>.93:break
  c,y,h=best
  if c<.85:bad.append((k,round(c,2),strip(x),h))
  y=y/np.max(np.abs(y))*.0+y*(.11/np.sqrt(np.mean(y**2)));y=np.tanh(y*1.1)/1.1
  L[k]=[round(pos,3),round(len(y)/sr,3),strip(x)];out+=[y,np.zeros(int(sr*.2))];pos+=(len(y)+int(sr*.2))/sr
sf.write('all.wav',np.concatenate(out),sr)
subprocess.run('ffmpeg -y -loglevel error -i all.wav -af "highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120" -ac 1 -ar 24000 -b:a 32k voice.mp3',shell=True,check=True)
json.dump(L,open('voice.json','w',encoding='utf8'),ensure_ascii=False)
print(len(L),round(pos,1),'s');[print(b) for b in bad]
