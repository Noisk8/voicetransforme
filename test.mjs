import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const bytes=readFileSync(new URL('./dist/voice.wasm',import.meta.url));
const module=new WebAssembly.Module(bytes);
const rate=48000,count=128;
const configs={pitch:{2:7},formant:{3:9},autopitch:{5:1},robot:{8:1},megaphone:{9:1},vocoder:{10:1},harmony:{11:1},space:{7:.9},midi:{19:2,20:55,21:62}};
function run(config={},silent=false){
 const e=new WebAssembly.Instance(module,{env:{sin:Math.sin,cos:Math.cos,log:Math.log,pow:Math.pow}}).exports;
 e.init(rate);const f=new Float32Array(e.memory.buffer);
 const input=f.subarray(e.input()/4,e.input()/4+count),out=f.subarray(e.output()/4,e.output()/4+count);
 const p=f.subarray(e.params()/4,e.params()/4+24);p[0]=p[1]=p[6]=1;p[18]=128;
 for(const [k,v] of Object.entries(config))p[k]=v;
 const source=new Float32Array(32768), result=new Float32Array(source.length);
 for(let at=0;at<source.length;at+=count){
  for(let n=0;n<count;n++){const t=(at+n)/rate,x=2*Math.PI*151*t;
   input[n]=source[at+n]=silent?0:(.21*Math.sin(x)+.17*Math.sin(x*3)+.10*Math.sin(x*7))*(.6+.35*Math.sin(26*t));}
  e.process(count);result.set(out,at);
 }
 return {source,result,hz:e.pitch_hz()};
}
const diff=(a,b)=>a.reduce((acc,x,i)=>acc+Math.abs(x-b[i]),0)/a.length;
test('WASM processes PCM dry and measures monophonic pitch',()=>{
 const {source,result,hz}=run();
 assert.ok(diff(source,result)<1e-5);assert.ok(Math.abs(hz-151)<3, hz+' Hz');
});
for(const [name,conf] of Object.entries(configs))test(name+' changes the output without NaNs',()=>{
 const {source,result}=run(conf);
 assert.ok(result.every(x=>Number.isFinite(x)&&Math.abs(x)<=.971));
 assert.ok(diff(source,result)>.001);
});
test('Full bypass overrides the effects and stays dry',()=>{
 const {source,result}=run({2:5,3:9,7:1,8:1,9:1,10:1,11:1,12:1});
 assert.equal(diff(source,result),0);
});
test('All effects stay silent without an input',()=>{
 const {result}=run({3:9,7:1,8:1,9:1,10:1,11:1,19:1,20:55},true);
 assert.ok(result.every(x=>x===0));
});
