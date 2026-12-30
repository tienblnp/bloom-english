"""Records the TOEIC listening sentences listed by tools/toeic-audio.mjs with Kokoro (sherpa-onnx, kokoro-en-v0_19).
python3 tools/toeic-audio.py JOBS.json MODEL_DIR REPO_DIR
Slots: 0 af_sarah (US woman), 1 am_michael (US man, narrator), 2 bf_emma (UK woman), 3 bm_george (UK man).
Each file: audio/xx/KEY.mp3, 24 kHz mono 24 kb/s."""
import sys, json, os, subprocess, tempfile
import sherpa_onnx, soundfile as sf
jobs=json.load(open(sys.argv[1])); d=sys.argv[2].rstrip('/')+'/'; repo=sys.argv[3]
SID={0:3,1:6,2:7,3:9}
cfg=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data'),num_threads=4),max_num_sentences=1)
tts=sherpa_onnx.OfflineTts(cfg)
tmp=tempfile.mkdtemp()
for i,j in enumerate(jobs):
    out=os.path.join(repo,'audio',j['k'][:2],j['k']+'.mp3')
    if os.path.exists(out): continue
    os.makedirs(os.path.dirname(out),exist_ok=True)
    a=tts.generate(j['t'],sid=SID[j['slot']],speed=1.0)
    w=os.path.join(tmp,'x.wav'); sf.write(w,a.samples,a.sample_rate)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-ar','24000','-b:a','24k',out],check=True)
    if i%50==0: print(i,len(jobs),flush=True)
print('done',flush=True)
