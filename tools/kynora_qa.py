#!/usr/bin/env python3
"""Private single-shot QA. Default is an offline plan. No pod lifecycle or billing actions."""
import argparse, datetime, json, os, pathlib, shutil, subprocess, time, urllib.parse
from fractions import Fraction
P = pathlib.Path
ROOT = P(__file__).resolve().parents[1]
def probe(path):
    data = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(path)]))
    v = next(x for x in data["streams"] if x["codec_type"] == "video")
    return dict(width=v["width"],height=v["height"],fps=round(float(Fraction(v["avg_frame_rate"])),3),
                seconds=float(data["format"]["duration"]),audio=any(x["codec_type"]=="audio" for x in data["streams"]))
def inspect(path,out):
    info = probe(path)
    subprocess.run(["ffmpeg","-nostdin","-v","error","-i",str(path),"-vf",
        f"fps={5/info['seconds']},scale=320:-2,tile=5x1","-frames:v","1",str(out/"review.jpg")],check=True)
    return info
def main():
    a=argparse.ArgumentParser()
    a.add_argument("app",choices=["video","video-t2v","wan-i2v","wan-t2v"])
    a.add_argument("--image",type=P)
    a.add_argument("--hd",action="store_true",help="Request native 1280x720 on Wan")
    a.add_argument("--run",action="store_true",help="Submit exactly one job to the configured private GPU")
    a.add_argument("--rate",type=float,default=.722,help="running USD/hour including disks")
    a.add_argument("--fx",type=float,default=90)
    a.add_argument("--tax",type=float,default=18)
    args=a.parse_args()
    wan=args.app.startswith("wan-")
    image=args.app in ("wan-i2v","video")
    if args.hd and not wan:a.error("--hd is a Wan control")
    if image and (not args.image or not args.image.is_file()):a.error("Supply an approved --image")
    if args.image and not image:a.error("Text workflows take no image")
    prompt="Locked camera, the person blinks naturally and turns slightly toward the window, soft daylight" if image else "A paper boat floats down a narrow stream in morning sunlight, slow tracking shot"
    values=dict(prompt=prompt,seed=4217)
    values.update(dict(frames=81 if args.hd else 49,size="hd" if args.hd else "landscape") if wan else dict(duration=5,enhance="false"))
    print(json.dumps(dict(app=args.app,values=values,submit=args.run)))
    if not args.run:return
    url=urllib.parse.urlparse(os.getenv("COMFY_BASE_URL",""))
    if not (url.scheme=="https" and url.hostname and url.hostname.endswith("-8000.proxy.runpod.net") and not url.username and not url.password and url.path in ("","/") and not url.query and not url.fragment and os.getenv("FREEFIELD_TOKEN")):
        a.error("Use a private RunPod HTTPS gateway on port 8000 and export its token")
    if not all(shutil.which(cmd) for cmd in ("node","ffprobe","ffmpeg")):a.error("Node and FFmpeg required")
    out=ROOT/"out"/"qa"/(args.app+"-"+datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ"))
    out.mkdir(parents=True,mode=0o700)
    cmd=["node","--experimental-strip-types","server/cli.ts","app",args.app,"--out",str(out)]
    if wan:cmd.append("--draft")
    for k,v in values.items():cmd.extend(["--set",f"{k}={v}"])
    if image:cmd.extend(["--file","image="+str(args.image.resolve())])
    start=time.monotonic()
    result=subprocess.run(cmd,cwd=ROOT)
    elapsed=time.monotonic()-start
    report=dict(app=args.app,seed=4217,elapsed_s=round(elapsed,2),exit_code=result.returncode,
        estimated_running_inr=round(elapsed/3600*args.rate*args.fx*(1+args.tax/100),2),
        note="Excludes idle time, install, persistent storage outside the run and payment fees.")
    path=out/"report.json"
    path.write_text(json.dumps(report,indent=2))
    if result.returncode:raise SystemExit(result.returncode)
    video=next(f for f in out.iterdir() if f.suffix.lower() in (".mp4",".mov",".webm"))
    report.update(inspect(video,out))
    if args.hd:report["matches_720p"]=(report["width"],report["height"])==(1280,720)
    path.write_text(json.dumps(report,indent=2))
    print(path)
if __name__=="__main__":main()
