"""Derive question boundaries from existing validated audio, without changing MP3s."""
import json, subprocess, pathlib, hashlib, wave, string
import numpy as np
root=pathlib.Path(".")
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
manifest=json.loads((root/"audio/young/index.json").read_text())["files"]
out={}; letters={}; clips={}
for p in parts:
    f=manifest[p["id"]]; assert f["scriptSha256"]==p["hash"]
    raw=subprocess.check_output(["ffmpeg","-v","error","-xerror","-i","."+f["file"],"-ac","1","-ar","16000","-f","f32le","pipe:1"])
    wav=np.frombuffer(raw,dtype="<f4"); sr=16000
    frames=wav[:len(wav)//320*320].reshape(-1,320)
    quiet=np.sqrt(np.mean(frames*frames,axis=1))<.006
    edges=np.flatnonzero(np.diff(np.r_[False,quiet,False]))
    expected=[r["pause"] for r in p["rows"] if r["pause"]>=2]
    gaps=[(int(a)*320,int(b)*320) for a,b in zip(edges[::2],edges[1::2]) if (b-a)*.02>=min(expected)-.25]
    gaps=sorted(sorted(gaps,key=lambda x:x[1]-x[0],reverse=True)[:len(expected)])
    assert len(gaps)==len(expected)==7,p["id"]
    for (a,b),secs in zip(gaps,expected): assert (b-a)/sr>=secs-.25,p["id"]
    groups=[]; block=[]
    for r in p["rows"]:
        block.append(r["text"])
        if r["pause"]>=2: groups.append(block);block=[]
    if block: groups.append(block)
    assert len(groups)==8,p["id"]
    cues={}
    for n in range(5):
        i=n+2
        start=max(0,gaps[i-1][1]/sr-.10); end=gaps[i][0]/sr+.16
        assert 0<=start<end<f["duration"] and end-start>=1,p["id"]
        cues[str(n)]=[round(start,3),round(end,3)," ".join(groups[i])]
    for seq in f.get("spellingSequences",[]):
        for t in seq["timings"]:
            l=t["letter"]
            if l not in clips:
                a=round(t["start"]*sr); b=round(t["end"]*sr)
                audio=wav[max(0,a-round(.10*sr)):min(len(wav),b+round(.15*sr))].copy()
                clips[l]=(audio,sr,p["id"])
    out[p["id"]]={"hash":p["hash"],"duration":f["duration"],"questions":cues}
assert len(out)==200 and sum(len(v["questions"]) for v in out.values())==1000
# Supplement the letters not present in actual exams with the previously audited UK bank.
report=json.loads((root/"tools/young-spelling-review.json").read_text())["bank"]["letters"]
for l in string.ascii_uppercase:
    if l not in clips:
        candidates=list((root/"verified-bank").glob("*/"+l+".wav"))
        assert len(candidates)==1,(l,candidates)
        with wave.open(str(candidates[0]),"rb") as f:
            rate=f.getframerate(); pcm=f.readframes(f.getnframes())
            assert f.getnchannels()==1 and f.getsampwidth()==2 and hashlib.sha256(pcm).hexdigest()==report[l]["sha256"] and report[l]["sequenceMatch"],l
        x=np.frombuffer(pcm,dtype="<i2").astype(np.float32)/32768
        clips[l]=(np.pad(x,(round(.1*rate),round(.15*rate))),rate,"verified UK letter bank")
    x,rate,source=clips[l]
    assert .25<len(x)/rate<2 and np.max(np.abs(x))>.04,l
    dst=root/"audio/young/letters"/(l.lower()+".mp3");dst.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-codec:a","libmp3lame","-b:a","64k",str(dst)],input=x.astype("<f4").tobytes(),check=True)
    decoded=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(dst),"-ac","1","-ar",str(rate),"-f","f32le","pipe:1"]),dtype="<f4")
    assert abs(len(decoded)-len(x))<=round(.02*rate), (l,len(decoded),len(x))
    scores=[]
    for lag in range(-24,25):
        a=max(0,lag); b=max(0,-lag); n=min(len(decoded)-a,len(x)-b)
        scores.append(float(np.corrcoef(decoded[a:a+n],x[b:b+n])[0,1]))
    assert max(scores)>.95,(l,max(scores))
    print("PASS letter",l,"correlation",round(max(scores),4),"source",source,flush=True)
    letters[l]={"file":"/"+str(dst),"duration":round(len(x)/rate,4),"source":source}
(root/"audio/young/cues.json").write_text(json.dumps({"version":1,"files":out,"letters":letters},ensure_ascii=False,separators=(",",":"))+"\n")
print("PASS: 1000 question windows across 200 unchanged MP3s; 26 verified letter clips")
