"""Audit 41 original YLE Part 2 name pronunciations, modifying only verified
improvements. Retain question text, letter sequences and all planned pauses.
The recognizer receives the actual question audio, not the expected name."""
import argparse,copy,importlib.util,json,os,pathlib,re,subprocess
import numpy as np
import torch
from kokoro import KPipeline
from faster_whisper import WhisperModel
spec=importlib.util.spec_from_file_location("bank",pathlib.Path(__file__).with_name("young-letter-bank.py"))
bank=importlib.util.module_from_spec(spec);spec.loader.exec_module(bank)
RATE=24000
SPL=re.compile(r"(?<![A-Za-z0-9])(?:[A-Z](?:[ ,.-]+[A-Z]){1,})(?![A-Za-z])")
NAMES={
 "Daisy":"dˈAzi","Ava":"ˈAvə","Liam":"lˈiːəm","Maya":"mˈIə","Ethan":"ˈiːθən",
 "Ivy":"ˈIvi","Theo":"θˈiːQ","Isla":"ˈIlə","Lucas":"lˈuːkəs","Chloe":"klˈQi",
 "Finn":"fˈɪn","Alice":"ˈalɪs","Hugo":"hjˈuːɡQ","Nina":"nˈiːnə","Max":"mˈaks",
 "Evie":"ˈiːvi","Adam":"ˈadəm","Freya":"fɹˈAə","Oscar":"ˈɒskə","Amelia":"əmˈiːliə",
 "Miller":"mˈɪlə","Hilltop":"hˈɪltɒp","Wilson":"wˈɪlsən","Taylor":"tˈAlə","Brown":"bɹˈWn",
 "Green":"ɡɹˈiːn","Hill":"hˈɪl","Clark":"klˈɑːk","Lewis":"lˈuːɪs","Baker":"bˈAkə","Scott":"skˈɒt"}
p=argparse.ArgumentParser();p.add_argument("--shard",type=int,required=True);p.add_argument("--shards",type=int,default=8);p.add_argument("--out",default="names");args=p.parse_args()
root=pathlib.Path("audio/young");out=pathlib.Path(args.out);out.mkdir(exist_ok=True)
doc=json.loads((root/"index.json").read_text());assert doc["spellingRevision"]==3 and doc["namePronunciationRevision"]==1
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
targets=[p for p in parts if p["id"] in {"movers-02-2","movers-04-2","movers-06-2","movers-09-2","movers-16-2","movers-19-2"}]
assert len(targets)==6
torch.set_num_threads(4)
pipe=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
asr=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
def decode(file):
 return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(file),"-ac","1","-ar",str(RATE),"-f","f32le","pipe:1"]),dtype="<f4")
def read(a):
 x=np.interp(np.arange(round(len(a)*16000/RATE))*RATE/16000,np.arange(len(a)),a).astype(np.float32)
 s,_=asr.transcribe(x,language="en",beam_size=5,temperature=0.,condition_on_previous_text=False,vad_filter=False,max_new_tokens=65)
 return " ".join(t.text.strip() for t in s)
def has_name(text,name):
 return bool(re.search(r"(?<![A-Za-z])"+re.escape(name)+r"(?![A-Za-z])",text,re.I))
def has_spelling(text,letters):
 clean=re.sub(r"[^a-z]"," ",text.lower());clean=re.sub(r"\s+"," ",clean).strip()
 pat=r"\b"+" ".join(r"(?:"+bank.ALIASES[l]+r")" for l in letters)+r"\b"
 return bool(re.search(pat,clean))
def normalize(a):
 a=np.asarray(a,dtype=np.float32).ravel()
 active=np.flatnonzero(np.abs(a)>.003)
 if not len(active):return None
 a=a[max(0,active[0]-1200):min(len(a),active[-1]+1201)].copy()
 if not .22<len(a)/RATE<2.0 or np.max(np.abs(a))<.04:return None
 a*=min(.82/np.max(np.abs(a)),.12/max(np.sqrt(np.mean(a*a)),1e-5))
 n=min(120,len(a)//4);ramp=np.linspace(0,1,n);a[:n]*=ramp;a[-n:]*=ramp[::-1]
 return a
def original(name,speed):
 a=np.concatenate([np.asarray(x.audio,dtype=np.float32).ravel() for x in pipe(name+".",voice="bf_emma",speed=speed)])
 return a*min(1.5,.82/np.max(np.abs(a)))
def anchors(x,seq,ref):
 # The old renderer inserted exactly .32 seconds of silence between the
 # spoken name and first letter. Correlation identifies its original waveform,
 # so a wrong or uncertain cut can never overwrite the preceding question.
 estimate=round(seq["timings"][0]["start"]*RATE)-round(.32*RATE)-len(ref)
 lo=max(0,estimate-2400);hi=min(len(x),estimate+len(ref)+2400)
 window=x[lo:hi]
 if len(window)<len(ref):return None
 size=1<<(len(window)+len(ref)-2).bit_length()
 corr=np.fft.irfft(np.fft.rfft(window,size)*np.fft.rfft(ref[::-1],size),size)[len(ref)-1:len(window)]
 sums=np.r_[0.,np.cumsum(window.astype(np.float64)**2)]
 norm=np.sqrt((sums[len(ref):]-sums[:-len(ref)])*float(np.dot(ref,ref))+1e-12)
 corr=corr/norm;i=int(np.argmax(corr));v=float(corr[i])
 return (lo+i,lo+i+len(ref),v)
def question_window(x,seq):
 frame=480
 a=x[:len(x)//frame*frame].reshape(-1,frame)
 quiet=np.sqrt(np.mean(a*a,axis=1))<.006
 ends=np.flatnonzero(np.diff(np.r_[False,quiet,False]))
 gaps=[(int(a)*frame,int(b)*frame) for a,b in zip(ends[::2],ends[1::2]) if (b-a)*.02>=1.75]
 start=round(seq["timings"][0]["start"]*RATE)
 end=round(seq["timings"][-1]["end"]*RATE)
 lo=max([0]+[max(0,b-2400) for a,b in gaps if b<=start])
 hi=min([len(x)]+[min(len(x),a+3600) for a,b in gaps if a>=end])
 return lo,hi
def phonetic(ps,speed):
 r=next(pipe.generate_from_tokens(ps,voice="bf_emma",speed=speed))
 return np.asarray(r.audio,dtype=np.float32).ravel(),np.asarray(r.pred_dur).ravel()
def candidates(name):
 phonemes=NAMES[name]
 for speed in [.82,.94]:
  a,_=phonetic(phonemes+".",speed);yield "explicit-"+str(speed),normalize(a)
 for carrier,speed in [("mI nˈAm ɪz. ",.85),("ðə nˈAm ɪz. ",.75),("ɪts. ",.82)]:
  a,d=phonetic(carrier+phonemes+".",speed);start=max(0,int(d[:len(carrier)+1].sum())*600-1800)
  try:yield "context-"+str(speed),normalize(bank.cut(a,start,len(a)-1200))
  except ValueError:pass
def verify_letters(old,new,old_row,new_row):
 low=1.
 for s,t in zip(old_row["spellingSequences"],new_row["spellingSequences"]):
  assert s["letters"]==t["letters"]
  for a,b in zip(s["timings"],t["timings"]):
   assert a["letter"]==b["letter"]
   start=round(a["start"]*RATE);end=round(a["end"]*RATE);i=round(b["start"]*RATE)
   ref=old[start:end]
   c=max(float(np.dot(new[i+j:i+j+len(ref)],ref)/(np.linalg.norm(new[i+j:i+j+len(ref)])*np.linalg.norm(ref)+1e-12)) for j in range(-4,5))
   low=min(low,c)
   assert c>.95,(a,b,c)
 return low
# Extra pauses are inserted only in the known existing silent gaps. Keep each
# verified letter waveform untouched and adjust every recorded position exactly.
def gap_edits(seq,name_gap,letter_gap):
 edits=[]
 if name_gap:
  at=round(seq["timings"][0]["start"]*RATE)-round(.16*RATE)
  edits.append((at,at,np.zeros(round(name_gap*RATE),np.float32)))
 for a,b in zip(seq["timings"],seq["timings"][1:]):
  if letter_gap:
   at=round((a["end"]+b["start"])*RATE/2)
   edits.append((at,at,np.zeros(round(letter_gap*RATE),np.float32)))
 return edits
def splice(x,edits):
 out=[];prev=0
 for start,end,a in sorted(edits,key=lambda t:t[0]):
  assert prev<=start<=end<=len(x)
  out.extend([x[prev:start],a]);prev=end
 out.append(x[prev:]);return np.concatenate(out)
def shift(t,edits):
 s=t*RATE
 return round((s+sum(len(a)-(end-start) for start,end,a in edits if end<=s+2))/RATE,4)
manifest={};report=[]
for idx,part in enumerate(targets):
 if idx%args.shards!=args.shard:continue
 id=part["id"];x=decode(root/(id+".mp3"));row=doc["files"][id]
 q=next(q for q in part["rows"] if SPL.search(q["text"]))
 m=SPL.search(q["text"]);name=q["text"][:m.start()].strip(" .,:");letters=re.sub("[^A-Z]","",m[0]);seq=row["spellingSequences"][0];assert seq["letters"]==letters
 lo,hi=question_window(x,seq)
 baseline=read(x[lo:hi]);bm=has_name(baseline,name);bs=has_spelling(baseline,letters)
 result={"id":id,"name":name,"letters":letters,"before":baseline,"nameMatchedBefore":bm,"spellingMatchedBefore":bs,"changed":False}
 if not (bm and bs):
  plans=[]
  for g,h in [(.2,0),(.4,0),(.32,.10),(.5,.18),(0,.2)]:
   plans.append(("gaps-"+str(g)+"-"+str(h),gap_edits(seq,g,h)))
  if not bm:
   alignment=anchors(x,seq,original(name,.88))
   if alignment and alignment[2]>.85:
    st,en,c=alignment
    if lo<st<en<hi and abs(round(seq["timings"][0]["start"]*RATE)-en-round(.32*RATE))<RATE*.055:
     for label,a in candidates(name):
      if a is None:continue
      for g,h in [(.26,0),(.46,0),(.32,.12)]:
       plans.append((label+"-gaps-"+str(g)+"-"+str(h),[(st,en,a)]+gap_edits(seq,g,h)))
  for label,edits in plans:
   y=splice(x,edits);delta=len(y)-len(x)
   s=read(y[lo:hi+delta])
   ok=has_name(s,name) and has_spelling(s,letters)
   print("TRY",id,label,repr(s),ok,flush=True)
   if not ok:continue
   f=out/(id+".mp3")
   subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","64k",str(f)],input=y.astype("<f4").tobytes(),check=True)
   z=decode(f);final=read(z[lo:hi+delta])
   if not (has_name(final,name) and has_spelling(final,letters)):
    f.unlink();continue
   r=copy.deepcopy(row)
   for sequence in r["spellingSequences"]:
    for t in sequence["timings"]:
     t["start"]=shift(t["start"],edits);t["end"]=shift(t["end"],edits)
   r["duration"]=round(len(y)/RATE,3);r["repeatFrom"]=round(shift(r["repeatFrom"],edits),3)
   assert abs(len(z)/RATE-r["duration"])<.08 and np.mean(np.abs(z)>=.99)<.0001
   try:low=verify_letters(x,z,row,r)
   except AssertionError:
    f.unlink();continue
   r["namePronunciationRevision"]=2;manifest[id]=r
   result.update({"changed":True,"after":final,"nameMatchedAfter":True,"spellingMatchedAfter":True,"candidate":label,"letterCorrelation":round(low,5)})
   break
 report.append(result);print("GAP_REVIEW "+json.dumps(result,ensure_ascii=False),flush=True)
(out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
(out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
