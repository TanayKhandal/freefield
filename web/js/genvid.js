// GEN VID dashboard. All generation routes use the upstream catalog and runner.
export const GROUPS = [
  ["Create", [["video","Image to video","LTX-2.5 · audio and motion"],["video-t2v","Text to video","LTX-2.5 · prompt to clip"],["cinema-video","Cinema Studio","Cinematic looks and camera moves"],["camera-moves","Camera motion","Wan 2.2 Fun Camera"]]],
  ["Characters", [["motion-transfer","Motion transfer","Animate with a driving video"],["character","Character reference","Create reusable character imagery"],["talking","Talking character","Animate speech"]]],
  ["Finish", [["upscale-video","Video upscale","Enhance generated clips"],["smooth","Frame interpolation","Smooth motion"],["reframe","Reframe","Adapt video composition"],["effects","Visual effects","Explore motion effects"]]]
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
  for(const [key,label,value,min,max,step] of [["rate","GPU $/hour",.69,0,20,.01],["hours","Hours/day",4,0,24,.5],["days","Days/month",30,0,31,1],["storage","Network volume GB",200,0,10000,1],["storageRate","Storage $/GB/month",.07,0,10,.01],["containerGB","Container GB",30,0,10000,1],["fx","INR per USD",90,1,1000,1],["tax","Tax provision %",18,0,100,1],["hosting","Hosting INR",0,0,100000,1]]) {
    const l=node("label",label), input=node("input"); input.type="number"; input.min=min;input.max=max;input.step=step;input.value=value;input.required=true;l.append(input);fields.append(l);inputs[key]=input;
  }
  const result=node("p","","gv-budget-result");result.setAttribute("aria-live","polite");p.append(result,node("small","Assumes a full month of network storage and $0.10/GB/month for container storage prorated over 720 hours. FX and tax are estimates. Not live RunPod billing or an automatic spend cap."));
  const recalc=()=>{try{if(Object.values(inputs).some(i=>!i.checkValidity()))throw Error(); const b=estimateBudget(Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.valueAsNumber])));const fmt=v=>"₹"+Math.round(v).toLocaleString("en-IN");result.textContent=fmt(b.total)+" / month · "+fmt(Math.abs(b.remaining))+(b.remaining>=0?" remaining":" over budget")+(b.maxRate===null?"":" · ceiling $"+b.maxRate.toFixed(3)+"/hr");result.classList.toggle("over",b.remaining<0);}catch{result.textContent="Enter valid nonnegative numbers within the indicated ranges."}};
  fields.addEventListener("input",recalc);recalc();return p;
}
export function genvidLaunch(byId) {
  const wrap=node("section","","gv-launch"),hero=node("div","","gv-hero");wrap.append(hero);
  const copy=node("div","","gv-copy"); hero.append(copy);
  copy.append(node("div","GEN VID / CREATIVE OPERATING SYSTEM","gv-eyebrow"),node("h1","Make motion. Own the engine."),node("p","Direct your next shot with open-weight models, reference-driven motion and a GPU you control."));
  const actions=node("div","","gv-actions");copy.append(actions);
  if(byId.has("video"))actions.append(link("Start creating","#/app/video","gv-primary"));
  actions.append(link("Generation library","#/library","gv-secondary"),link("All workflows","#/apps","gv-secondary"));
  const featured=byId.get("cinema-video")?.example ?? byId.get("video")?.example;
  const screen=node("div","","gv-screen");hero.append(screen);
  if(featured?.poster){const img=node("img");img.src=featured.poster;img.alt="Freefield example generation";screen.append(img);}
  else screen.append(node("div","GV / 01","gv-monogram"));
  screen.append(node("span",featured?.poster?"UPSTREAM LAB EXAMPLE":"YOUR STUDIO / OPEN WEIGHTS","gv-screen-label"));
  const header=node("div","","gv-section-head");header.append(node("h2","Production tools"),node("span","WORKFLOW-DRIVEN / GPU REQUIRED"));wrap.append(header);
  const controls=node("div","","gv-controls"),tabs=node("div","","gv-tabs"),search=node("input");search.type="search";search.placeholder="Search tools";search.setAttribute("aria-label","Search production tools");controls.append(tabs,search);wrap.append(controls);
  let group="All";const grid=node("div","","gv-grid");wrap.append(grid);
  const render=()=>{grid.replaceChildren();const tools=selectTools(byId,search.value,group);
    for(const {id,title,desc,group,app} of tools){const a=link("","#/app/"+id,"gv-tile");const media=node("div","","gv-media");const ex=app.example;if(ex?.poster || (ex?.type==="image" && ex?.card)){const img=node("img");img.src=ex.poster||ex.card;img.alt="";img.loading="lazy";media.append(img);}else media.append(node("span",title.slice(0,2).toUpperCase(),"gv-initial"));a.append(media);const body=node("div","","gv-tile-body");body.append(node("span",group.toUpperCase(),"gv-category"),node("strong",title),node("small",desc));a.append(body);grid.append(a);}
    if(!tools.length)grid.append(node("p","No matching workflows.","gv-note"));
  };
  for(const name of ["All",...GROUPS.map(([n])=>n)]){const b=node("button",name);b.type="button";b.setAttribute("aria-pressed",String(name===group));b.onclick=()=>{group=name;for(const x of tabs.children)x.setAttribute("aria-pressed",String(x===b));render()};tabs.append(b);}
  search.addEventListener("input",render);render();
  wrap.append(budgetPanel(),node("p","Powered by Freefield and ComfyUI. Workflow availability, model licenses and VRAM determine which apps can run.","gv-note"));
  return wrap;
}
