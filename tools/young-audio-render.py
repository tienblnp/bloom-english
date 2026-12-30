"""Generate original Cambridge-style YLE listening parts with Kokoro British-English voices.
Run from the project root after installing kokoro, numpy, CPU torch and espeak-ng.
No personal data, keys, or externally stored learner information are used.
"""
import argparse, hashlib, json, math, os, pathlib, subprocess, tempfile, wave, re
import numpy as np
from kokoro import KPipeline
import torch

parser=argparse.ArgumentParser()
parser.add_argument("--shard",type=int,default=0)
parser.add_argument("--shards",type=int,default=1)
parser.add_argument("--out",default="yle-render")
parser.add_argument("--letter-bank",help="Verified contextual UK letter-name WAVs")
parser.add_argument("--spelling-only",action="store_true")
args=parser.parse_args()
if not 0<=args.shard<args.shards: raise ValueError("Invalid shard")
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
out=pathlib.Path(args.out); out.mkdir(parents=True,exist_ok=True)
torch.set_num_threads(min(4,os.cpu_count() or 2))
pipeline=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
voices=["bm_george","bf_emma","bf_isabella"]  # adult, younger-sounding AI voice, separate narrator
rate=24000
silence=lambda seconds: np.zeros(round(rate*seconds),dtype=np.float32)
memo={}
letter_names=dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ",[
    "ay","bee","see","dee","ee","eff","gee","aitch","eye","jay","kay","ell","em",
    "en","oh","pee","cue","ar","ess","tee","you","vee","double you","ex","why","zed"
]))
spelling=re.compile(r"(?<![A-Za-z0-9])(?:[A-Z](?:[ ,.-]+[A-Z]){1,})(?![A-Za-z])")
bank={}
if args.letter_bank:
    bank_dir=pathlib.Path(args.letter_bank)
    bank_report=json.loads((bank_dir/"report.json").read_text())["letters"]
    for letter in letter_names:
        with wave.open(str(bank_dir/(letter+".wav")),"rb") as wav:
            assert wav.getframerate()==rate and wav.getnchannels()==1 and wav.getsampwidth()==2
            data=wav.readframes(wav.getnframes())
            assert hashlib.sha256(data).hexdigest()==bank_report[letter]["sha256"]
            bank[letter]=np.frombuffer(data,dtype="<i2").astype(np.float32)/32768
elif args.spelling_only:raise ValueError("--spelling-only requires verified letter bank")
def plain(text,voice,speed):
    # Fully capitalized ordinary words are words, not initialisms.
    text=re.sub(r"\b[A-Z]{2,}\b",lambda m:"Okay" if m[0]=="OK" else m[0].lower(),text).strip()
    if not text or not re.search(r"[A-Za-z0-9]",text):return silence(0)
    key=(text,voice,speed)
    if key in memo:return memo[key]
    chunks=[]
    for _, phonemes, audio in pipeline(text,voice=voices[voice],speed=speed,split_pattern=r"\n+"):
        if audio is None or not phonemes: raise ValueError("No speech for "+text)
        a=np.asarray(audio,dtype=np.float32).ravel()
        if len(a)<rate*.12 or not np.isfinite(a).all(): raise ValueError("Invalid speech: "+text)
        chunks.append(a)
    if not chunks:raise ValueError("Empty output: "+text)
    a=np.concatenate(chunks)
    peak=float(np.max(np.abs(a)))
    if peak<.01:raise ValueError("Silent speech: "+text)
    a=a*min(1.5,.82/peak)
    memo[key]=a
    return a

def trim_letter(a):
    # Preserve the speech and consonant tails, but use a consistent inter-letter pause.
    active=np.flatnonzero(np.abs(a)>.003)
    if not len(active):return a
    pad=round(rate*.07)
    return a[max(0,active[0]-pad):min(len(a),active[-1]+pad+1)]

def speak(text,voice,level,spelling_log=None,base_offset=0):
    speed=.88 if level=="movers" else .93
    if voice==2:speed=.92 if level=="movers" else .96
    out=[];pos=0
    for m in spelling.finditer(text):
        prefix=text[pos:m.start()].strip(" ,")
        if prefix and re.search(r"[A-Za-z]",prefix):out.extend([plain(prefix,voice,speed),silence(.32)])
        letters=re.findall(r"[A-Z]",m[0])
        timings=[]
        for i,letter in enumerate(letters):
            if i:out.append(silence((.43 if level=="movers" else .38) if bank else (.25 if level=="movers" else .21)))
            clip=bank[letter] if bank else trim_letter(plain(letter_names[letter]+".",voice,.86))
            start=(base_offset+sum(len(c) for c in out))/rate
            if bank:timings.append({"letter":letter,"start":round(start,4),"end":round(start+len(clip)/rate,4)})
            out.append(clip)
        if bank and spelling_log is not None:spelling_log.append({"letters":"".join(letters),"timings":timings})
        pos=m.end()
        if pos<len(text):out.append(silence(.3))
    tail=text[pos:].strip(" ,.")
    if tail and re.search(r"[A-Za-z0-9]",tail):out.append(plain(tail+("." if not tail.endswith(("?","!",".")) else ""),voice,speed))
    if not out:raise ValueError("No speech for "+text)
    return np.concatenate(out)

if args.spelling_only:parts=[p for p in parts if any(spelling.search(r["text"]) for r in p["rows"])]
manifest={}
for i,part in enumerate(parts):
    if i%args.shards!=args.shard: continue
    print("Rendering",part["id"],flush=True)
    clips=[silence(.5)]
    repeat_from=None
    spelling_log=[]
    for row in part["rows"]:
        if row.get("repeatStart"):repeat_from=sum(len(c) for c in clips)/rate
        clips.extend([speak(row["text"],row["voice"],part["level"],spelling_log,sum(len(c) for c in clips)),silence(row["pause"])])
    joined=np.concatenate(clips)
    duration=len(joined)/rate
    if repeat_from is None or not 0 < repeat_from < duration:raise ValueError("Bad repeat point "+part["id"])
    if not 15<duration<300: raise ValueError("Unexpected duration: "+part["id"]+" "+str(duration))
    file=out/(part["id"]+".mp3")
    # Atomic output; exact transcript hash makes stale recordings detectable.
    tmp=file.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k",str(tmp)],input=joined.astype("<f4").tobytes(),check=True)
    if tmp.stat().st_size<15000: raise ValueError("Invalid MP3 "+part["id"])
    tmp.replace(file)
    manifest[part["id"]]={"file":"/audio/young/"+file.name,"duration":round(duration,3),"status":"ai","language":"en-GB","voices":"Kokoro-82M · George, Emma and Isabella","repeatFrom":round(repeat_from,3),"qualityRevision":3,"scriptSha256":part["hash"]}
    if spelling_log:
        manifest[part["id"]].update({"spellingQualityRevision":1,"spellingSequences":spelling_log})
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
print("Rendered",len(manifest),"parts")
