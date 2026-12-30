"""Swap only letter-name waveforms in the staged MP3s, maintaining all other
dialogue, question pauses and second-pass cue timing."""
import json,pathlib,subprocess,wave,hashlib
import numpy as np
RATE=24000
root=pathlib.Path("audio/young")
out=pathlib.Path("rendered-spelling/refined");out.mkdir(parents=True,exist_ok=True)
doc=json.loads((root/"index.json").read_text());assert doc["spellingRevision"]==1
bank={};report={"voice":"British neural letter-name candidates; same Emma voice preferred","letters":{},"sequences":{}}
dest=pathlib.Path("letter-bank");dest.mkdir(exist_ok=True)
for m in pathlib.Path("improved-bank").glob("*/report.json"):
    for l,row in json.loads(m.read_text()).items():
        file=m.parent/(l+".wav")
        with wave.open(str(file),"rb") as f:
            assert f.getframerate()==RATE and f.getnchannels()==1
            pcm=f.readframes(f.getnframes())
        assert hashlib.sha256(pcm).hexdigest()==row["sha256"] and l not in bank
        bank[l]=np.frombuffer(pcm,dtype="<i2").astype(np.float32)/32768
        (dest/(l+".wav")).write_bytes(file.read_bytes())
        report["letters"][l]=row
assert len(bank)==26
(dest/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
# A bank with too many uncertain letters is not automatically published.
used=set(t["letter"] for r in doc["files"].values() for s in r.get("spellingSequences",[]) for t in s["timings"])
passcount=sum(bool(report["letters"][l]["asrMatch"] or report["letters"][l]["sequenceMatch"]) for l in used)
print("Independent context recognition:",passcount,"/",len(used),"used letters; unconfirmed:",[l for l in sorted(used) if not (report["letters"][l]["asrMatch"] or report["letters"][l]["sequenceMatch"])],flush=True)
# The score is diagnostic, so all files are staged for further review rather
# than automatically sent to main. The final approval is separate.
manifest={}
for id,row in doc["files"].items():
    if not row.get("spellingSequences"):continue
    x=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(root/(id+".mp3")),"-ar",str(RATE),"-ac","1","-f","f32le","pipe:1"]),dtype="<f4")
    clips=[];prev=0;newlen=0;delta_before_repeat=0
    repeat=round(row["repeatFrom"]*RATE)
    for seq in row["spellingSequences"]:
        for t in seq["timings"]:
            start=round(t["start"]*RATE);end=round(t["end"]*RATE)
            assert prev<=start<end<=len(x)
            clips.append(x[prev:start]);newlen+=start-prev
            ref=bank[t["letter"]]
            t["start"]=round(newlen/RATE,4)
            clips.append(ref);newlen+=len(ref)
            t["end"]=round(newlen/RATE,4)
            if end<=repeat:delta_before_repeat+=len(ref)-(end-start)
            elif start<repeat:raise ValueError("Repeat cue intersects letter")
            prev=end
    clips.append(x[prev:]);y=np.concatenate(clips)
    # The base has already been peak-checked; do not change gain within dialogue.
    row["duration"]=round(len(y)/RATE,3);row["repeatFrom"]=round((repeat+delta_before_repeat)/RATE,3)
    file=out/(id+".mp3")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k",str(file)],input=y.astype("<f4").tobytes(),check=True)
    manifest[id]=row
(out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
print("Prepared",len(manifest),"spelling-only MP3s.",flush=True)
