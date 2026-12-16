// KYNORA dashboard. All generation routes use the upstream catalog and runner.
export const GROUPS = [
  ["Create", [["video","Image to video","KYNORA Flow · audio and motion"],["video-t2v","Text to video","KYNORA Flow · prompt to clip"],["cinema-video","Cinema Studio","KYNORA Cinema · Looks and camera moves"],["camera-moves","Camera motion","KYNORA Orbit"]]],
  ["KYNORA Motion", [["wan-i2v","Image to video","A still frame to a moving shot"],["wan-t2v","Text to video","Direct a scene from a prompt"]]],
  ["Characters", [["motion-transfer","Motion transfer","KYNORA Mimic · Match a driving clip"],["character","Character reference","Create reusable character imagery"],["talking","Talking character","Animate speech"]]],
  ["Finish", [["upscale-video","Video upscale","KYNORA Focus · Enhance detail"],["smooth","Frame interpolation","KYNORA Smooth · Frame interpolation"],["reframe","Reframe","Adapt video composition"],["effects","Visual effects","Explore motion effects"]]]
];
export function selectTools(byId, query = "", group = "All") {
  const q = query.trim().toLowerCase();
  return GROUPS.flatMap(([name, tools]) => group !== "All" && group !== name ? [] :
    tools.filter(([id,title,desc]) => byId.has(id) && [id,title,desc,byId.get(id)?.name,byId.get(id)?.summary].join(" ").toLowerCase().includes(q)).map(([id,title,desc]) => ({id,title,desc,group:name,app:byId.get(id)})));
}
export function estimateBudget({rate=.55,hours=4,days=30,storage=200,storageRate=.07,containerGB=0,fx=90,tax=18,hosting=500,limit=10000}={}) {
  const vals = [rate,hours,days,storage,storageRate,containerGB,fx,tax,hosting,limit];
  if (vals.some(v=>!Number.isFinite(v)||v<0) || hours>24 || days>31 || fx===0 || limit===0) throw new RangeError("Invalid budget inputs");
  // Container disk is billed only while running. Estimate using a 30-day month.
  const containerHourly=containerGB*0.10/720;
  const compute=rate*hours*days, disk=storage*storageRate+containerHourly*hours*days, total=(compute+disk)*fx*(1+tax/100)+hosting;
  return {compute,disk,total,remaining:limit-total,maxRate:hours*days?Math.max(0,((limit-hosting)/(fx*(1+tax/100))-disk)/(hours*days)):null};
}
function node(tag, text="", cls="") {
  const n=document.createElement(tag); if(text)n.textContent=text; if(cls)n.className=cls; return n;
}
function link(text,href,cls="") { const a=node("a",text,cls); a.href=href; return a; }
function budgetPanel() {
  const p=node("details","","gv-budget"); p.append(node("summary","GPU budget planner","gv-budget-title"));
  const fields=node("div","","gv-fields"); p.append(fields);
  const inputs={};
  for(const [key,label,value,min,max,step] of [["rate","GPU $/hour",.69,0,20,.01],["hours","Hours/day",4,0,24,.5],["days","Days/month",30,0,31,1],["storage","Network volume GB",200,0,10000,1],["storageRate","Storage $/GB/month",.09,0,10,.01],["containerGB","Container GB",30,0,10000,1],["fx","INR per USD",90,1,1000,1],["tax","Tax provision %",18,0,100,1],["hosting","Hosting INR",0,0,100000,1]]) {
    const l=node("label",label), input=node("input"); input.type="number"; input.min=min;input.max=max;input.step=step;input.value=value;input.required=true;l.append(input);fields.append(l);inputs[key]=input;
  }
  const result=node("p","","gv-budget-result");result.setAttribute("aria-live","polite");p.append(result,node("small","Assumes a full month of network storage and $0.10/GB/month for container storage prorated over 720 hours. FX and tax are estimates. Not live RunPod billing or an automatic spend cap."));
  const recalc=()=>{try{if(Object.values(inputs).some(i=>!i.checkValidity()))throw Error(); const b=estimateBudget(Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.valueAsNumber])));const fmt=v=>"₹"+Math.round(v).toLocaleString("en-IN");result.textContent=fmt(b.total)+" / month · "+fmt(Math.abs(b.remaining))+(b.remaining>=0?" remaining":" over budget")+(b.maxRate===null?"":" · ceiling $"+b.maxRate.toFixed(3)+"/hr");result.classList.toggle("over",b.remaining<0);}catch{result.textContent="Enter valid nonnegative numbers within the indicated ranges."}};
  fields.addEventListener("input",recalc);recalc();return p;
}
export function genvidLaunch(byId) {
  const wrap=node("section","","gv-launch"),hero=node("div","","gv-hero");wrap.append(hero);
  const copy=node("div","","gv-copy"); hero.append(copy);
  copy.append(node("div","KYNORA   /   MOTION STUDIO","gv-eyebrow"),node("h1","New shot"),node("p","Start with a still frame or describe a scene."));
  const actions=node("div","","gv-actions");copy.append(actions);
  if(byId.has("video"))actions.append(link("Image to video  ↗","#/app/video","gv-primary"));
  if(byId.has("video-t2v"))actions.append(link("Text to video  ↗","#/app/video-t2v","gv-secondary"));
  actions.append(link("My library","#/library","gv-secondary"));
  hero.append(node("div","AFTERGLOW   /   01","gv-screen-label"));
  const header=node("div","","gv-section-head");header.append(node("h2","Toolbox"),link("All workflows ↗","#/apps"));wrap.append(header);
  const controls=node("div","","gv-controls"),tabs=node("div","","gv-tabs"),search=node("input");search.type="search";search.placeholder="Search tools";search.setAttribute("aria-label","Search production tools");controls.append(tabs,search);wrap.append(controls);
  let group="All";const grid=node("div","","gv-grid");wrap.append(grid);
  const render=()=>{grid.replaceChildren();const tools=selectTools(byId,search.value,group);
    for(const {id,title,desc,group,app} of tools){const a=link("","#/app/"+id,"gv-tile");if(app.status==="draft")a.append(node("span","UNTESTED","kn-draft"));const media=node("div","","gv-media");const ex=app.example;if(ex?.poster || (ex?.type==="image" && ex?.card)){const img=node("img");img.src=ex.poster||ex.card;img.alt="";img.loading="lazy";media.append(img);}else media.append(node("span",String(grid.childElementCount+1).padStart(2,"0"),"gv-initial"));a.append(media);const body=node("div","","gv-tile-body");body.append(node("span",group.toUpperCase(),"gv-category"),node("strong",title),node("small",desc));a.append(body);grid.append(a);}
    if(!tools.length)grid.append(node("p","No matching workflows.","gv-note"));
  };
  for(const name of ["All",...GROUPS.map(([n])=>n)]){const b=node("button",name);b.type="button";b.setAttribute("aria-pressed",String(name===group));b.onclick=()=>{group=name;for(const x of tabs.children)x.setAttribute("aria-pressed",String(x===b));render()};tabs.append(b);}
  search.addEventListener("input",render);render();
  const review=link("Open client screening ↗","/client","gv-review");
  review.target="_blank";review.rel="noopener noreferrer";
  wrap.append(review,budgetPanel(),node("p","KYNORA   /   Motion Studio","gv-note"));
  const credits=node("details","","gv-note");
  credits.append(node("summary","Technology and credits"),node("p","KYNORA is a workflow interface built on Freefield and ComfyUI. Flow uses LTX-2.5. Motion, Orbit and Mimic use Wan workflows. See each workflow for its original models and licenses."));
  wrap.append(credits);
  return wrap;
}
