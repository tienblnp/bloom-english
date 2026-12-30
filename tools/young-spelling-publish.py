"""Publish exactly the 80 spelling parts, after checking every letter in decoded MP3s."""
import hashlib, json, pathlib, re, shutil, subprocess, wave
from datetime import datetime, timezone, timedelta
import numpy as np
RATE=24000
spelling=re.compile(r"(?<![A-Za-z0-9])(?:[A-Z](?:[ ,.-]+[A-Z]){1,})(?![A-Za-z])")
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
expected={p["id"]:[re.sub("[^A-Z]","",m[0]) for row in p["rows"] for m in spelling.finditer(row["text"])] for p in parts}
expected={p:s for p,s in expected.items() if s}
scripts={p["id"]:p for p in parts}
root=pathlib.Path("audio/young")
doc=json.loads((root/"index.json").read_text())
files=doc["files"]
assert len(files)==len(parts)==200
assert len(expected)==80 and sum(map(len,expected.values()))==101
bankdir=pathlib.Path("letter-bank")
report=json.loads((bankdir/"report.json").read_text())
bank={}
for l,meta in report["letters"].items():
    with wave.open(str(bankdir/(l+".wav")),"rb") as f:
        assert f.getframerate()==RATE and f.getnchannels()==1 and f.getsampwidth()==2
        pcm=f.readframes(f.getnframes())
    assert hashlib.sha256(pcm).hexdigest()==meta["sha256"]
    bank[l]=np.frombuffer(pcm,dtype="<i2").astype(np.float32)/32768
assert len(bank)==26
rendered={}
for m in pathlib.Path("rendered-spelling").glob("*/manifest.json"):
    for id,row in json.loads(m.read_text()).items():
        assert id not in rendered and id in expected
        rendered[id]=(m.parent/(id+".mp3"),row)
assert set(rendered)==set(expected),(set(expected)-set(rendered),set(rendered)-set(expected))
# Verify identity of ALL rendered letters in the compressed deliverable, not merely
# planned timings or aggregate MP3 duration. Search a small range for codec offsets.
count=0;low=1;min_gap=100
for id,(file,row) in sorted(rendered.items()):
    assert row["scriptSha256"]==scripts[id]["hash"]==files[id]["scriptSha256"]
    assert row["qualityRevision"]==3 and row["spellingQualityRevision"]==1 and row["language"]=="en-GB"
    assert 0<row["repeatFrom"]<row["duration"]
    wav=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(file),"-ac","1","-ar",str(RATE),"-f","f32le","pipe:1"]),dtype="<f4")
    assert np.isfinite(wav).all() and abs(len(wav)/RATE-row["duration"])<.08 and np.mean(np.abs(wav)>=.99)<.0001
    assert [s["letters"] for s in row["spellingSequences"]]==expected[id]
    for seq in row["spellingSequences"]:
        assert "".join(t["letter"] for t in seq["timings"])==seq["letters"]
        last=None
        for t in seq["timings"]:
            l=t["letter"];start=round(t["start"]*RATE);end=round(t["end"]*RATE);ref=bank[l]
            assert abs((end-start)-len(ref))<=3
            assert 0<=start<end<=len(wav)
            if last is not None:
                gap=(start-last)/RATE
                min_gap=min(min_gap,gap)
                assert gap>=.37 and np.sqrt(np.mean(wav[last+480:start-480]**2))<.008,(id,seq["letters"],gap)
            # MP3 is gapless-decoded here. Allow tiny rounding offsets.
            correlations=[]
            for delta in range(-4,5):
                clip=wav[start+delta:start+delta+len(ref)]
                correlations.append(float(np.dot(clip,ref)/(np.linalg.norm(clip)*np.linalg.norm(ref)+1e-12)))
            score=max(correlations)
            assert score>.96,(id,l,score)
            low=min(low,score);count+=1;last=end
    print("PASS",id,expected[id],flush=True)
assert count==439,count
for id,(file,row) in rendered.items():
    shutil.copyfile(file,root/(id+".mp3"));files[id]=row
doc["spellingRevision"]=1
(root/"index.json").write_text(json.dumps(doc,ensure_ascii=False,indent=2)+"\n")
# Keep the QA evidence together with the scripts, not in the child-facing screens.
pathlib.Path("tools/young-spelling-review.json").write_text(json.dumps({"source":"contextual British phoneme bank","parts":len(rendered),"sequences":101,"letterOccurrences":count,"minimumWaveformCorrelation":round(low,5),"minimumGapSeconds":round(min_gap,4),"bank":report},ensure_ascii=False,indent=2)+"\n")
version=pathlib.Path("version.js");sw=pathlib.Path("sw.js")
now=datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M")
version.write_text(re.sub("note:'[^']*'","note:'Movers & Flyers · đọc rõ từng chữ cái'",re.sub("v:'[^']*'","v:'"+now+"'",version.read_text())))
sw.write_text(re.sub(r"const VERSION='bloom-v(\d+)'",lambda m:"const VERSION='bloom-v"+str(int(m[1])+1)+"'",sw.read_text()))
print("PASS",len(rendered),"parts, 101 sequences,",count,"letter clips, minimum correlation",low,"minimum gap",min_gap,flush=True)
