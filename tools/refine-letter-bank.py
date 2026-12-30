"""Compare additional slow, explicit letter-name candidates against a fixed letter
context. Keep the same voice whenever possible. No reference answer is supplied
to the independent recognizer; its results remain diagnostic, not certification."""
import argparse, hashlib, importlib.util, json, os, pathlib, re, string, wave, io
import numpy as np
import torch
from kokoro import KPipeline
from faster_whisper import WhisperModel
spec=importlib.util.spec_from_file_location("letterbank",pathlib.Path(__file__).with_name("young-letter-bank.py"))
base=importlib.util.module_from_spec(spec);spec.loader.exec_module(base)
RATE=base.RATE
p=argparse.ArgumentParser();p.add_argument("--shard",type=int,required=True);p.add_argument("--shards",type=int,default=4);args=p.parse_args()
out=pathlib.Path("improved-bank");out.mkdir(exist_ok=True)
orig=pathlib.Path("letter-bank")
old=json.loads((orig/"report.json").read_text())
def load(letter):
    with wave.open(str(orig/(letter+".wav")),"rb") as w:return np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype(np.float32)/32768
def normalize(a):
    a=np.asarray(a,dtype=np.float32).reshape(-1)
    active=np.flatnonzero(np.abs(a)>.003)
    if not len(active):return None
    a=a[max(0,active[0]-1200):min(len(a),active[-1]+1201)].copy()
    if not .19<len(a)/RATE<1.8 or np.max(np.abs(a))<.03:return None
    a*=min(.83/np.max(np.abs(a)),.13/max(np.sqrt(np.mean(a*a)),1e-5))
    n=min(120,len(a)//4);ramp=np.linspace(0,1,n)
    a[:n]*=ramp;a[-n:]*=ramp[::-1]
    return a
torch.set_num_threads(4)
pipeline=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
asr=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
voice="bf_emma"
def raw(ps,rate):
    r=next(pipeline.generate_from_tokens(ps,voice=voice,speed=rate))
    return np.array(r.audio,dtype=np.float32),np.array(r.pred_dur).ravel()
def synth(text,speed):
    return np.concatenate([np.array(x.audio,dtype=np.float32) for x in pipeline(text,voice=voice,speed=speed)])
# Three non-adjacent, reliably identified letters, in a random order. The
# recognizer's prompt identifies the *style* only, not the target letter.
silence=np.zeros(round(.35*RATE),np.float32)
first=load("M");last=load("X")
carrier=synth("Write the letter",.91)
active=np.flatnonzero(np.abs(carrier)>.004)
carrier=carrier[max(0,active[0]-1200):min(len(carrier),active[-1]+1201)]
assert carrier.ndim==1 and len(carrier)>RATE*.3
def decode(a,mode):
    if mode=="letters":x=np.concatenate([first,silence,a,silence,last,silence])
    else:x=np.concatenate([carrier,np.zeros(round(.12*RATE),np.float32),a,silence])
    n=round(len(x)*16000/RATE)
    x=np.interp(np.arange(n)*RATE/16000,np.arange(len(x)),x).astype(np.float32)
    seg,_=asr.transcribe(x,language="en",beam_size=3,temperature=0.,condition_on_previous_text=False,vad_filter=False,max_new_tokens=20,initial_prompt="An English spelling exercise. Individual letters separated by commas.")
    return " ".join(t.text.strip() for t in seg)
def tokens(text):
    return re.sub(r"[^a-z ]"," ",text.lower()).split()
def match(text,l,mode):
    t=tokens(text)
    if len(t)>13:return False
    pat=base.ALIASES[l]
    if mode=="carrier":return bool(re.search(r"\b(?:"+pat+r")$"," ".join(t)))
    # Some decoders write a compact spelling like MBX.
    compact=re.sub(r"[^A-Za-z]","",text).upper()
    if compact=="M"+l+"X":return True
    return bool(re.search(r"^(?:m|em) (?:"+pat+r") (?:x|ex)$"," ".join(t)))
# Optional independent British neural voice; only use if Kokoro candidates
# have lower recognition evidence. No robotic voice is introduced.
piper=None
try:
    from huggingface_hub import hf_hub_download
    from piper.voice import PiperVoice
    from piper.config import SynthesisConfig
    name="en/en_GB/cori/medium/en_GB-cori-medium.onnx"
    config=hf_hub_download("rhasspy/piper-voices",name+".json")
    mp=hf_hub_download("rhasspy/piper-voices",name)
    piper=PiperVoice.load(mp,config_path=config)
except Exception as exc:print("Alternative neural voice unavailable:",str(exc),flush=True)
def piper_clip(l,speed):
    if not piper:return None
    # All text is original letter names. eSpeak phonemization is used by Piper.
    names=dict(zip(string.ascii_uppercase,["A","bee","see","dee","E","eff","gee","aitch","eye","jay","kay","ell","em","en","oh","pee","cue","R","ess","tee","you","vee","double you","ex","why","zed"]))
    b=io.BytesIO()
    with wave.open(b,"wb") as w:piper.synthesize_wav(names[l]+".",w,syn_config=SynthesisConfig(length_scale=speed))
    b.seek(0)
    with wave.open(b,"rb") as w:
        sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype(np.float32)/32768
    return normalize(np.interp(np.arange(round(len(a)*RATE/sr))*sr/RATE,np.arange(len(a)),a))
report={}
for idx,(l,ps) in enumerate(base.PHONES.items()):
    if idx%args.shards!=args.shard:continue
    candidates=[("context-v1",load(l))]
    # Precise phoneme-only synthesis, slowed to retain consonant attacks and
    # vowel distinction. Whole isolated clip avoids token-boundary artifacts.
    for s in [.68,.78]:
        a,_=raw(ps+".",s); candidates.append(("explicit-"+str(s),normalize(a)))
    # A natural carrier ending at the target, so no following phoneme can leak.
    prefix="ðə lˈɛtə ɪz. "
    a,d=raw(prefix+ps+".",.72)
    st=max(0,int(d[:len(prefix)+1].sum())*600-1800)
    try:candidates.append(("carrier-end",base.cut(a,st,len(a)-1200)))
    except ValueError:pass
    # Direct, unambiguous label for the grapheme in a separate neural voice.
    if piper:
        try:candidates.append(("piper-cori",piper_clip(l,1.35)))
        except Exception as ex:print("Piper candidate unavailable",l,str(ex),flush=True)
    assessed=[]
    for source,a in candidates:
        if a is None:continue
        rec=decode(a,"letters")
        ok=match(rec,l,"letters")
        # Choose on both alphabet context and an unrelated spoken carrier.
        rec2=decode(a,"carrier")
        ok2=match(rec2,l,"carrier")
        # Reject pathological repeated decodes; favour exact context recognition.
        score=4*int(ok)+3*int(ok2)+(.4 if source!="piper-cori" else 0)-.3*abs(len(a)/RATE-(.85 if l=="W" else .52))
        assessed.append((score,source,a,rec,ok,rec2,ok2))
        print("CANDIDATE",l,source,repr(rec),repr(rec2),ok,ok2,flush=True)
        if ok and ok2 and source!="piper-cori":break
    score,source,a,rec,ok,rec2,ok2=max(assessed,key=lambda x:x[0])
    pcm=np.round(np.clip(a,-1,1)*32767).astype("<i2")
    with wave.open(str(out/(l+".wav")),"wb") as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(pcm.tobytes())
    report[l]={"phonemes":ps,"duration":len(a)/RATE,"sha256":hashlib.sha256(pcm.tobytes()).hexdigest(),"asr":rec2,"asrMatch":ok2,"sequenceAsr":rec,"sequenceMatch":ok,"source":source,"candidates":[{"source":x[1],"recognition":x[3],"carrier":x[5],"sequenceMatch":x[4],"carrierMatch":x[6]} for x in assessed]}
    print("SELECTED",l,source,ok,ok2,repr(rec),repr(rec2),flush=True)
(out/"report.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
