# GEN VID Studio — preview and production

GEN VID is a video-first overlay on MIT-licensed Freefield. The original model manifests, workflows, generation runner and license are retained.

## Preview (no GPU)
Node 22.16+; from the repo root run `npm ci`, `npm run validate`, `npm test`, `npm run typecheck`, then `npm run serve`. Open http://127.0.0.1:3000. Do not populate COMFY_BASE_URL or FREEFIELD_TOKEN for this preview. The catalog and upstream lab examples can be inspected without a GPU; generation cannot run. Do not use the free preview to store private content.

The supplied render.yaml describes a free web service for genvid-foundation with a generated passcode. Import as a Blueprint in your own Render account; confirm free compute and bandwidth limits before deploying. Copy the passcode from the service environment settings into your browser at the login page; never commit it. Free compute can spin down and has ephemeral storage. This is not production hosting.

## GPU release gate
Use a 200 GB network volume where supported. Initial model packs: video-ltx25,video-wan-camera,video-wan,upscale (136.11 GB before deduplication). Prefer testing 48 GB GPUs for full cinema workflows or RTX 5090 with compatible lite workflows; do not book a GPU until its all-in cost is checked. Use the Freefield gateway, not a raw public ComfyUI port. Store HF_TOKEN and FREEFIELD_TOKEN as private secrets. Review individual model licenses before commercial use.

Remaining: general Wan 2.2 14B I2V/T2V graphs, validated extended duration, 1080p quality/VRAM benchmarks, private character library and batch workflows. Upstream LTX forms currently cap duration at 10 seconds. The budget planner is an estimate, not a billing cap. Production needs persistent history and authentication.
