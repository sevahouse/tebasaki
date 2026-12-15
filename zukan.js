"use strict";
const $ = (sel, root=document) => root.querySelector(sel);
const all = (sel, root=document) => [...root.querySelectorAll(sel)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width:760px)");
const colors = ["#ff7367","#1bbd95","#569cf0","#fc9b32","#f377a0","#a17be7"];

function sprinkle(){
  const deco = $(".sprinkles");
  const pieces = mobile.matches ?
    [[7,21,0,21],[86,30,1,-18],[17,5,3,58],[79,4,5,-33],[47,51,1,18],[9,74,2,-26],[90,68,0,43],[38,88,4,43],[73,84,5,22],[2,61,3,-8],[55,6,1,48]] :
    [[2,56,0,34],[9,72,2,-37],[24,21,1,24],[42,3,3,37],[57,4,1,-41],[72,18,0,33],[97,46,5,15],[87,74,1,42],[95,65,3,49],[36,82,4,-35],[63,88,2,39],[4,29,4,-35],[67,61,1,39],[31,61,0,-51],[20,77,3,47]];
  const shapes = mobile.matches ?
    [["star",4,32,3,7,-17],["star",88,18,2,6,14],["note",15,69,4,6,-16],["note",82,72,1,7,17],["star",47,61,0,5,14]] :
    [["star",27,8,4,3.3,-14],["note",69,27,2,3,17],["star",90,21,0,3.3,17],["note",6,60,1,3.4,-16],["star",28,71,3,3.8,13],["star",92,72,4,3.3,17],["note",65,69,0,2.7,-10],["star",13,80,2,2,-9]];
  deco.innerHTML = pieces.map(([x,y,c,r])=>'<i style="left:'+x+'%;top:'+y+'%;color:'+colors[c]+';transform:rotate('+r+'deg)"></i>').join("")+
    shapes.map(([k,x,y,c,w,r])=>'<svg viewBox="0 0 48 48" style="left:'+x+'%;top:'+y+'%;color:'+colors[c]+';width:'+w+'%;transform:rotate('+r+'deg)"><use href="#'+k+'"/></svg>').join("");
}
sprinkle();
mobile.addEventListener("change",sprinkle);

const menu=$(".menu");
function openMenu(value){
  $("nav").classList.toggle("open",value);
  menu.setAttribute("aria-expanded",String(value));
}
document.addEventListener("click",e=>openMenu(menu.contains(e.target)&&!$("nav").classList.contains("open")));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&$("nav").classList.contains("open")) {openMenu(false);menu.focus()}
});

const sounds=all(".sound");
const clips={
  bingo:new Audio("bingo.mp3"),
  reach:new Audio("reach.mp3"),
  whistle:new Audio("whistle.mp3"),
  horn:new Audio("horn.mp3")
};
for(const clip of Object.values(clips))clip.preload="auto";
let enabled=false, audio, activeClip=null;
function stopClips(){
  if(activeClip)activeClip.pause();
  activeClip=null;
}
function cue(key,el,automatic=false){
  if(!enabled||document.hidden)return;
  const clip=clips[key];
  if(automatic&&activeClip&&!activeClip.paused&&!activeClip.ended)return;
  stopClips();
  activeClip=clip;
  clip.currentTime=0;
  clip.play().catch(err=>{
    if(err.name!=="AbortError"&&!automatic&&enabled&&activeClip===clip){
      say(el,"音を再生できませんでした");
    }
  });
}
function hush(){
  stopClips();
  if(audio?.state==="running") audio.suspend();
}
sounds.forEach(control=>control.addEventListener("click",()=>{
  enabled=!enabled;
  sounds.forEach(sound=>{
    sound.setAttribute("aria-pressed",String(enabled));
    $("span",sound).textContent=enabled?"音あり":"音なし";
  });
  if(!enabled) hush();
  else if(audio) audio.resume();
}));
function tone(start,end,duration=.14){
  if(!enabled||!window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==="suspended")audio.resume();
  const t=audio.currentTime, osc=audio.createOscillator(), gain=audio.createGain();
  osc.frequency.setValueAtTime(start,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(.001,t);
  gain.gain.exponentialRampToValueAtTime(.08,t+.015);
  gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();osc.stop(t+duration+.01);
}
const bingoPreload = new Image();
bingoPreload.src="img/BINGO_TEVA_CENTER.png";
function animate(el,frames,time=530,delay=0){
  if(!reduced.matches&&el.animate)el.animate(frames,{duration:time,delay,easing:"ease-in-out"});
}
function say(el,message,time=1450){
  $(".pop",el)?.remove();
  const pop=document.createElement("span");
  pop.className="pop";pop.textContent=message;
  el.append(pop);
  setTimeout(()=>pop.remove(),time);
}
function burst(el){
  if(reduced.matches)return;
  for(let i=0;i<18;i++){
    const dot=document.createElement("i");
    dot.style.cssText="position:absolute;left:50%;top:46%;width:3%;height:6%;pointer-events:none;background:"+colors[i%6]+";border-radius:20%";
    el.append(dot);
    const angle=i*2.4, distance=el.offsetWidth*(.32+Math.random()*.24);
    const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance;
    animate(dot,[{opacity:0},{opacity:1,transform:"translate("+x+"px,"+y+"px) rotate(140deg)"},{opacity:0,transform:"translate("+x+"px,"+(y+55)+"px) rotate(290deg)"}],730);
    setTimeout(()=>dot.remove(),780);
  }
}
const hop=[{transform:"none"},{transform:"translateY(-11%) rotate(-10deg)"},{transform:"rotate(5deg)"},{transform:"none"}];
all(".mascot").forEach(el=>el.onclick=()=>{
  animate($("img",el),hop);say(el,el.dataset.say);burst(el);
  if(el.classList.contains("blue"))cue("bingo",el);
  else tone(650,1300);
});

const pages=all("article"),tabs=all(".index a"),play=$(".play"),dismiss=$(".dismiss"),statusLine=$(".sr");
const labels=["目立ってみる","ビンゴ！","いっしょに遊ぶ","みんなを呼ぶ","リーチ！","パリピ"];
let current=0,reachTimer,restoreTimer;
function clearStage(){
  stopClips();
  clearInterval(reachTimer);clearTimeout(restoreTimer);
  all(".art .extra,.art .pop,.art .scratch").forEach(el=>el.remove());
  $("#blue .art img").src="img/MainTevaBlue.png";
  statusLine.textContent="";
}
function showPage(index){
  clearStage();
  current=(index+pages.length)%pages.length;
  pages.forEach((page,n)=>{
    page.hidden=n!==current;
    if(n===current)tabs[n].setAttribute("aria-current","page");
    else tabs[n].removeAttribute("aria-current");
  });
  const page=pages[current];
  $(".pager span").innerHTML='<span class="sr">'+$("h2",page).textContent+' </span>0'+(current+1)+' / 06';
  play.textContent=labels[current];
  dismiss.hidden=page.id!=="reach";
  animate($(".art",page),[{opacity:.65,transform:"translateY(10px) rotate(-4deg)"},{opacity:1,transform:"none"}],300);
}
function pageLink(){
  const selected=pages.findIndex(p=>"#"+p.id===location.hash);
  if(selected<0)return;
  showPage(selected);
  $("#friends").scrollIntoView({behavior:"instant"});
}
function goTo(index){
  showPage(index);
  try {history.replaceState(null,"","#"+pages[current].id)} catch {}
  const box=$(".paper").getBoundingClientRect();
  if(box.top<0||box.top>innerHeight*.34)$(".paper").scrollIntoView({block:"start"});
}
tabs.forEach((tab,i)=>tab.onclick=e=>{e.preventDefault();goTo(i)});
all(".pager button").forEach((b,i)=>b.onclick=()=>goTo(current+(i?1:-1)));
all(".caller,.parade").forEach(el=>el.onclick=e=>{
  e.preventDefault();
  showPage(pages.findIndex(p=>"#"+p.id===el.hash));
  if(el.hash==="#reach")cue("reach",$("#reach .art button"));
  try {history.pushState(null,"",el.hash)} catch {}
  $("#friends").scrollIntoView();
});
showPage(0);
pageLink();
window.addEventListener("hashchange",pageLink);
function reach(el){
  const extras=all(".extra",el);
  const extra=extras.length<12?$("img",el).cloneNode():extras[0];
  extra.className="extra";
  extra.alt="";
  const places=[[0,64],[72,65],[8,26],[62,8],[30,73],[50,61],[30,4],[73,34],[4,48],[25,40],[45,24],[43,74]];
  const n=extras.length%places.length;
  if(extras.length<12){
    extra.style.left=places[n][0]+"%";extra.style.top=places[n][1]+"%";el.append(extra);
  }else animate(extra,hop);
  const total=all("img",el).length;
  say(el,"リーチ！");cue("reach",el);
  statusLine.textContent=total+"匹のリーチてば";
  clearInterval(reachTimer);
  reachTimer=setInterval(()=>{
    const r=el.getBoundingClientRect();
    if(document.hidden||r.bottom<=0||r.top>=innerHeight||pages[current].id!=="reach")return;
    cue("reach",el,true);
    if(reduced.matches)return;
    say(el,"リーチ！");animate(all("img",el)[Math.floor(Math.random()*total)],hop);
  },3000);
}
dismiss.onclick=()=>{
  clearStage();
  const el=$("#reach .art button");
  cue("whistle",el);
  say(el,"かいさーん！");animate($("img",el),hop);
  statusLine.textContent="集まったリーチてばが解散しました";
};
function dj(el){
  say(el,"プワーーン！",1850);
  cue("horn",el);
  burst(el);
  animate(el,[0,-5,3,-4,3,-4,0].map(d=>({transform:"rotate("+d+"deg)"})),1690);
  if(reduced.matches)return;
  $(".scratch",el)?.remove();
  const disk=document.createElement("span");
  disk.className="scratch";
  el.append(disk);
  animate(disk,[0,65,-50,50,0].map(deg=>({transform:"scaleY(.42) rotate("+deg+"deg)"})),1600);
  setTimeout(()=>disk.remove(),1610);
}
function perform(){
  const page=pages[current],el=$("button",page),img=$("img",el);
  switch(page.id){
    case "reach":reach(el);break;
    case "dj":dj(el);break;
    case "blue":
      clearTimeout(restoreTimer);
      img.src="img/BINGO_TEVA_CENTER.png";
      restoreTimer=setTimeout(()=>img.src="img/MainTevaBlue.png",1800);
      say(el,"ビンゴ！");cue("bingo",el);burst(el);animate(img,hop);break;
    case "pink":{
      $(".extra",el)?.remove();
      const buddy=new Image();buddy.src="img/MainTevaBlue.png";buddy.className="extra";buddy.alt="";
      buddy.style.cssText="width:46%;height:56%;top:0;left:0";el.append(buddy);
      animate(buddy,hop,600);animate(img,hop,600,220);tone(640,1150);
      setTimeout(()=>buddy.remove(),1800);break;
    }
    case "chibi":
      all("img",el).forEach((img,i)=>animate(img,hop,570,i*170));tone(550,1500);say(el,"なになに？");break;
    default:
      animate(img,[{scale:1},{scale:1.28,rotate:"-8deg"},{scale:1.2,rotate:"7deg"},{scale:1}],1100);
      burst(el);say(el,"じゃーん！");tone(410,850);
  }
}
play.onclick=perform;
all(".art button").forEach(b=>b.onclick=perform);
window.addEventListener("pagehide",stopClips);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopClips()});
const shots=all(".shots button"),figures=all(".album figure");
function scene(n){
  figures.forEach((fig,i)=>{
    fig.hidden=i!==n;shots[i].setAttribute("aria-pressed",String(i===n));
  });
}
shots.forEach((btn,i)=>btn.onclick=()=>scene(i));
scene(0);
