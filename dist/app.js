const $=id=>document.getElementById(id), talk=t=>$('status').textContent=t;
const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const variations={
 robot:['Normal','Octava −1','Octava +1','Feedback'],
 mega:['Megáfono','Radio','BBD Chorus','Strobo'],
 voc:['Advanced','VP','Talk Box','Spell Toy'],
 harm:['Quinta','Tercera','Tercera arriba y cuarta abajo','Tercera y quinta'],
 space:['Reverb','Echo','Tempo Delay','Dub Echo']
};
const knobs=['volume','sens','pitch','formant','key','auto','balance','reverb'];
const values=Object.fromEntries(knobs.map(k=>[k,+$(k).dataset.initial]));
const fx={robot:false,mega:false,voc:false,harm:false,bypass:false};
const variant=Object.fromEntries(Object.keys(variations).map(k=>[k,0]));
const keyboard=new Map();
let scenes={};try{scenes=JSON.parse(localStorage.getItem('voice-scenes-v1')||'{}')||{};}catch{}
let ctx,node,gain,mic,live,demo,buffer,busy=false,monitor=false,store=false,activeScene=null,held=null,midi,port;
const sliders={},meters={},timer={};
const fxButton={};
function pressure(el,state){el.setAttribute('aria-pressed',String(!!state));}
function send(){
 if(!node)return;
 const notes=[...keyboard.values()].slice(-4);
 node.port.postMessage([
 values.sens===0?0:10**((values.sens-35)*.18/20), (values.volume/100)**1.6,
 values.pitch, values.formant,values.key,values.auto/100,values.balance/100,values.reverb/100,
 +fx.robot,+fx.mega,+fx.voc,+fx.harm,+fx.bypass,variant.robot,variant.mega,variant.voc,variant.harm,variant.space,
 Math.min(240,Math.max(40,+$('bpm').value||120)),notes.length,...Array.from({length:4},(_,i)=>notes[i]??0)
 ]);
}
function valueOut(k,n){return k==='key'?names[n]:k==='pitch'?(n>0?'+':'')+n+' st':k==='formant'?(n>0?'+':'')+n:n+'%';}
function refresh(){
 for(const k of knobs){
  const n=values[k],input=sliders[k];
  input.value=n;input.setAttribute('aria-valuetext',valueOut(k,n));meters[k].value=valueOut(k,n);
  if(input.closest('.knob-area'))input.closest('.knob-area').style.setProperty('--rotation',(-138+276*n/(+input.max))+'deg');
 }
 for(const [k,b] of Object.entries(fxButton))pressure(b,fx[k]);
 const bank=+$('bank').value;
 document.querySelectorAll('[data-scene]').forEach(b=>{const i=bank+(+b.dataset.scene);
   b.setAttribute('aria-label','Memoria '+(i+1));b.title=scenes[i]?'Escena '+(i+1)+' guardada':'Memoria '+(i+1)+' vacía';pressure(b,activeScene===i);});
 pressure($('manual'),activeScene===null);
 pressure($('store'),store);
 $('mode').value=(activeScene===null?'MANUAL':'ESCENA '+(activeScene+1))+' · '+(fx.bypass?'BYPASS':'TONALIDAD '+names[values.key]);
 send();
}
for(const k of knobs){
 const slot=$(k), label=document.createElement('label');label.textContent=slot.dataset.name;label.htmlFor=k+'-range';slot.prepend(label);
 const input=document.createElement('input');input.type='range';input.id=label.htmlFor;input.min=slot.dataset.min||0;input.max=slot.dataset.max;input.step=1;
 if(slot.hasAttribute('data-knob')){
  const wrap=document.createElement('span'),dial=document.createElement('span');wrap.className='knob-area';dial.className='dial';dial.setAttribute('aria-hidden','true');wrap.append(dial,input);slot.append(wrap);
  let start;
  input.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();input.focus();input.setPointerCapture(e.pointerId);start=[e.clientY,values[k]];};
  input.onpointermove=e=>{if(!start)return;const n=Math.round(Math.min(+input.max,Math.max(+input.min,start[1]+(start[0]-e.clientY)*(+input.max)/130)));if(values[k]!==n){input.value=n;input.dispatchEvent(new Event('input'));}};
  input.onpointerup=input.onpointercancel=input.onlostpointercapture=()=>{start=null;};
  input.ondblclick=()=>{input.value=slot.dataset.initial;input.dispatchEvent(new Event('input'));};
 }else{slot.insertBefore(input,slot.lastElementChild);}
 const o=document.createElement('output');o.htmlFor=input.id;slot.append(o);meters[k]=o;sliders[k]=input;
 input.oninput=()=>{values[k]=+input.value;activeScene=null;refresh();};
}
function refreshVariation(){
 const k=$('target').value;
 $('variation').replaceChildren(...variations[k].map((n,i)=>new Option((i+1)+' · '+n,i)));
 $('variation').value=variant[k];
}
function setVariation(k,i){variant[k]=i;$('target').value=k;activeScene=null;refreshVariation();refresh();talk(variations[k][i]+' seleccionada.');}
$('variation').onchange=()=>setVariation($('target').value,+$('variation').value);
$('target').onchange=refreshVariation;$('bpm').onchange=send;$('bank').onchange=refresh;
for(const b of document.querySelectorAll('[data-fx]')){
 const k=b.dataset.fx;fxButton[k]=b;
 b.onpointerdown=()=>{held={k,used:false};};
 window.addEventListener('pointerup',()=>{if(held?.k===k)setTimeout(()=>{if(held?.k===k)held=null;},0);});
 window.addEventListener('pointercancel',()=>{if(held?.k===k)held=null;});
 b.onclick=()=>{if(held?.used)return;
  if(k!=='bypass')$('target').value=k;else $('target').value='space';
  fx[k]=!fx[k];activeScene=null;refreshVariation();refresh();};
}
$('manual').onclick=()=>{activeScene=null;refresh();};
$('manual').onpointerdown=()=>{held={k:'manual',used:false};};
window.addEventListener('pointerup',()=>{if(held?.k==='manual')setTimeout(()=>{if(held?.k==='manual')held=null;},0);});
$('store').onclick=()=>{store=!store;refresh();if(store)talk('Pulsa una memoria para guardar los controles actuales.');};
function slotNo(b){return (held?.k==='manual'?4:+$('bank').value)+(+b.dataset.scene);}
function save(i){
 scenes[i]={values:{...values},fx:{...fx},variant:{...variant},bpm:+$('bpm').value};
 try{localStorage.setItem('voice-scenes-v1',JSON.stringify(scenes));talk('Escena '+(i+1)+' guardada en este navegador.');}
 catch{talk('Escena '+(i+1)+' guardada solo hasta cerrar la pestaña.');}
 activeScene=i;store=false;refresh();
}
for(const b of document.querySelectorAll('[data-scene]')){
 let long=false;
 b.onpointerdown=()=>{long=false;const i=slotNo(b);if(!held||held.k==='manual')timer[i]=setTimeout(()=>{long=true;if(held)held.used=true;save(i);},630);};
 const cancel=()=>{for(const t of Object.values(timer))clearTimeout(t);};
 b.onpointerup=b.onpointerleave=b.onpointercancel=cancel;
 b.onclick=e=>{
  cancel();if(long){long=false;return;}
  if(held&&held.k!=='manual'){held.used=true;setVariation(held.k==='bypass'?'space':held.k,+b.dataset.scene);return;}
  if(e.altKey){setVariation($('target').value,+b.dataset.scene);return;}
  const i=slotNo(b);if(held)held.used=true;
  if(store||e.shiftKey){save(i);return;}
  const x=scenes[i];if(!x){talk('Memoria '+(i+1)+' vacía. Usa el botón Guardar o mantén pulsada la memoria.');return;}
  for(const k of knobs){if(k!=='sens'&&k!=='volume')values[k]=x.values[k]??values[k];}
  Object.assign(fx,x.fx);Object.assign(variant,x.variant);$('bpm').value=x.bpm||120;
  activeScene=i;refreshVariation();refresh();talk('Escena '+(i+1)+' cargada.');
 };
}
function volume(){if(!gain)return;gain.gain.setTargetAtTime((monitor?1:0)*.78,ctx.currentTime,.018);}
function setMonitor(on){monitor=on;pressure($('monitor'),on);$('monitor').textContent=on?'Monitoreo activo':'Monitoreo apagado';volume();}
$('monitor').onclick=()=>{if(!node){talk('Activa el micrófono o la demo primero.');return;}setMonitor(!monitor);};
const wasm=fetch('./voice.wasm').then(async r=>{if(!r.ok)throw Error('No se pudo cargar WASM');return WebAssembly.compile(await r.arrayBuffer());});
wasm.then(()=>talk('Motor WASM listo. Activa el micrófono o escucha la demo.'),e=>talk(e.message));
async function engine(){
 if(ctx&&node){await ctx.resume();return;}
 if(!window.AudioContext)throw Error('Este navegador no ofrece AudioWorklet.');
 ctx=new AudioContext({latencyHint:'interactive'});await ctx.resume();
 try{
  await ctx.audioWorklet.addModule('./voice-worklet.js');const module=await wasm;
  node=new AudioWorkletNode(ctx,'voice-wasm',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit',processorOptions:{module}});
  gain=ctx.createGain();gain.gain.value=0;node.connect(gain).connect(ctx.destination);
  node.port.onmessage=({data})=>{$('peak').classList.toggle('lit',data.peak>=.86);$('meter').value=Math.min(data.peak,1);};
  node.onprocessorerror=()=>{setMonitor(false);talk('Error de audio. Recarga para reiniciar el motor.');};send();volume();
 }catch(e){void ctx.close();ctx=null;node=null;gain=null;throw e;}
}
function stopMic(){
 live?.disconnect();mic?.getTracks().forEach(t=>t.stop());mic=null;live=null;$('mic').textContent='Activar micrófono';
}
function stopDemo(){if(demo){demo.stop();demo.disconnect();demo=null;}$('demo').textContent='Probar voz demo';}
async function selectMic(id){
 if(busy)return;busy=true;
 let stream;
 try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Usa HTTPS o localhost.');
   await engine();
   stream=await navigator.mediaDevices.getUserMedia({audio:{...(id?{deviceId:{exact:id}}:{}),channelCount:{ideal:1},autoGainControl:false,echoCancellation:false,noiseSuppression:false},video:false});
   setMonitor(false);stopDemo();stopMic();mic=stream;
   const t=stream.getAudioTracks()[0];live=ctx.createMediaStreamSource(stream);live.connect(node);
   t.addEventListener('ended',()=>{if(stream===mic){stopMic();setMonitor(false);talk('La entrada de micrófono se desconectó.');}});
   const devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput');
   $('source').replaceChildren(new Option('Predeterminada',''),...devices.map((d,i)=>new Option(d.label||'Entrada '+(i+1),d.deviceId)));
   $('source').value=t.getSettings().deviceId||id||'';
   $('mic').textContent='Desactivar micrófono';
   talk('Micrófono activo. Ponte audífonos antes de activar el monitoreo.');
 }catch(e){
  if(stream&&mic===stream)stopMic();else stream?.getTracks().forEach(t=>t.stop());
  talk('Micrófono: '+(e.name==='NotAllowedError'?'permiso denegado. Revísalo en el navegador.':e.message));
 }finally{busy=false;}
}
$('source').onchange=()=>{if(mic)void selectMic($('source').value);};
$('mic').onclick=()=>{if(mic&&!busy){stopMic();setMonitor(false);talk('Micrófono apagado.');}else void selectMic($('source').value);};
$('demo').onclick=async()=>{
 if(busy)return;
 if(demo){stopDemo();setMonitor(false);talk('Demo detenida.');return;}
 busy=true;
 try{
  await engine();
  if(!buffer){const r=await fetch('./demo.wav');if(!r.ok)throw Error('No se pudo cargar la demo');buffer=await ctx.decodeAudioData(await r.arrayBuffer());}
  stopMic();demo=ctx.createBufferSource();demo.buffer=buffer;demo.loop=true;demo.connect(node);demo.start();setMonitor(true);
  $('demo').textContent='Detener demo';talk('Voz demo sonando. Pulsa BYPASS para comparar.');
 }catch(e){talk('Demo: '+e.message);}finally{busy=false;}
};
function rescanMidi(){
 const old=$('midi-in').value,ports=[...midi.inputs.values()].filter(x=>x.state==='connected');
 $('midi-in').replaceChildren(new Option('Sin entrada',''),...ports.map(x=>new Option(x.name||x.id,x.id)));
 $('midi-in').disabled=!ports.length;$('midi-in').value=ports.some(p=>p.id===old)?old:(ports[0]?.id||'');
 bindMidi();talk(ports.length?'Entrada MIDI lista. Las notas controlan la afinación, el vocoder y las armonías.':'No hay dispositivos MIDI disponibles.');
}
function bindMidi(){
 if(port)port.onmidimessage=null;keyboard.clear();send();port=midi.inputs.get($('midi-in').value);
 if(port)port.onmidimessage=({data})=>{
  const [s,n,v]=data,type=s&240,key=(s&15)*128+n;
  if(type===144&&v>0){keyboard.delete(key);keyboard.set(key,n);}
  else if(type===128||(type===144&&!v))keyboard.delete(key);
  else if(type===176&&(n===120||n===123))keyboard.clear();else return;
  send();
 };
}
$('midi').onclick=async()=>{try{if(!navigator.requestMIDIAccess)throw Error('Prueba Chrome o Chromium de escritorio.');midi??=await navigator.requestMIDIAccess({sysex:false});midi.onstatechange=rescanMidi;rescanMidi();}catch(e){talk('MIDI: '+e.message);}};
$('midi-in').onchange=bindMidi;$('panic').onclick=()=>{keyboard.clear();send();talk('Notas MIDI liberadas.');};
window.addEventListener('pagehide',()=>{stopMic();stopDemo();setMonitor(false);});
refreshVariation();refresh();
