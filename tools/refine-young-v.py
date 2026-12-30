"""Tune the only letter still ambiguous in the full dialogue recognition.
Evaluate actual question recordings, not a prompt containing the answer."""
import importlib.util, pathlib, json, re, subprocess, wave, io, hashlib, os
import numpy as np
import torch
from kokoro import KPipeline
from faster_whisper import WhisperModel
from datetime import datetime,timezone,timedelta
spec=importlib.util.spec_from_file_location("bank",pathlib.Path(__file__).with_name("young-letter-bank.py"))
bank=importlib.util.module_from_spec(spec);spec.loader.exec_module(bank)
RATE=24000
ids={"movers-02-2":"AVA","movers-06-2":"IVY","movers-16-2":"EVIE"}
root=pathlib.Path("audio/young")
doc=json.loads((root/"index.json").read_text())
assert doc["spellingRevision"]==2
wavs={}; media={}
for id,expected in ids.items():
    r=doc["files"][id]
    audio=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(root/(id+".mp3")),"-ac","1","-ar",str(RATE),"-f","f32le","pipe:1"]),dtype="<f4")
    seq=next(s for s in r["spellingSequences"] if "V" in s["letters"])
    assert seq["letters"]==expected
    t=next(t for t in seq["timings"] if t["letter"]=="V")
    start,end=round(t["start"]*RATE),round(t["end"]*RATE)
    # Recover the question window using planned long silent intervals.
    frames=audio[:len(audio)//480*480].reshape(-1,480)
    quiet=np.sqrt(np.mean(frames*frames,axis=1))<.006
    e=np.flatnonzero(np.diff(np.r_[False,quiet,False]))
    gaps=[(int(a)*480,int(b)*480) for a,b in zip(e[::2],e[1::2]) if (b-a)*.02>=1.75]
    lo=max([0]+[max(0,b-2400) for a,b in gaps if b<=start])
    hi=min([len(audio)]+[min(len(audio),a+3600) for a,b in gaps if a>=end])
    media[id]=(audio,seq,t,start,end,lo,hi)
torch.set_num_threads(4)
pipe=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
model=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
def normalize(a):
    a=np.asarray(a,dtype=np.float32).ravel()
    q=np.flatnonzero(np.abs(a)>.003)
    if not len(q):return None
    a=a[max(0,q[0]-1200):min(len(a),q[-1]+1201)].copy()
    if not .19<len(a)/RATE<1.5:return None
    a*=min(.81/np.max(np.abs(a)),.14/max(np.sqrt(np.mean(a*a)),1e-5))
    ramp=np.linspace(0,1,120);a[:120]*=ramp;a[-120:]*=ramp[::-1]
    return a
def rec(x):
    y=np.interp(np.arange(round(len(x)*16000/RATE))*RATE/16000,np.arange(len(x)),x).astype(np.float32)
    s,_=model.transcribe(y,language="en",beam_size=5,temperature=0.,condition_on_previous_text=False,vad_filter=False,max_new_tokens=60)
    return " ".join(t.text.strip() for t in s)
def match(s,expected):
    # Accept normal homophonic transcriptions, not a weak /w/ ("we").
    pat="(?:a|ay)" if expected=="AVA" else "(?:i|eye)" if expected=="IVY" else "(?:e|ee)"
    names={"A":"a|ay","V":"v|vee","I":"i|eye|aye","Y":"y|why","E":"e|ee"}
    parts=[r"(?:"+names[l]+r")" for l in expected]
    s=re.sub(r"[^a-z]"," ",s.lower());s=re.sub(r"\s+"," ",s).strip()
    return bool(re.search(r"\b"+" ".join(parts)+r"\b",s))
def score(c):
    results={}
    for id,expected in ids.items():
        x,seq,t,a,b,lo,hi=media[id]
        y=np.concatenate([x[lo:a],c if c is not None else x[a:b],x[b:hi]])
        s=rec(y);results[id]={"asr":s,"exact":match(s,expected)}
    return results
baseline=score(None);print("BASELINE",json.dumps(baseline,ensure_ascii=False),flush=True)
candidates=[]
for voice in ["bf_emma","bf_isabella"]:
    for speed in [.60,.75]:
        r=next(pipe.generate_from_tokens("vˈiː.",voice=voice,speed=speed))
        candidates.append((voice+"-"+str(speed),normalize(r.audio)))
    ps="ðə lˈɛtə ɪz. ";r=next(pipe.generate_from_tokens(ps+"vˈiː.",voice=voice,speed=.68))
    d=np.asarray(r.pred_dur).ravel()
    a=np.asarray(r.audio,dtype=np.float32);st=max(0,int(d[:len(ps)+1].sum())*600-1800)
    try:candidates.append((voice+"-carrier",bank.cut(a,st,len(a)-1200)))
    except ValueError:pass
try:
    from huggingface_hub import hf_hub_download
    from piper.voice import PiperVoice
    from piper.config import SynthesisConfig
    for variant in ["medium","high"]:
        modelname=f"en/en_GB/cori/{variant}/en_GB-cori-{variant}.onnx"
        config=hf_hub_download("rhasspy/piper-voices",modelname+".json")
        pv=PiperVoice.load(hf_hub_download("rhasspy/piper-voices",modelname),config_path=config)
        for text,speed in [("vee.",1.6),("V.",1.25),("vee.",1.15)]:
            f=io.BytesIO()
            with wave.open(f,"wb") as w:pv.synthesize_wav(text,w,syn_config=SynthesisConfig(length_scale=speed))
            f.seek(0)
            with wave.open(f,"rb") as w:
                sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype(np.float32)/32768
            a=normalize(np.interp(np.arange(round(len(x)*RATE/sr))*sr/RATE,np.arange(len(x)),x))
            candidates.append((f"cori-{variant}-{text}-{speed}",a))
except Exception as ex:print("Additional voice unavailable",str(ex),flush=True)
# Prefer unchanged voice when the exact full exchange score is tied.
best=None;bestnumber=sum(int(x["exact"]) for x in baseline.values())
for label,a in candidates:
    if a is None:continue
    results=score(a);n=sum(int(x["exact"]) for x in results.values())
    print("CANDIDATE",label,n,json.dumps(results,ensure_ascii=False),flush=True)
    if results["movers-06-2"]["exact"] and n>=bestnumber and (best is None or n>best[0]):
        best=(n,label,a,results)
        if n==3:break
if best is None:print("No further improvement in full exchanges; keep validated release untouched.",flush=True);raise SystemExit(0)
n,label,a,results=best
# Do not regress a previously correct example.
if any(baseline[id]["exact"] and not results[id]["exact"] for id in ids):raise SystemExit("Candidate caused a regression")
for id,(x,seq,t,start,end,lo,hi) in media.items():
    row=doc["files"][id]
    y=np.concatenate([x[:start],a,x[end:]])
    delta=len(a)-(end-start)
    t["end"]=round((start+len(a))/RATE,4)
    after=False
    for s in row["spellingSequences"]:
        for ti in s["timings"]:
            if ti is t:after=True;continue
            if after:ti["start"]=round(ti["start"]+delta/RATE,4);ti["end"]=round(ti["end"]+delta/RATE,4)
    if row["repeatFrom"]>start/RATE:row["repeatFrom"]=round(row["repeatFrom"]+delta/RATE,3)
    row["duration"]=round(len(y)/RATE,3)
    output=root/(id+".mp3")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","64k",str(output)],input=y.astype("<f4").tobytes(),check=True)
    z=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(output),"-ac","1","-ar",str(RATE),"-f","f32le","pipe:1"]),dtype="<f4")
    assert abs(len(z)/RATE-row["duration"])<.08
    corr=max(float(np.dot(z[start+i:start+i+len(a)],a)/(np.linalg.norm(z[start+i:start+i+len(a)])*np.linalg.norm(a)+1e-12)) for i in range(-4,5))
    assert corr>.96 and np.mean(np.abs(z)>=.99)<.0001,(id,corr)
    # Verify the actual encoded question retains the selected result.
    final=rec(z[lo:hi+delta])
    print("ENCODED",id,repr(final),flush=True)
    assert match(final,ids[id]) or not results[id]["exact"]
doc["spellingRevision"]=3
(root/"index.json").write_text(json.dumps(doc,ensure_ascii=False,indent=2)+"\n")
review=pathlib.Path("tools/young-spelling-review.json");r=json.loads(review.read_text())
r["letterVFullExchange"]={"source":label,"baseline":baseline,"selected":results}
review.write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n")
ver=pathlib.Path("version.js");sw=pathlib.Path("sw.js")
now=datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M")
ver.write_text(re.sub("v:'[^']*'","v:'"+now+"'",ver.read_text()))
sw.write_text(re.sub(r"const VERSION='bloom-v(\d+)'",lambda m:"const VERSION='bloom-v"+str(int(m[1])+1)+"'",sw.read_text()))
print("PASS selective V refinement",label,n,"/3 full exchanges",flush=True)
