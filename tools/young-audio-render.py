"""Generate original Cambridge-style YLE listening parts with Kokoro British-English voices.
Run from the project root after installing kokoro, numpy, CPU torch and espeak-ng.
No personal data, keys, or externally stored learner information are used.
"""
import argparse, hashlib, json, math, os, pathlib, subprocess, tempfile, wave
import numpy as np
from kokoro import KPipeline
import torch

parser=argparse.ArgumentParser()
parser.add_argument("--shard",type=int,default=0)
parser.add_argument("--shards",type=int,default=1)
parser.add_argument("--out",default="yle-render")
args=parser.parse_args()
if not 0<=args.shard<args.shards: raise ValueError("Invalid shard")
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
out=pathlib.Path(args.out); out.mkdir(parents=True,exist_ok=True)
torch.set_num_threads(min(4,os.cpu_count() or 2))
pipeline=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
voices=["bf_emma","bm_george"]
rate=24000
silence=lambda seconds: np.zeros(round(rate*seconds),dtype=np.float32)
memo={}
def speak(text,voice,level):
    speed=.92 if level=="movers" else .98
    key=(text,voice,speed)
    if key in memo: return memo[key]
    chunks=[]
    for _, phonemes, audio in pipeline(text,voice=voices[voice],speed=speed,split_pattern=r"\n+"):
        if audio is None or not phonemes: raise ValueError("No speech for "+text)
        a=np.asarray(audio,dtype=np.float32).ravel()
        if len(a)<rate*.12 or not np.isfinite(a).all(): raise ValueError("Invalid speech: "+text)
        chunks.append(a)
    if not chunks: raise ValueError("Empty output: "+text)
    a=np.concatenate(chunks)
    peak=float(np.max(np.abs(a)))
    if peak<.01: raise ValueError("Silent speech: "+text)
    # Normalise speech peaks conservatively; do not clip or change pronunciation.
    a=a*min(1.5,.82/peak)
    memo[key]=a
    return a

manifest={}
for i,part in enumerate(parts):
    if i%args.shards!=args.shard: continue
    print("Rendering",part["id"],flush=True)
    clips=[silence(.8)]
    for row in part["rows"]:
        clips.extend([speak(row["text"],row["voice"],part["level"]),silence(row["pause"])])
    joined=np.concatenate(clips)
    duration=len(joined)/rate
    if not 15<duration<300: raise ValueError("Unexpected duration: "+part["id"]+" "+str(duration))
    file=out/(part["id"]+".mp3")
    # Atomic output; exact transcript hash makes stale recordings detectable.
    tmp=file.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k",str(tmp)],input=joined.astype("<f4").tobytes(),check=True)
    if tmp.stat().st_size<15000: raise ValueError("Invalid MP3 "+part["id"])
    tmp.replace(file)
    manifest[part["id"]]={"file":"/audio/young/"+file.name,"duration":round(duration,3),"status":"ai","language":"en-GB","voices":"Kokoro-82M · Emma and George","scriptSha256":part["hash"]}
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
print("Rendered",len(manifest),"parts")
