import pathlib,json,shutil,re,subprocess
from datetime import datetime,timezone,timedelta
root=pathlib.Path("audio/young");path=root/"index.json";doc=json.loads(path.read_text())
assert len(doc["files"])==200 and doc["namePronunciationRevision"]==1
reports=[];updated={}
for a in pathlib.Path("name-final").glob("*/report.json"):
 reports+=json.loads(a.read_text())
 for id,row in json.loads((a.parent/"manifest.json").read_text()).items():
  assert id not in updated and row["namePronunciationRevision"]==2 and row["scriptSha256"]==doc["files"][id]["scriptSha256"]
  updated[id]=(a.parent/(id+".mp3"),row)
assert len(reports)==6 and set(updated)=={x["id"] for x in reports if x["changed"]}
for r in reports:
 if r["changed"]:assert r["nameMatchedAfter"] and r["spellingMatchedAfter"]
for id,(file,row) in updated.items():
 subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(file),"-f","null","-"],check=True)
 assert [s["letters"] for s in row["spellingSequences"]]==[s["letters"] for s in doc["files"][id]["spellingSequences"]]
 shutil.copyfile(file,root/(id+".mp3"));doc["files"][id]=row
review=pathlib.Path("tools/young-name-review.json");a=json.loads(review.read_text())
a["targetedContextRecheck"]=reports
review.write_text(json.dumps(a,ensure_ascii=False,indent=2)+"\n")
if updated:
 doc["namePronunciationRevision"]=2;path.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+"\n")
 v=pathlib.Path("version.js");sw=pathlib.Path("sw.js")
 now=datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M")
 v.write_text(re.sub("v:'[^']*'","v:'"+now+"'",v.read_text()))
 sw.write_text(re.sub(r"const VERSION='bloom-v(\d+)'",lambda m:"const VERSION='bloom-v"+str(int(m[1])+1)+"'",sw.read_text()))
print("FINAL CONTEXT",len(reports),"rechecked",len(updated),"improved",flush=True)
print(json.dumps(reports,ensure_ascii=False),flush=True)
