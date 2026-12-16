const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=q('.menu')
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}})
const sky=q('.skybits')
if(sky){
const colors=['#ffe144','#ff7976','#fff','#2bbba8','#ff9f44','#ed75a0']
const bits=[[6,48,0,0],[18,10,1,1],[25,20,0,0],[33,12,2,2],[61,17,5,1],[71,10,2,0],[94,52,3,1],[95,10,0,0],[76,54,1,0],[27,62,5,1],[10,68,2,0],[37,80,4,1],[55,79,2,0],[72,74,5,2],[90,75,0,0],[69,26,3,1],[4,30,5,2],[46,86,1,2],[82,9,1,2],[22,72,3,2],[63,85,3,1],[53,12,4,1]]
for(const [x,y,c,t] of bits){
const el=document.createElement('span');el.className='bit '+['star','dash','dot'][t]
el.style.cssText='left:'+x+'%;top:'+y+'%;--c:'+colors[c]+';--a:'+(x*77%105-52)+'deg;--w:clamp(6px,'+([2.1,.55,.85][t])+'vw,'+[35,9,14][t]+'px)'
if(!t)el.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z"/></svg>'
sky.append(el)
}}
all('.bird').forEach(b=>{
let n=0,t;const lines=b.dataset.say.split('|')
b.onclick=()=>{clearTimeout(t);b.classList.remove('talking');void b.offsetWidth;b.classList.add('talking');b.querySelector('span').textContent=lines[n++%lines.length];t=setTimeout(()=>b.querySelector('span').textContent='',2100)}
})
if(q('#check')){
const boxes=all('.checks input'),key=q('.checks').dataset.storageKey||'teba-guide-v1',count=q('#count')
function update(){count.textContent=boxes.filter(el=>el.checked).length+' / '+boxes.length+' 完了'
try{localStorage.setItem(key,JSON.stringify(boxes.map(el=>el.checked)))}catch{q('#storage').textContent='この環境では、チェックはページを閉じると消えます。'}}
try{const data=JSON.parse(localStorage.getItem(key)||'[]');boxes.forEach((el,i)=>el.checked=!!data[i])}catch{}
boxes.forEach(el=>el.onchange=update);update()
q('#reset').onclick=()=>{boxes.forEach(el=>el.checked=false);update()}
}
if(q('#print')){
q('#print').onclick=()=>window.print()
q('#copy').onclick=async()=>{const result=q('#result'),url=location.href
try{if(location.protocol==='file:')throw Error();await navigator.clipboard.writeText(url);result.textContent='リンクをコピーしました。'}catch{if(location.protocol==='file:'){result.textContent='リンクのコピーはWeb版でご利用ください。';return}
result.textContent='このリンクをコピーしてください。';const input=document.createElement('input');input.readOnly=true;input.value=url;result.append(input);input.select()}}
}
if(q('#mode')){
 const mode=q('#mode'),panel=q('#panel'),selector=q('#scene'),cards=all('.cue')
 const label=mode.innerHTML
 let active=false,index=0
 function renderScene(){
  cards.forEach((el,i)=>el.hidden=active&&index!==i)
  mode.setAttribute('aria-pressed',String(active))
  mode.innerHTML=active?'全文を読む':label
  panel.hidden=!active
  selector.selectedIndex=index
  q('#position').textContent=(index+1)+' / '+cards.length
  q('#prev').disabled=index===0
  q('#next').disabled=index===cards.length-1
  document.body.classList.toggle('onstage',active)
  q('.reader').scrollIntoView({block:'start',behavior:'instant'})
 }
 mode.onclick=()=>{active=!active;renderScene()}
 selector.onchange=()=>{index=selector.selectedIndex;renderScene()}
 q('#next').onclick=()=>{index=Math.min(index+1,cards.length-1);renderScene()}
 q('#prev').onclick=()=>{index=Math.max(index-1,0);renderScene()}
}

// Guide: exact single-card bingo probabilities for 0–75 draws (12 lines, free center).
// Cards are treated as independent for the order-statistic estimate. Shared draws
// can correlate cards, so this is an approximation, not a guaranteed duration.
if(q('#bingo-sim')){
 const bingoCDF=[0.0,0.0,0.0,0.0,3.290962e-06,1.6918327e-05,5.2145528e-05,0.000124917509,0.00025632246,0.000473048033,0.000807826099,0.001299857764,0.001995207722,0.002947154319,0.004216478759,0.005871674016,0.007989051072,0.010652717489,0.01395440096,0.017993088793,0.022874453346,0.028710033564,0.035616144282,0.04371248803,0.05312044905,0.063961056269,0.076352611271,0.090407988876,0.106231631854,0.123916277235,0.143539469488,0.165159934827,0.188813910559,0.214511542708,0.24223348313,0.271927832772,0.303507589307,0.336848763647,0.371789329568,0.408129162387,0.445631105504,0.484023276584,0.523002688107,0.562240209982,0.601386845706,0.640081229761,0.677958184709,0.714658104989,0.749836864358,0.783175879874,0.814391912091,0.843246143989,0.869552065179,0.893181697843,0.914069740454,0.932215277049,0.94768080432,0.96058846421,0.97111353156,0.979475387019,0.98592639395,0.990739280574,0.994193788212,0.996563464786,0.998103540384,0.999040800737,0.999566260312,0.999831221331,0.999946989915,0.999988120752,0.999998609453,1.0,1.0,1.0,1.0,1.0]
 const people=q('#sim-people'),prizes=q('#sim-prizes'),pace=q('#sim-pace'),gift=q('#sim-gift')
 // Binomial upper tail P(at least k bingo cards), using weights around the mode
 // to avoid underflow with larger groups.
 function atLeast(n,k,p){
  if(p<=0)return 0;if(p>=1)return 1
  const mode=Math.floor((n+1)*p);let total=1,hit=mode>=k?1:0,w=1
  for(let i=mode;i>0;i--){w*=i/(n-i+1)*(1-p)/p;total+=w;if(i-1>=k)hit+=w}
  w=1
  for(let i=mode;i<n;i++){w*=(n-i)/(i+1)*p/(1-p);total+=w;if(i+1>=k)hit+=w}
  return hit/total
 }
 function estimateDraws(n,k){
  let lo=4,hi=75
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(atLeast(n,k,bingoCDF[mid])>=.5)hi=mid;else lo=mid+1}
  return lo
 }
 function renderEstimate(){
  const n=people.valueAsNumber,k=prizes.valueAsNumber,total=q('#sim-total'),detail=q('#sim-breakdown')
  prizes.max=Number.isInteger(n)&&n>=1&&n<=1000?n:1000
  if(!Number.isInteger(n)||n<1||n>1000||!Number.isInteger(k)||k<1||k>n){
   total.textContent='人数と景品数を確認';detail.textContent='参加人数は1〜1000人、景品数は1個以上・参加人数以下で入力してください。';return
  }
  const draws=estimateDraws(n,k),drawSeconds=draws*Number(pace.value),giftSeconds=k*Number(gift.value)
  total.textContent='約'+Math.ceil((drawSeconds+giftSeconds)/60)+'分'
  detail.textContent='抽選 約'+draws+'回（約'+Math.ceil(drawSeconds/60)+'分）／ 景品選び・贈呈など 約'+Math.ceil(giftSeconds/60)+'分'
 }
 for(const el of [people,prizes,pace,gift])el.addEventListener('input',renderEstimate)
 renderEstimate()
}
