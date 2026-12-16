import { test } from "node:test";
import assert from "node:assert/strict";
const modulePath = "../web/js/genvid.js";
const { selectTools, estimateBudget } = await import(modulePath);
const catalog = new Map([["video",{name:"Image to Video"}],["video-t2v",{name:"Text to Video"}],["motion-transfer",{}]]);
test("tool search only returns known workflows",()=>{assert.equal(selectTools(catalog).length,3);assert.equal(selectTools(catalog,"audio","Create").length,1);assert.equal(selectTools(catalog,"","Characters")[0].id,"motion-transfer");assert.equal(selectTools(catalog,"nonexistent").length,0);});
test("budget calculator includes storage, FX, tax and hosting",()=>{const b=estimateBudget();assert.equal(b.total,8996);assert.equal(b.remaining,1004);assert.ok(Math.abs(b.maxRate-.628782172)<1e-8);});
test("budget validation and zero usage",()=>{assert.equal(estimateBudget({hours:0}).maxRate,null);assert.throws(()=>estimateBudget({rate:-1}),RangeError);assert.throws(()=>estimateBudget({fx:0}),RangeError);assert.ok(estimateBudget({rate:1}).remaining<0);});
