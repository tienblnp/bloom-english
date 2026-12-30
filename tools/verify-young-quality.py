"""Acoustic + independent ASR sample checks of revised original YLE recordings."""
import json, subprocess, pathlib, re
import numpy as np
sr=16000
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
files=json.loads(pathlib.Path("audio/young/index.json").read_text())["files"]
assert len(parts)==len(files)==200
targets={"movers-01-2","movers-06-2","movers-01-4","flyers-01-4","flyers-01-5","flyers-20-5"}
windows={}
pause_count=0
for p in parts:
    f=files[p["id"]]
    assert f["scriptSha256"]==p["hash"] and f["qualityRevision"]==3 and 0<f["repeatFrom"]<f["duration"]
    wav=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i","."+f["file"],"-ac","1","-ar",str(sr),"-f","f32le","pipe:1"]),dtype="<f4")
    assert len(wav)>sr*15 and np.isfinite(wav).all()
    assert np.mean(np.abs(wav)>=.99)<.0001 and np.max(np.abs(wav))>.1,p["id"]
    frames=wav[:len(wav)//320*320].reshape(-1,320)
    quiet=np.sqrt(np.mean(frames*frames,axis=1))<.006
    e=np.flatnonzero(np.diff(np.r_[False,quiet,False]))
    expected=[r["pause"] for r in p["rows"] if r["pause"]>=2]
    long=[(int(a)*320,int(b)*320) for a,b in zip(e[::2],e[1::2]) if (b-a)*.02>=min(expected)-.25]
    long=sorted(sorted(long,key=lambda x:x[1]-x[0],reverse=True)[:len(expected)])
    assert len(long)==len(expected)==7,(p["id"],len(long),len(expected))
    for (a,b),secs in zip(long,expected):
        assert (b-a)/sr>=secs-.25,(p["id"],secs,(b-a)/sr)
    pause_count+=len(expected)
    if p["id"] in targets:
        groups=[];block=[]
        for row in p["rows"]:
            block.append(row["text"])
            if row["pause"]>=2:groups.append(block);block=[]
        if block:groups.append(block)
        start=0;chunks=[]
        for a,b in long:
            chunks.append(wav[max(0,start-1600):min(len(wav),a+2400)])
            start=b
        if len(chunks)<len(groups):chunks.append(wav[max(0,start-1600):])
        assert len(chunks)==len(groups)
        windows[p["id"]]=list(zip(groups,chunks))
print("PASS acoustic checks:",len(parts),"MP3s;",pause_count,"planned pauses, no clipping/low-level flags.",flush=True)
from faster_whisper import WhisperModel
model=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
def recognize(wav):
    seg,_=model.transcribe(np.array(wav,dtype=np.float32),language="en",beam_size=5,temperature=0.0,condition_on_previous_text=False,vad_filter=False)
    return " ".join(x.text.strip() for x in seg)
for id,groups in windows.items():
    for i,(expected,wav) in enumerate(groups):
        print("REVIEW "+json.dumps({"id":id,"exchange":i+1,"expected":" ".join(expected),"asr":recognize(wav)},ensure_ascii=False),flush=True)
examiner=json.loads(pathlib.Path("audio/young/examiner/index.json").read_text())["files"]
for text in ["Group 4","Do you enjoy visiting an animal centre? Why?","Do you enjoy visiting an art studio? Why?"]:
    f=examiner[text];assert f["qualityRevision"]==3 and f["language"]=="en-GB"
    wav=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i","."+f["file"],"-ac","1","-ar",str(sr),"-f","f32le","pipe:1"]),dtype="<f4")
    print("REVIEW "+json.dumps({"id":f["file"],"expected":text,"asr":recognize(wav)},ensure_ascii=False),flush=True)
print("Completed independent recognition samples; ASR output is evidence for review, not native-speaker pronunciation certification.",flush=True)
