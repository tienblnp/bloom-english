"""Independent technical QA of existing original YLE speech (not a subjective native-speaker review).
Measures ASR agreement, actual pauses, speech rate, pitch movement and signal quality.
No learner data, secrets or paid APIs. No production files are changed.
"""
import argparse, collections, difflib, json, math, os, pathlib, re, subprocess, unicodedata
import numpy as np
import parselmouth
from faster_whisper import WhisperModel
from num2words import num2words

parser=argparse.ArgumentParser()
parser.add_argument("--group",choices=["listening","examiner"],required=True)
parser.add_argument("--shard",type=int,default=0)
parser.add_argument("--shards",type=int,default=1)
parser.add_argument("--model",default="base.en")
args=parser.parse_args()
assert 0<=args.shard<args.shards
sr=16000
model=WhisperModel(args.model,device="cpu",compute_type="int8",cpu_threads=min(4,os.cpu_count() or 2),num_workers=1)

def scripts():
    if args.group=="listening":
        rows=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
        inventory=json.loads(pathlib.Path("audio/young/index.json").read_text())["files"]
        assert len(rows)==len(inventory)==200
        for item in rows:
            f=inventory[item["id"]]
            assert f["scriptSha256"]==item["hash"] and f["language"]=="en-GB" and f["status"]=="ai"
            yield {**item,"file":"."+f["file"]}
    else:
        rows=[x for x in json.loads(subprocess.check_output(["node","tools/extra-audio-export.mjs"])) if x["kind"]=="examiner"]
        inventory=json.loads(pathlib.Path("audio/young/examiner/index.json").read_text())["files"]
        assert len(rows)==len(inventory)==245
        for item in rows:
            f=inventory[item["text"]]
            assert f["file"].endswith(item["id"]+".mp3") and f["language"]=="en-GB" and f["status"]=="ai"
            yield {**item,"file":"."+f["file"]}

def normalize(s):
    # Compare lexical content rather than case/punctuation, orthographic accent variants,
    # recognized digits or expanded contractions. Spelling sequences count as a word;
    # ASR is not a reliable test of individual letter pronunciations.
    s=unicodedata.normalize("NFKC",s).replace("’","'").replace("‘","'")
    s=re.sub(r"(?<![A-Za-z])([A-Z](?:[\s,.-]+[A-Z]){1,})(?![A-Za-z])",lambda m:"".join(re.findall("[A-Z]",m.group(0))).lower(),s)
    s=s.lower()
    s=re.sub(r"\b\d+(?:\.\d+)?\b",lambda m:num2words(float(m[0]) if "." in m[0] else int(m[0])),s)
    for a,b in {"can't":"can not","cannot":"can not","won't":"will not","i'm":"i am","you're":"you are","we're":"we are","they're":"they are","he's":"he is","she's":"she is","it's":"it is","that's":"that is","what's":"what is","where's":"where is","there's":"there is","let's":"let us","i'll":"i will","you'll":"you will","we'll":"we will","they'll":"they will","i've":"i have","you've":"you have","we've":"we have","they've":"they have","didn't":"did not","doesn't":"does not","don't":"do not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","couldn't":"could not","wouldn't":"would not","shouldn't":"should not","haven't":"have not","hasn't":"has not","hadn't":"had not","ok":"okay","colour":"color","colours":"colors","coloured":"colored","colouring":"coloring","favourite":"favorite","centre":"center","travelling":"traveling","travelled":"traveled","practise":"practice","practising":"practicing","theatre":"theater","mum":"mom"}.items():
        s=re.sub(r"(?<!\w)"+re.escape(a)+r"(?!\w)",b,s)
    return re.findall(r"[a-z]+(?:'[a-z]+)?",s)

def acoustic(path,expected_rows):
    wav=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",path,"-ac","1","-ar",str(sr),"-f","f32le","pipe:1"]),dtype="<f4").astype(np.float64)
    assert len(wav)>sr*.15 and np.isfinite(wav).all()
    frames=wav[:len(wav)//320*320].reshape(-1,320)
    rms=np.sqrt(np.mean(frames*frames,axis=1)); quiet=rms<.006
    edges=np.flatnonzero(np.diff(np.r_[False,quiet,False])); intervals=[(a*.02,b*.02) for a,b in zip(edges[::2],edges[1::2])]
    gaps=[b-a for a,b in intervals if b-a>=.23]
    active=max(.02,len(wav)/sr-sum(gaps))
    expected_gaps=[float(x["pause"]) for x in expected_rows if x.get("pause",0)>=2]
    longest=sorted(gaps,reverse=True)
    pause_checks=sum(a>=e-.20 for a,e in zip(longest,sorted(expected_gaps,reverse=True)))
    snd=parselmouth.Sound(wav,sampling_frequency=sr)
    pitch=snd.to_pitch_ac(time_step=.015,pitch_floor=65,pitch_ceiling=480)
    f=pitch.selected_array["frequency"]
    ts=pitch.xs()
    # Measure within continuous voiced stretches to avoid falsely attributing
    # male/female pitch differences to expressiveness.
    regions=[]; start=0.0
    for a,b in intervals:
        if b-a>=.30:
            if a-start>=.55:regions.append((start,a))
            start=b
    if len(wav)/sr-start>=.55:regions.append((start,len(wav)/sr))
    spans=[]
    for a,b in regions:
        v=f[(ts>=a)&(ts<=b)&(f>0)]
        if len(v)>=12:spans.append(float(12*np.log2(np.percentile(v,90)/np.percentile(v,10))))
    voiced=f[f>0]
    return {"duration":round(len(wav)/sr,3),"peak_dbfs":round(20*math.log10(max(1e-12,float(np.max(np.abs(wav))))),1),
            "clip_fraction":round(float(np.mean(np.abs(wav)>=.99)),8),
            "active_seconds":round(active,2),"expected_answer_pauses":len(expected_gaps),"matched_answer_pauses":pause_checks,
            "min_long_pause":round(min(longest[:len(expected_gaps)]),2) if expected_gaps and len(longest)>=len(expected_gaps) else None,
            "median_f0_hz":round(float(np.median(voiced)),1) if len(voiced) else None,
            "median_phrase_pitch_span_st":round(float(np.median(spans)),2) if spans else None,
            "pitch_regions":len(spans),"flat_regions":sum(s<1.5 for s in spans)}

def evaluate(item):
    path=item["file"]
    expected=" ".join(r["text"] for r in item["rows"])
    stats=acoustic(path,item["rows"])
    # Independent English speech recognizer; no prompt containing the expected words or script.
    segments,_=model.transcribe(path,language="en",beam_size=3,condition_on_previous_text=False,
        vad_filter=True,vad_parameters={"min_silence_duration_ms":450,"speech_pad_ms":200},
        temperature=0.0)
    recognized=" ".join(seg.text.strip() for seg in segments)
    a=normalize(expected);b=normalize(recognized)
    edits=[]
    for op,i,j,k,l in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if op!="equal":edits.append({"expected":" ".join(a[i:j]),"asr":" ".join(b[k:l]),"op":op,"cost":max(j-i,l-k)})
    errors=sum(x["cost"] for x in edits)
    rate=errors/max(1,len(a))
    stats["approx_word_error_rate"]=round(rate,4)
    stats["expected_words"]=len(a);stats["word_edits"]=errors
    stats["speech_wpm"]=round(len(a)*60/stats["active_seconds"],1)
    stats["whole_clip_wpm"]=round(len(a)*60/stats["duration"],1)
    flags=[]
    if rate>.12 or (len(a)<12 and errors>1): flags.append("ASR_REVIEW")
    if stats["matched_answer_pauses"]<stats["expected_answer_pauses"]: flags.append("PAUSE_REVIEW")
    if stats["clip_fraction"]>.0001 or stats["peak_dbfs"]<-18:flags.append("LEVEL_REVIEW")
    if stats["pitch_regions"]>=3 and stats["flat_regions"]==stats["pitch_regions"]:flags.append("FLAT_PITCH_REVIEW")
    return {"id":item["id"],"group":args.group,**stats,"flags":flags,"expected":expected,"asr":recognized,"edits":edits}

items=[x for i,x in enumerate(scripts()) if i%args.shards==args.shard]
results=[]
for item in items:
    r=evaluate(item);results.append(r)
    print(f"{len(results)}/{len(items)} {r['id']} ASR={r['approx_word_error_rate']:.3f} WPM={r['speech_wpm']:.0f} pitchSpan={r['median_phrase_pitch_span_st']} pauses={r['matched_answer_pauses']}/{r['expected_answer_pauses']} flags={','.join(r['flags']) or 'none'}",flush=True)

pathlib.Path("audit-results").mkdir(exist_ok=True)
pathlib.Path(f"audit-results/{args.group}-{args.shard}.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
summary={"group":args.group,"shard":args.shard,"parts":len(results),
         "words":sum(x["expected_words"] for x in results),"wordEdits":sum(x["word_edits"] for x in results),
         "totalSeconds":sum(x["duration"] for x in results),"flags":dict(collections.Counter(k for x in results for k in x["flags"])),
         "expectedPauses":sum(x["expected_answer_pauses"] for x in results),"matchedPauses":sum(x["matched_answer_pauses"] for x in results),
         "medianSpeechWPM":round(float(np.median([x["speech_wpm"] for x in results])),1),
         "medianPhrasePitchSpanST":round(float(np.median([x["median_phrase_pitch_span_st"] for x in results if x["median_phrase_pitch_span_st"] is not None])),2)}
print("AUDIT_SUMMARY "+json.dumps(summary),flush=True)
for x in sorted(results,key=lambda r:r["approx_word_error_rate"],reverse=True)[:8]:
    if x["word_edits"]:
        print("REVIEW "+json.dumps({"id":x["id"],"wer":x["approx_word_error_rate"],"edits":x["edits"][:8]},ensure_ascii=False),flush=True)
