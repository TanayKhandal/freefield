#!/usr/bin/env python3
"""Stage one KYNORA Wan draft on a mounted ComfyUI models directory. Offline by default."""
import argparse, json, os, pathlib, shutil, tempfile
P=pathlib.Path
root=P(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser()
    p.add_argument("mode",choices=["i2v","t2v"])
    p.add_argument("--models",type=P,required=True,help="Existing ComfyUI model root on the pod volume")
    p.add_argument("--download",action="store_true")
    args=p.parse_args()
    folder=args.models.resolve(strict=True)
    manifest=json.loads((root/"apps"/("wan-"+args.mode)/"app.json").read_text())
    pending=[]
    for m in manifest["models"]:
        dest=folder/m["dir"]/P(m["file"]).name
        if dest.exists() and dest.stat().st_size>m["gb"]*0.9e9:
            print("Present, verify integrity separately:",dest.name)
            continue
        if dest.exists():p.error("Unexpected local file size: "+str(dest))
        pending.append((m,dest))
    need=sum(m["gb"] for m,_ in pending)
    free=shutil.disk_usage(folder).free/1e9
    print(f"Estimated new weights: {need:.2f} GB. Available: {free:.2f} GB.")
    if not args.download or not pending:return
    if not folder.is_relative_to(P("/workspace").resolve()) or not os.path.ismount("/workspace"):
        p.error("Verify the persistent /workspace mount before downloading")
    if free < need*1.06+12:p.error("Insufficient headroom. Stage fewer packs.")
    from huggingface_hub import hf_hub_download
    for m,dest in pending:
        dest.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
            got=P(hf_hub_download(repo_id=m["repo"],filename=m["file"],local_dir=tmp,token=False))
            if got.stat().st_size<m["gb"]*0.9e9:raise RuntimeError("Incomplete download")
            os.link(got,dest)
            print("Installed",dest.name)
if __name__=="__main__":main()
