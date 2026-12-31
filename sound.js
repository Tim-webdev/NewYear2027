"use strict";
/* Sound made in code, timed to the picture. */
function score(ac){
 const master=ac.createDynamicsCompressor();master.connect(ac.destination);
 const r=rng(11),noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),n=noise.getChannelData(0);
 for(let i=0;i<n.length;i++)n[i]=r(-1,1);
 const t0=ac.currentTime+.05;
 const env=(t,peak,len,attack=.005)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(peak,t0+t+attack);g.gain.exponentialRampToValueAtTime(.0001,t0+t+len);g.connect(master);return g};
 const tone=(t,f,peak,len,attack,type="sine")=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(env(t,peak,len,attack));o.start(t0+t);o.stop(t0+t+len);return o};
 const hiss=(t,type,f,peak,len,attack)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=noise;s.loop=true;q.type=type;q.frequency.value=f;s.connect(q);q.connect(env(t,peak,len,attack));s.start(t0+t,r(0,1));s.stop(t0+t+len);return q};
 const bell=(t,f,g,len)=>{tone(t,f,g,len);tone(t,f*2.01,g*.4,len*.6)};
 const boom=(t,g)=>{const o=tone(t,110,g,1.1);o.frequency.exponentialRampToValueAtTime(34,t0+t+.6);hiss(t,"lowpass",700,g,1.5);
  for(let k=0;k<20;k++)hiss(t+r(.4,1.4),"highpass",2600,g*r(.08,.25),.035)};
 [523.25,587.33,659.25].forEach((f,i)=>{bell(i*1.2+.05,f,.25,1);boom(i*1.2+.4,.3)});
 hiss(2.4,"bandpass",900,.35,1.25,1.15).frequency.exponentialRampToValueAtTime(7000,t0+BURST);   // riser
 for(const s of shells)if(s.t>=BURST)boom(s.t,s.t===BURST?.9:r(.1,.25));
 [0,1,2,3].forEach(i=>bell(BURST+.6+i*.16,[523.25,659.25,783.99,1046.5][i],.14,1.6));
 [[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66],[261.63,329.63,392],[261.63,329.63,392]].forEach((chord,c)=>{
  const t=BURST+c*2.3;chord.forEach(f=>tone(t,f,.06,2.9,.4,"triangle"));
  tone(t,chord[0]/2,.12,2.3,.02);
  for(let k=0;k<8;k++)bell(t+k*.2875,chord[[0,1,2,1][k%4]]*(k>3?4:2),.055,.9)});
}
const button=document.getElementById("play");
let audio=null,started=null;
document.getElementById("stage").addEventListener("click",()=>{
 if(audio)audio.close().catch(()=>{});
 try{audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume();score(audio)}catch(e){audio=null}
 started=performance.now();button.hidden=true;
});
function frame(now){
 let t=10.4;                                   // poster before the first tap
 if(started!==null){t=Math.max(0,(now-started)/1000);
  if(t>=DUR){t=10+((t-DUR)%7);button.textContent="↻ Play again";button.hidden=false}}
 drawAt(t);requestAnimationFrame(frame);
}
if(!window.EXPORT)requestAnimationFrame(frame);
