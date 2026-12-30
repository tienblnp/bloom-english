"""Synthesize original examiner prompts and deep-listening lessons with Kokoro."""
import json, os, pathlib, subprocess
import numpy as np
from kokoro import KPipeline
import torch

torch.set_num_threads(min(4,os.cpu_count() or 2))
rate=24000
items=json.loads(subprocess.check_output(["node","tools/extra-audio-export.mjs"]))
pipelines={}
voices={"en-GB":["bf_emma","bm_george"],"en-US":["af_heart","am_michael"]}
manifest={"examiner":{},"applied":{}}
root=pathlib.Path("extra-audio")
for item in items:
    accent=item["accent"];kind=item["kind"];id=item["id"]
    if accent not in pipelines: pipelines[accent]=KPipeline(lang_code="b" if accent=="en-GB" else "a",device="cpu",repo_id="hexgrad/Kokoro-82M")
    clips=[np.zeros(2400,dtype=np.float32)]
    for r in item["rows"]:
        chunks=[]
        for _,ps,audio in pipelines[accent](r["text"],voice=voices[accent][r["voice"]],speed=.94 if kind=="examiner" else 1.05,split_pattern=r"\n+"):
            if audio is None or not ps: raise ValueError("Missing speech "+id)
            a=np.asarray(audio,dtype=np.float32).ravel()
            if len(a)<rate*.12 or not np.isfinite(a).all() or np.max(np.abs(a))<.01:raise ValueError("Invalid speech "+id)
            chunks.append(a)
        if not chunks:raise ValueError("Missing clip "+id)
        clips.extend(chunks+[np.zeros(round(rate*r["pause"]),dtype=np.float32)])
    a=np.concatenate(clips);folder=root/kind;folder.mkdir(parents=True,exist_ok=True);f=folder/(id+".mp3")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k",str(f)],input=a.astype("<f4").tobytes(),check=True)
    probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-of","json",str(f)]))
    if abs(float(probe["format"]["duration"])-len(a)/rate)>.3:raise ValueError("Bad MP3 "+id)
    key=item["text"] if kind=="examiner" else id
    path="/audio/young/examiner/" if kind=="examiner" else "/audio/applied/"
    manifest[kind][key]={"file":path+f.name,"language":accent,"duration":round(len(a)/rate,3),"status":"ai"}
    print("Rendered",kind,id,flush=True)
for kind,rows in manifest.items(): (root/kind/"index.json").write_text(json.dumps({"version":1,"files":rows},indent=2,ensure_ascii=False)+"\n")
print({k:len(v) for k,v in manifest.items()})
