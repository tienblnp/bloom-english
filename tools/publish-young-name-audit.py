"""Combine independent name-audit shards only after exact coverage checks."""
import pathlib,json,shutil,re,subprocess
from datetime import datetime,timezone,timedelta
root=pathlib.Path("audio/young")
doc=json.loads((root/"index.json").read_text())
assert doc["spellingRevision"]==3 and len(doc["files"])==200
parts=json.loads(subprocess.check_output(["node","tools/young-audio-export.mjs"]))
spl=re.compile(r"(?<![A-Za-z0-9])(?:[A-Z](?:[ ,.-]+[A-Z]){1,})(?![A-Za-z])")
expected={(p["id"],r["text"][:m.start()].strip(" .,:")) for p in parts if p["part"]==2 for r in p["rows"] if (m:=spl.search(r["text"]))}
assert len(expected)==41
reports=[];updated={}
for a in pathlib.Path("name-audit").glob("*/report.json"):
 reports+=json.loads(a.read_text())
 for id,row in json.loads((a.parent/"manifest.json").read_text()).items():
  assert id not in updated and id.endswith("-2") and doc["files"][id]["scriptSha256"]==row["scriptSha256"]
  assert row["namePronunciationRevision"]==1 and 0<row["repeatFrom"]<row["duration"]
  updated[id]=(a.parent/(id+".mp3"),row)
assert len(reports)==41 and {(r["id"],r["name"]) for r in reports}==expected
assert set(updated)=={r["id"] for r in reports if r["changed"]}
for r in reports:
 if r["changed"]:assert r["nameMatchedAfter"] and not r["nameMatchedBefore"] and (not r["spellingMatchedBefore"] or r["spellingMatchedAfter"])
for id,(p,row) in updated.items():
 subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(p),"-f","null","-"],check=True)
 assert [s["letters"] for s in doc["files"][id]["spellingSequences"]]==[s["letters"] for s in row["spellingSequences"]]
 shutil.copyfile(p,root/(id+".mp3"));doc["files"][id]=row
count=sum(r["changed"] for r in reports)
uncertain=[r for r in reports if not r["nameMatchedBefore"] and not r["changed"]]
print("AUDIT names",len(reports),"already recognized",sum(r["nameMatchedBefore"] for r in reports),"corrected",count,"remaining uncertain",len(uncertain),"updated parts",len(updated),flush=True)
print("UNCERTAIN",json.dumps(uncertain,ensure_ascii=False),flush=True)
pathlib.Path("tools/young-name-review.json").write_text(json.dumps({"checked":41,"previouslyRecognized":sum(r["nameMatchedBefore"] for r in reports),"improved":count,"remainingUncertain":len(uncertain),"updatedParts":len(updated),"results":sorted(reports,key=lambda x:(x["id"],x["name"]))},ensure_ascii=False,indent=2)+"\n")
if updated:
 doc["namePronunciationRevision"]=1
 (root/"index.json").write_text(json.dumps(doc,ensure_ascii=False,indent=2)+"\n")
 v=pathlib.Path("version.js");sw=pathlib.Path("sw.js")
 now=datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M")
 v.write_text(re.sub("note:'[^']*'","note:'Movers & Flyers · phát âm tên và đánh vần'",re.sub("v:'[^']*'","v:'"+now+"'",v.read_text())))
 sw.write_text(re.sub(r"const VERSION='bloom-v(\d+)'",lambda m:"const VERSION='bloom-v"+str(int(m[1])+1)+"'",sw.read_text()))
