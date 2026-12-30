"""Create a reusable UK-English letter-name bank; not letter sounds or text aliases.
Kokoro's documented Misaki phoneme alphabet and token-duration alignment are used
to synthesize names in context and extract them at naturally quiet boundaries.
"""
import argparse, hashlib, json, os, pathlib, re, string, wave
import numpy as np
import torch
from kokoro import KPipeline

RATE=24000
# Misaki uses A=/eɪ/, I=/aɪ/, Q=/əʊ/, ʤ=/dʒ/, ʧ=/tʃ/.
PHONES=dict(zip(string.ascii_uppercase,[
    "ˈA","bˈiː","sˈiː","dˈiː","ˈiː","ˈɛf","ʤˈiː","ˈAʧ","ˈI",
    "ʤˈA","kˈA","ˈɛl","ˈɛm","ˈɛn","ˈQ","pˈiː","kjˈuː","ˈɑː",
    "ˈɛs","tˈiː","jˈuː","vˈiː","dˈʌbəl jˌuː","ˈɛks","wˈI","zˈɛd"
]))
ALIASES=dict(zip(string.ascii_uppercase,[
    "a|ay|eh","b|bee|be","c|see|sea","d|dee","e|ee","f|ef|eff",
    "g|gee","h|aitch|hitch","i|eye|aye","j|jay","k|kay","l|el|ell",
    "m|em","n|en","o|oh|owe","p|pee|pea","q|cue|queue","r|ar|are",
    "s|es|ess","t|tee|tea","u|you|ewe","v|vee","w|double u|double you",
    "x|ex","y|why","z|zed"
]))
def samples(result):
    return np.asarray(result.audio,dtype=np.float32).reshape(-1)
def envelope(a):
    w=240
    return np.sqrt(np.mean(np.pad(a,(w//2,w//2))[:(len(a)//w+1)*w].reshape(-1,w)**2,axis=1)) if len(a)%w==0 else np.sqrt(np.mean(a[:len(a)//w*w].reshape(-1,w)**2,axis=1))
def cut(a, start, end):
    # A 25 ms duration frame is only an approximate alignment. Find quiet
    # points on either side instead of deleting onset/fricative/release energy.
    w=240
    e=np.sqrt(np.mean(a[:len(a)//w*w].reshape(-1,w)**2,axis=1))
    def boundary(est,before):
        t=est/w
        # The Kokoro decoder may lead the predicted timing by ~75 ms.
        lo=max(0,int(t)-(23 if before else 15)); hi=min(len(e),int(t)+(8 if before else 20))
        idx=np.arange(lo,hi)
        if not len(idx): raise ValueError("Bad token boundary")
        # Prefer genuinely quiet points, then proximity to the estimated edge.
        metric=e[idx]+.0005*np.abs(idx-t)
        return int(idx[np.argmin(metric)])*w
    lo=boundary(start,True); hi=boundary(end,False)
    if hi<=lo: raise ValueError("Bad clip boundaries")
    y=a[lo:hi].copy()
    active=np.flatnonzero(np.abs(y)>.0035)
    if not len(active): raise ValueError("Silent candidate")
    pad=round(.065*RATE)
    y=y[max(0,active[0]-pad):min(len(y),active[-1]+pad+1)]
    if not .19<=len(y)/RATE<=1.65 or np.max(np.abs(y))<.04: raise ValueError("Invalid letter duration/level")
    rms=float(np.sqrt(np.mean(y*y)))
    y*=min(.83/np.max(np.abs(y)),.115/max(rms,1e-5))
    # A tiny boundary fade removes clicks without affecting consonants.
    n=min(120,len(y)//4); ramp=np.linspace(0,1,n)
    y[:n]*=ramp;y[-n:]*=ramp[::-1]
    return y

def main():
    p=argparse.ArgumentParser();p.add_argument("--out",default="letter-bank");p.add_argument("--no-asr",action="store_true");args=p.parse_args()
    out=pathlib.Path(args.out);out.mkdir(parents=True,exist_ok=True)
    torch.set_num_threads(min(4,os.cpu_count() or 2));torch.manual_seed(123)
    pipeline=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
    voice="bf_emma"
    def phonetic(text,speed):
        vocab=pipeline.model.vocab
        assert set(text)<=set(vocab),set(text)-set(vocab)
        r=next(pipeline.generate_from_tokens(text,voice=voice,speed=speed))
        a=samples(r); dur=np.asarray(r.pred_dur).reshape(-1)
        assert len(dur)==len(text)+2,(text,len(dur))
        assert abs(len(a)-int(dur.sum())*600)<1200,(len(a),dur.sum())
        return a,dur
    def contextual(target,speed,style):
        # Strong punctuation isolates a target, while its neighbours condition
        # the neural voice and prevent short-utterance phoneme hallucinations.
        if style==0: prefix=target+". "; suffix=". "+target+"."
        elif style==1: prefix="ðə lˈɛtə ɪz. "; suffix=". nˈaʊ lˈɪsən."
        else: prefix=target+"; "; suffix="; "+target+"."
        text=prefix+target+suffix
        a,d=phonetic(text,speed)
        start=max(0,int(d[:len(prefix)+1].sum())*600-1800)
        end=max(0,int(d[:len(prefix)+len(target)+1].sum())*600-1800)
        return cut(a,start,end)
    model=None
    if not args.no_asr:
        from faster_whisper import WhisperModel
        model=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
    def read(a):
        if not model:return ""
        # Independent ASR does not receive the expected letter or sequence.
        # Resample via ordinary linear interpolation for the 16 kHz recognizer.
        n=round(len(a)*16000/RATE)
        x=np.interp(np.arange(n)*RATE/16000,np.arange(len(a)),a).astype(np.float32)
        seg,_=model.transcribe(x,language="en",beam_size=3,temperature=0.,condition_on_previous_text=False,vad_filter=False,initial_prompt="The letter is. Letters of the alphabet.")
        return " ".join(t.text.strip() for t in seg)
    prefix=samples(next(pipeline("The letter is.",voice=voice,speed=.92)))
    prefix=prefix[:np.flatnonzero(np.abs(prefix)>.004)[-1]+1]
    gap=np.zeros(round(RATE*.23),np.float32); tail=np.zeros(round(RATE*.24),np.float32)
    def recognized(text,letter):
        clean=re.sub(r"[^a-z ]"," ",text.lower())
        clean=re.sub(r"\s+"," ",clean).strip()
        return bool(re.search(r"\b(?:"+ALIASES[letter]+r")$",clean))
    report={}
    clips={}
    for letter,target in PHONES.items():
        candidates=[]
        for style,speed in [(0,.88),(1,.90),(2,.84)]:
            try:
                a=contextual(target,speed,style)
                # Independently decode it as a letter after a spoken carrier.
                asr=read(np.concatenate([prefix,gap,a,tail]))
                ok=recognized(asr,letter)
                score=int(ok)*10 - abs(len(a)/RATE-(.9 if letter=="W" else .48))
                candidates.append((score,a,style,speed,asr,ok))
            except ValueError as ex:print("Rejected",letter,style,str(ex),flush=True)
        if not candidates:raise ValueError("No acoustic candidate for "+letter)
        _,a,style,speed,asr,ok=max(candidates,key=lambda x:x[0])
        pcm=np.round(np.clip(a,-1,1)*32767).astype("<i2")
        with wave.open(str(out/(letter+".wav")),"wb") as f:
            f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(pcm.tobytes())
        clips[letter]=pcm.astype(np.float32)/32768
        report[letter]={"phonemes":target,"duration":len(a)/RATE,"sha256":hashlib.sha256(pcm.tobytes()).hexdigest(),"asr":asr,"asrMatch":ok,"style":style,"speed":speed,"candidateReads":[c[4] for c in candidates]}
        print("LETTER "+letter+" "+json.dumps(report[letter],ensure_ascii=False),flush=True)
    # Decode full selected sequences without telling the recognizer their contents.
    probes={}
    for word in ["DAISY","IVY","BOOKS","WEST","GATE","OPEN","MAY","THROW","ABCDEFGHIJKLM","NOPQRSTUVWXYZ"]:
        a=np.concatenate([clips[l] if i==0 else np.concatenate([np.zeros(round(.39*RATE),np.float32),clips[l]]) for i,l in enumerate(word)])
        probes[word]=read(np.concatenate([a,tail]))
        print("SEQUENCE",word,repr(probes[word]),flush=True)
    (out/"report.json").write_text(json.dumps({"voice":voice,"letters":report,"sequences":probes},ensure_ascii=False,indent=2)+"\n")
    print("Contextual letter checks matched:",sum(x["asrMatch"] for x in report.values()),"/",len(report),flush=True)
if __name__=="__main__":main()
