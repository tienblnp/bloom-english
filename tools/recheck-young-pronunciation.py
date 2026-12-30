"""Targeted independent second-pass recognition: isolate each question exchange.
Does not modify the existing audio or pretend that ASR is a native-speaker judgement.
"""
import argparse,json,pathlib,subprocess,re
import numpy as np
from faster_whisper import WhisperModel

p=argparse.ArgumentParser()
p.add_argument("--group",choices=["listening","examiner"],required=True)
p.add_argument("--ids",nargs="+",required=True)
args=p.parse_args()
sr=16000
model=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4,num_workers=1)
if args.group=="listening":
    expected=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
    inventory=json.loads(pathlib.Path("audio/young/index.json").read_text())["files"]
else:
    expected=[x for x in json.loads(subprocess.check_output(["node","tools/extra-audio-export.mjs"])) if x["kind"]=="examiner"]
    inventory=json.loads(pathlib.Path("audio/young/examiner/index.json").read_text())["files"]
selected={p["id"]:p for p in expected if p["id"] in args.ids}
assert set(selected)==set(args.ids),"Missing recheck ID"
def recognize(wav):
    seg,_=model.transcribe(wav,language="en",beam_size=5,temperature=0.0,condition_on_previous_text=False,vad_filter=False)
    return " ".join(x.text.strip() for x in seg)
for id,item in selected.items():
    f=inventory[id if args.group=="listening" else item["text"]]
    wav=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i","."+f["file"],"-ac","1","-ar",str(sr),"-f","f32le","pipe:1"]),dtype="<f4")
    groups=[]; block=[]
    for r in item["rows"]:
        block.append(r["text"])
        if r["pause"]>=2:
            groups.append(block);block=[]
    if block:groups.append(block)
    expected_gaps=[r["pause"] for r in item["rows"] if r["pause"]>=2]
    if expected_gaps:
        frames=wav[:len(wav)//320*320].reshape(-1,320)
        quiet=np.sqrt(np.mean(frames*frames,axis=1))<.006
        e=np.flatnonzero(np.diff(np.r_[False,quiet,False]))
        gaps=[(int(a)*320,int(b)*320) for a,b in zip(e[::2],e[1::2]) if (b-a)*.02>=min(expected_gaps)-.25]
        if len(gaps)>len(expected_gaps):
            gaps=sorted(sorted(gaps,key=lambda g:g[1]-g[0],reverse=True)[:len(expected_gaps)])
        assert len(gaps)==len(expected_gaps),(id,len(gaps),len(expected_gaps))
        windows=[];start=0
        for a,b in gaps:
            windows.append((max(0,start-int(sr*.1)),min(len(wav),a+int(sr*.15))))
            start=b
        if len(windows)<len(groups):windows.append((max(0,start-int(sr*.1)),len(wav)))
    else:windows=[(0,len(wav))]
    assert len(groups)==len(windows),(id,len(groups),len(windows))
    for i,(rows,(a,b)) in enumerate(zip(groups,windows)):
        recognized=recognize(np.array(wav[a:b],dtype=np.float32))
        print("RECHECK "+json.dumps({"id":id,"exchange":i+1,"seconds":round((b-a)/sr,2),"expected":" ".join(rows),"asr":recognized},ensure_ascii=False),flush=True)
print("RECHECK_COMPLETE "+json.dumps({"group":args.group,"clips":len(selected)}),flush=True)
