// GEN VID launch panel: routes to the existing workflow-driven forms.
export function genvidLaunch(byId) {
  const wrap = document.createElement("section"); wrap.className = "gv-launch";
  const hero = document.createElement("div"); hero.className = "gv-hero"; wrap.append(hero);
  const add = (parent, tag, text, cls) => { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; parent.append(n); return n; };
  add(hero,"div","GEN VID / PRIVATE CREATIVE STUDIO","gv-eyebrow");
  add(hero,"h1","Make motion. Own the engine.");
  add(hero,"p","Generate cinematic clips, animate references and explore open-weight workflows on your own GPU.");
  const grid = document.createElement("div"); grid.className = "gv-grid"; hero.append(grid);
  const tiles = [
    ["video","01 / ANIMATE","Image to video","LTX-2.5 · synchronized audio"],
    ["video-t2v","02 / CREATE","Text to video","LTX-2.5 · prompt-driven clips"],
    ["cinema-video","03 / DIRECT","Cinema studio","Cinematic looks and camera moves"],
    ["camera-moves","04 / CAMERA","Camera motion","Wan-based motion presets"],
    ["motion-transfer","05 / MOTION","Motion transfer","Animate with a reference video"],
    ["upscale-video","06 / FINISH","Video upscale","Enhance your generated clips"]
  ];
  for (const [id,number,title,desc] of tiles) {
    if (!byId.has(id)) continue;
    const a = document.createElement("a"); a.className="gv-tile"; a.href="#/app/"+id;
    add(a,"span",number); add(a,"strong",title); add(a,"small",desc); grid.append(a);
  }
  const history = document.createElement("a"); history.className="gv-tile"; history.href="#/library";
  add(history,"span","07 / REVIEW"); add(history,"strong","Generation library"); add(history,"small","Review saved runs and outputs"); grid.append(history);
  add(hero,"div","Model packs and GPU availability determine which workflows can run. Powered by Freefield and ComfyUI.","gv-note");
  return wrap;
}
