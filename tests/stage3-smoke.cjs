/* Test the actual main.js in a lightweight, deterministic DOM/media double.
 * This checks state logic; it does not replace a browser integration test. */
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
function element() {
  const attrs = new Map(), classes = new Set(), listeners = new Map();
  return {
    attrs, classes, hidden: false, textContent: "", offset: 0, style: { values: {}, setProperty(k,v){this.values[k]=v;} },
    classList: { add(v){classes.add(v)}, remove(v){classes.delete(v)}, contains(v){return classes.has(v)}, toggle(v,on){if(on)classes.add(v);else classes.delete(v);} },
    setAttribute(k,v){attrs.set(k,String(v))}, getAttribute(k){return attrs.has(k)?attrs.get(k):null}, removeAttribute(k){attrs.delete(k)},
    addEventListener(k,fn){let list=listeners.get(k)||[];list.push(fn);listeners.set(k,list)},
    emit(k,e={}){return Promise.all((listeners.get(k)||[]).map(fn=>fn({target:this,preventDefault(){},...e})))},
    querySelector(){return null}, contains(o){return o===this}, focus(){doc.activeElement=this},
    getBoundingClientRect(){return {top:this.offset-win.scrollY,bottom:this.offset+800-win.scrollY,height:80}}
  }
}
const root=element(), body=element(), nav=element(), header=element(), toggle=element(), navText=element(), film=element(), play=element(), playLabel=element(), status=element(), floating=element();
const sections=["home","about","signature","menu","cocktails","events","vip","private-dining","gallery","testimonials","reservations","inquiries","contact","footer"].map((id,i)=>Object.assign(element(),{id,offset:80+i*900}));
const hero=sections[0];
const linkIds=["home","about","menu","events","vip","gallery","contact","reservations"];
const links=linkIds.map(id=>Object.assign(element(),{hash:"#"+id,closest(){return this}}));
const navChildren=links.slice(0,7);
nav.contains=o=>o===nav||navChildren.includes(o);
nav.querySelector=()=>links[0];
header.contains=o=>o===header||o===toggle||o===nav||links.includes(o);
header.querySelector=s=>s===".nav-toggle"?toggle:s==="#site-nav"?nav:null;
toggle.querySelector=()=>navText;
hero.querySelector=s=>s==="[data-film-toggle]"?play:s==="[data-film-status]"?status:null;
play.querySelector=()=>playLabel;
const observers=[];
class Observer { constructor(fn){this.fn=fn;observers.push(this)} observe(o){this.observed=o} }
const media=Object.assign(element(), {matches:false});
const doc=Object.assign(element(), {
  readyState:"complete", activeElement:body, documentElement:root, body, hidden:false,
  querySelector(s){return s===".site-header"?header:s==="[data-floating-actions]"?floating: s.startsWith("#")?sections.find(o=>o.id===s.slice(1)):null},
  querySelectorAll(s){return s.includes("main > section")?sections:links},
  getElementById(id){return id==="hero-film"?film:sections.find(o=>o.id===id)},
});
root.scrollHeight=16000;
const win=Object.assign(element(),{Savor:{},matchMedia:()=>media,scrollY:0,innerHeight:800,requestAnimationFrame(fn){fn()},IntersectionObserver:Observer,ResizeObserver:Observer});
Object.assign(film,{paused:true,ended:false,currentTime:0,error:null,plays:0,
  play(){this.plays++;this.paused=false;this.emit("playing");return Promise.resolve()},
  pause(){this.paused=true;this.emit("pause")},load(){this.error=null;this.paused=true;},
});
vm.runInNewContext(fs.readFileSync("js/main.js","utf8"), {document:doc,window:win,IntersectionObserver:Observer,ResizeObserver:Observer,requestAnimationFrame:fn=>fn(),Node:class {},HTMLDialogElement:class {}});
(async()=>{
  assert.equal(film.plays,0,"no initial play");
  assert.equal(toggle.hidden,false); assert.equal(nav.hidden,true); assert.equal(toggle.getAttribute("aria-expanded"),"false");
  await toggle.emit("click");
  assert.equal(nav.hidden,false); assert.equal(toggle.getAttribute("aria-expanded"),"true"); assert.equal(navText.textContent,"Close menu");
  await doc.emit("keydown",{key:"Escape"});
  assert.equal(nav.hidden,true); assert.equal(doc.activeElement,toggle);
  await toggle.emit("click"); await header.emit("click",{target:links[2]});
  assert.equal(nav.hidden,true); assert.equal(doc.activeElement.id,"menu");
  media.matches=true; await media.emit("change");
  assert.equal(toggle.hidden,true); assert.equal(nav.hidden,false);
  assert.equal(root.style.values["--header-height"],"80px");
  assert.equal(links[0].getAttribute("aria-current"),"location");
  win.scrollY=sections[8].offset; await win.emit("scroll");
  assert.equal(links[5].getAttribute("aria-current"),"location"); assert.equal(links[0].getAttribute("aria-current"),null);
  win.scrollY=sections[7].offset; await win.emit("scroll");
  assert.equal(links[4].getAttribute("aria-current"),"location");
  assert.equal(play.hidden,false);
  await play.emit("click"); assert.equal(film.plays,1); assert.equal(film.paused,false); assert(hero.classes.has("is-film-visible")); assert.equal(playLabel.textContent,"Pause film");
  film.currentTime=4; await play.emit("click"); assert.equal(film.paused,true); assert.equal(playLabel.textContent,"Resume film");
  await play.emit("click"); assert.equal(film.plays,2);
  doc.hidden=true; await doc.emit("visibilitychange"); assert.equal(film.paused,true);
  doc.hidden=false; await play.emit("click"); film.ended=true; film.paused=true; await film.emit("ended");
  assert.equal(hero.classes.has("is-film-visible"),false); assert.equal(film.currentTime,0); assert.equal(playLabel.textContent,"Play the film");
  film.ended=false; film.play=()=>Promise.reject(Error("unsupported")); await play.emit("click");
  assert.match(status.textContent,/could not play/);
  console.log("PASS: mobile disclosure, Escape focus, anchor focus, desktop transition, scroll group highlighting, no autoplay, play/pause/resume, end reset and playback error.");
})().catch(e=>{console.error(e);process.exitCode=1;});
