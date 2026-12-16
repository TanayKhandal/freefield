import { test } from "node:test";
import assert from "node:assert/strict";
const file = "../web/js/app-locale.js";
const { localizeApp, studioCopy } = await import(file);
test("KYNORA names are presentation only", () => {
  const source={id:"wan-i2v",name:"Wan 2.2 · Image to video",summary:"LTX-2.5",models:[{name:"wan2.2.safetensors"}],
    inputs:[{type:"textarea",default:"Wan 2.2"}, {type:"select",options:[{label:"Wan 2.2 Fun Camera",value:"Wan 2.2"}]}],
    outputs:[],credits:["Wan 2.2"]};
  const app=localizeApp(source,()=>"en");
  assert.equal(app.name,"KYNORA Motion · Image to video");
  assert.equal(app.summary,"KYNORA Flow");
  assert.equal(app.inputs[1].options[0].label,"KYNORA Orbit");
  assert.equal(app.inputs[1].options[0].value,"Wan 2.2");
  assert.equal(app.inputs[0].default,"Wan 2.2");
  assert.equal(app.id,source.id);
  assert.deepEqual(app.models,source.models);
  assert.deepEqual(app.credits,source.credits);
  assert.equal(studioCopy("Want a warm light?"),"Want a warm light?");
});
