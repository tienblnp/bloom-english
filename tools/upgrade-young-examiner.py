"""Regenerate flagged or corrected original examiner prompts only; retain other assets."""
import json, os, pathlib, re, subprocess
import numpy as np
from kokoro import KPipeline
import torch
torch.set_num_threads(min(4,os.cpu_count() or 2))
rate=24000
items=[x for x in json.loads(subprocess.check_output(["node","tools/extra-audio-export.mjs"])) if x["kind"]=="examiner"]
old=json.loads(pathlib.Path("audio/young/examiner/index.json").read_text())["files"]
flagged=set("bf37557cc9016d1c7c33 b6412289430797fbad13 71f2c57601e7c37e7056 1eee38e3a9e4c6502eaa dd08a77f20928ae75a2e f0d6dbeb9610bb4d4ef2 9fc672030dab663e6f99 bf44976f2351f5e4a2ed 2e28529377d611c0de35 b71c2c3c4dd149b11fbc b694517f99b8d6010c0f cb25733a64dc1df7d88c 3e1d6cc617bdb49d639f d2fe38fb30ec2ff763b7 2463581dc4307f229729 b4095cde312a4344eb80 5152af816d89da57da4e 000df283fc6bd721bdaa 6699f9314746d65bc62c 773fef6fec1abd3a9b07 ffd586a9ce73f047dbd1 93bb03380d4b8d3ef4c1 08bf2f22c67231a17e92 4e3585a91cc0ea63d207 6a9e284b8b402adc5739 84ecd6a3127a4c3c2397 50642d3beb54fc77f5c4 40ff6d0db280a5c12ded".split())
folder=pathlib.Path("examiner-quality");folder.mkdir(exist_ok=True)
pipeline=KPipeline(lang_code="b",device="cpu",repo_id="hexgrad/Kokoro-82M")
manifest={}
for item in items:
    text=item["text"]; id=item["id"]
    if text in old and id not in flagged:
        manifest[text]=old[text];continue
    spoken=re.sub(r"^Group ([1-4])$",lambda m:"Group "+["","one","two","three","four"][int(m[1])]+".",text)
    if not spoken.endswith((".","?","!")):spoken+="."
    clips=[np.zeros(round(rate*.18),dtype=np.float32)]
    for _,phonemes,a in pipeline(spoken,voice="bf_isabella",speed=.87,split_pattern=r"\n+"):
        if a is None or not phonemes:raise ValueError("Missing speech "+id)
        a=np.asarray(a,dtype=np.float32).ravel()
        peak=float(np.max(np.abs(a)))
        if len(a)<rate*.12 or not np.isfinite(a).all() or peak<.01:raise ValueError("Invalid speech "+id)
        clips.append(a*min(1.5,.82/peak))
    clips.append(np.zeros(round(rate*.25),dtype=np.float32))
    speech=np.concatenate(clips);f=folder/(id+".mp3")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k",str(f)],input=speech.astype("<f4").tobytes(),check=True)
    subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(f),"-f","null","-"],check=True)
    manifest[text]={"file":"/audio/young/examiner/"+f.name,"language":"en-GB","duration":round(len(speech)/rate,3),"status":"ai","qualityRevision":3}
    print("Regenerated",id,text,flush=True)
assert len(manifest)==len(items)
(folder/"index.json").write_text(json.dumps({"version":2,"files":manifest},ensure_ascii=False,indent=2)+"\n")
print("Examiner prompts:",len(manifest),"regenerated:",sum(r.get("qualityRevision")==3 for r in manifest.values()),flush=True)
