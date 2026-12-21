class Voice extends AudioWorkletProcessor{
 constructor({processorOptions:{module}}){
  super();
  const e=new WebAssembly.Instance(module,{env:{sin:Math.sin,cos:Math.cos,log:Math.log,pow:Math.pow}}).exports;
  this.e=e;e.init(sampleRate);
  this.in=new Float32Array(e.memory.buffer,e.input(),256);
  this.out=new Float32Array(e.memory.buffer,e.output(),256);
  this.p=new Float32Array(e.memory.buffer,e.params(),24);
  this.port.onmessage=ev=>this.p.set(ev.data);
  this.counter=0;this.high=0;
 }
 process(inputs,outputs){
  const src=inputs[0]?.[0],dest=outputs[0]?.[0];
  if(!dest)return true;
  for(let offset=0;offset<dest.length;offset+=256){
   const n=Math.min(256,dest.length-offset);
   for(let i=0;i<n;i++)this.in[i]=src?.[offset+i]||0;
   this.e.process(n);
   for(let i=0;i<n;i++)dest[offset+i]=this.out[i];
   this.high=Math.max(this.high,this.e.peak());
  }
  this.counter+=dest.length;
  if(this.counter>=sampleRate*.06){this.counter=0;this.port.postMessage({peak:this.high,hz:this.e.pitch_hz()});this.high=0;}
  return true;
 }
}
registerProcessor('voice-wasm',Voice);
