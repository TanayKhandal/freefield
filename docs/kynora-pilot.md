# KYNORA private pilot

The Render preview has two separate routes. The studio at / uses FREEFIELD_PASSCODE. The client screening at /client uses KYNORA_CLIENT_PASSCODE and four-hour signed sessions. Rotate the latter in Render and redeploy to revoke client access. Only six predefined example videos and their posters are eligible. Client links contain no passwords. Do not distribute the studio passcode. No client uploads, generation requests or private job history are served from the screening route.

## Before spending

- Recheck the CUDA 13+ host, driver 580+, 48 GB VRAM, system RAM and the deployment screen's actual mounted storage. The private template has previously lost its 200 GB volume selection in the deployment form.
- Confirm the paid test window and the stop or teardown time. Stopped pod disks still incur charges. Copy results before deleting any pod-bound volume. Do not delete user data without consent.
- The upstream container runs its own frontend. Use the KYNORA branch on a private machine with Node 22.16+ and npm ci for the pilot. Set COMFY_BASE_URL to the pod's HTTPS port 8000 gateway and FREEFIELD_TOKEN to the matching secret in the private shell. Keep ComfyUI 8188 internal. Leave GPU credentials out of the Render preview. Set FREEFIELD_BACKEND_NAME=RunPod for the private studio and leave FREEFIELD_HOST on loopback. Enable FREEFIELD_DRAFTS=1 only in the private test process after reviewing draft workflows. Run npm run serve.
- Verify Hugging Face access and license acceptance for the selected weights first. For LTX use video-ltx25. For Wan, the original video-wan and video-wan-camera packs do not contain the general A14B pairs. New manifests use separate draft packs. The upstream image does not automatically ship custom packs. Do not assume all packs fit simultaneously.

## Controlled runs

Run tools/kynora_wan.py on the pod with the matching apps directory available, Python 3.10+ and huggingface_hub installed. Point --models to the actual mounted model directory. Without --download it only estimates space. Stage a single mode at a time, refresh the model list and verify loaders before submitting. Existing files are checked only by approximate size.

    python tools/kynora_wan.py t2v --models /workspace/PATH_TO_MODELS
    python tools/kynora_qa.py wan-t2v
    python tools/kynora_qa.py wan-i2v --image /private/approved.png --hd
    python tools/kynora_qa.py video-t2v
    python tools/kynora_qa.py video --image /private/approved.png

These QA commands are dry runs. Add --run only for an approved single job. The CLI uses the exported gateway credentials. Install FFmpeg and ffprobe locally. The script records elapsed time, estimated active cost, actual dimensions, duration, frame rate and audio stream presence under out/qa, plus a contact sheet. It cannot stop a pod or enforce a billing cap. Keep prompt, image and seed fixed for comparisons. Compare cold and warm runs separately.

Check eyes, face shape, skin texture, hand movement, background drift and audio timing across the clip. Inspect the full video at normal speed as well as the contact sheet. Compare a 1280 × 720 Wan run with a separately upscaled 1920 × 1080 export. Mark upscaled exports explicitly. LTX duration is currently 2–10 seconds. Validate longer clips separately before offering them.
