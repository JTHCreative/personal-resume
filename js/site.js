{
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VIEWS=['who-i-am','how-i-work','where-ive-been','what-ive-done','what-i-use','get-in-touch'];

/* ═════════ 1. ANIMATION ═════════
   pose(t) works out the whole picture for any second t of the intro,
   like a flip-book page number. Change the times here to retime it. */
const END=7.6, C={x:500,y:470,r:360}, HID=800, PEEK=254;
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,k)=>a+(b-a)*k;
const out=x=>1-(1-x)**3, inout=x=>x<.5?4*x**3:1-(-2*x+2)**3/2, back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;
const seg=(t,a,b,e=inout)=>e(clamp((t-a)/(b-a)));
const thud=(t,a,amp)=>t<a?0:amp*Math.exp(-(t-a)*9)*Math.sin((t-a)*24);
const HOME={L:[330.1, 779.2],R:[677.3, 771.2]}; // where each hand grips the rim

function rise(t){ // how far below his final spot the character is
  if(t<2.75) return HID;
  let d=mix(HID,PEEK,seg(t,2.75,3.35,back));
  d=mix(d,PEEK+18,seg(t,4.02,4.18)); d=mix(d,120,seg(t,4.15,4.6,out));
  d=mix(d,165,seg(t,4.6,4.8)); d=mix(d,-26,seg(t,4.85,5.3,out)); return mix(d,0,seg(t,5.3,5.65));
}
function hand(t,s){ // s=-1 left, 1 right
  const t0=s<0?1.45:1.8, H=HOME[s<0?'L':'R'], home={x:H[0],y:H[1]}, up={x:home.x,y:690}, low={x:home.x+s*10,y:1010};
  if(t<t0+.75){ // reach up, feel around, slap down
    const k=seg(t,t0,t0+.4,back), w=Math.sin((t-t0)*17)*seg(t,t0+.3,t0+.4)*(1-seg(t,t0+.58,t0+.75)), d=seg(t,t0+.6,t0+.75,x=>x*x);
    return{open:1,x:mix(mix(low.x,up.x,k),home.x,d)+w*9,y:mix(mix(low.y,up.y,k),home.y-10,d),r:w*9+s*6};
  }
  const g={open:0,x:home.x,y:home.y,r:0,sc:1+thud(t,t0+.75,.28)};
  return g;
}
function pose(t){
  const slaps=thud(t,2.2,12)+thud(t,2.55,12)+thud(t,4.2,9)+thud(t,4.9,12);
  return{t,
    port:{o:seg(t,0,1.1,x=>x),y:mix(70,0,seg(t,0,1.5,out))+slaps,s:mix(.93,1,seg(t,0,1.5,out))},
    d:rise(t), L:hand(t,-1), R:hand(t,1),
    tilt:t<2.75?0:thud(t,3.3,5)+mix(0,-5,seg(t,4.15,4.35))+mix(0,9,seg(t,4.75,4.95))+mix(0,-4,seg(t,5.25,5.6))+Math.sin((t-5.75)*6.500)*2.500*seg(t,5.75,6)*(1-seg(t,6.9,7.2)),
    strain:(t>4.1&&t<5.12)?1:0,
    turn:3+mix(0,-3,seg(t,3.3,3.48))+mix(0,6,seg(t,3.56,3.78))+mix(0,-3,seg(t,3.84,4.02)), // look left, look right, face front before the strain
    brow:t>5.12?thud(t,5.15,-11):0,
    bar:seg(t,2.75,3.7,out), hi:seg(t,5.2,5.75,out), tips:seg(t,5.6,6.2,out)};
}
const tr=(id,v)=>$(id).setAttribute('transform',v), show=(id,v)=>$(id).style.display=v?'':'none';
const arms=[...$('arms').children];

/* The head turn. TURN holds the same outline points drawn from seven angles
   (0 far left, 3 front, 6 far right). face(v) slides every
   point between the two nearest angles, so 3.5 is halfway from front to slight right. */
const TURN=window.FACE_TURN;
const SHAPES=['sil','skin','hl','dl','dr','nose','bl','br','mouth','teeth','tongue'];
let shown=-1, now5={}, side='a';
const path=p=>{let d='M';for(let i=0;i<p.length;i++)d+=p[i].toFixed(1)+' ';return d+'Z'};
// Expressions: closed smile (sm) at all seven angles; the thinking face in two sets that share the front,
// so the raised eyebrow is always the far one (ta for turns to the left, tb for turns to the right)
function betweenX(a,v){const i=Math.min(a.length-2,Math.floor(v)),k=v-i;return k?a[i].map((x,j)=>x+(a[i+1][j]-x)*k):a[i]}
function between(name,v){const a=Math.min(5,Math.floor(v)),k=v-a,A=TURN[name][a],B=TURN[name][a+1];return k?A.map((x,i)=>x+(B[i]-x)*k):A}
function face(v){
  v=Math.max(0,Math.min(6,v)); if(Math.abs(v-shown)<.0015) return; shown=v;
  for(const n of SHAPES){const p=between(n,v);let d='M';for(let i=0;i<p.length;i++)d+=p[i].toFixed(1)+' ';d+='Z';$('m-'+n).setAttribute('d',d);if(n==='skin')$('m-clip').setAttribute('d',d);if(n==='sil')$('m-silc').setAttribute('d',d)}
  for(const [s,o] of [['l',-1],['r',1]]){ // faded sides of the haircut
    const q=between('f'+s,v).map(x=>+x.toFixed(1)),out=o<0?150:850,c=`M${q[0]} ${q[1]}C${q.slice(2,8)}`;
    $('f-'+s+'2').setAttribute('d',`${c}L${q[8]} ${q[9]}C${q.slice(10,16)}L${out} ${q[15]+9}V${q[1]-26}H${q[0]}Z`);
    $('f-'+s+'1').setAttribute('d',`${c}C${q.slice(16,22)}L${out} ${q[21]}V${q[1]-26}H${q[0]}Z`);
    const g=(id,y1,y2)=>{const e=$(id);e.setAttribute('x1',0);e.setAttribute('x2',0);e.setAttribute('y1',y1);e.setAttribute('y2',y2)};
    g('g'+s+'1',q[1]+2,q[21]);g('g'+s+'2',q[7]-2,q[15]);
  }
  $('m-sm').setAttribute('d',path(betweenX(TURN.sm,v)));
  if(v<2.97)side='a';else if(v>3.03)side='b';
  const tv=side==='a'?Math.min(v,3):Math.max(v,3)-3;
  for(const n of ['mouth','bl','br'])$(n==='mouth'?'m-tm':'m-t'+n).setAttribute('d',path(betweenX(TURN['t'+side+n],tv)));
  // Neck join: the front views have none, so the turned view's patch fades in only in the last moment of the turn (no sliding)
  let j=between('join',v),jo=1;
  if(v>3&&v<4){j=TURN.join[4];jo=clamp((v-3.88)/.12)}else if(v>1&&v<3){j=TURN.join[1];jo=clamp((1.12-v)/.12)}
  const h=between('shade',v);
  $('m-join').setAttribute('d','M'+j.join(' ')+'Z');$('m-join').style.opacity=jo;
  // the far ear's orange accent is hidden once the head is turned all the way
  $('m-dl').style.opacity=clamp(v/.7);$('m-dr').style.opacity=clamp((6-v)/.7);$('m-shade').setAttribute('d',`M${h[0]} ${h[1]}Q${h.slice(2,6).join(' ')}L${h.slice(6).join(' ')}Z`);
  const e=between('eyes',v),m=between('mouth',v);let top=1e9,l=1e9,r=-1e9;
  for(let i=0;i<m.length;i+=2){top=Math.min(top,m[i+1]);l=Math.min(l,m[i]);r=Math.max(r,m[i])}
  now5={e,mx:(l+r)/2,top};
  [['eyeL',0],['eyeR',8]].forEach(([id,o])=>[...$(id).children].forEach((c,i)=>['cx','cy','rx','ry'].forEach((n,j)=>c.setAttribute(n,e[o+i*4+j]))));
}
function arm(i,sx,sy,hx,hy,s){ // two-bone arm: shoulder → elbow → wrist
  const dx=hx-sx,dy=hy-sy,L=Math.hypot(dx,dy)||1,b=L/2*1.04,h=Math.sqrt(Math.max(0,b*b-L*L/4));
  let nx=-dy/L,ny=dx/L; if(nx*s<0){nx=-nx;ny=-ny}
  const ex=sx+dx/2+nx*h,ey=sy+dy/2+ny*h,fx=hx-ex,fy=hy-ey,F=Math.hypot(fx,fy)||1,ux=fx/F,uy=fy/F;
  const p=`M${sx} ${sy}Q${ex+nx*12} ${ey+ny*12} ${hx} ${hy}`,q=(a,b)=>`M${hx-ux*a} ${hy-uy*a}L${hx-ux*b} ${hy-uy*b}`;
  arms[i].setAttribute('d',p);arms[i+1].setAttribute('d',p);arms[i+2].setAttribute('d',q(34,-21));arms[i+3].setAttribute('d',q(24,-14));
}
function draw(p,live={}){
  const {breath=0,turn=3,gx=0,gy=0,blink=0,mouth=1,nod=0,ex={o:1,s:0,k:0},vis=-1}=live;
  face(turn);
  $('port').style.opacity=p.port.o;
  tr('port',`translate(500 ${470+p.port.y}) scale(${p.port.s}) translate(-500 -470)`);
  const y=p.d+breath;
  tr('torso',`translate(0 ${Math.max(y,-2)})`);
    tr('head',`translate(0 ${y+breath*.8+nod}) rotate(${p.tilt} 500 640)`);
  for(const [h,s,n,i] of [[p.L,-1,'L',0],[p.R,1,'R',5]]){
    const a=h.r*Math.PI/180, H=HOME[n];
    for(let q=0;q<5;q++)arms[i+q].style.display=h.open?'':'none';
    show('open'+n,h.open);show('grip'+n,!h.open);
    tr('open'+n,`translate(${h.x} ${h.y}) rotate(${h.r})`);
    tr('grip'+n,`translate(${h.x} ${h.y}) scale(${h.sc||1} ${h.sc?2-h.sc:1}) translate(${-H[0]} ${-H[1]})`);
  }
  const {e,mx,top}=now5, lx=gx*5, ly=gy*7, sq=Math.max(.13,1-blink);
  tr('eyeL',`translate(${lx} ${ly+e[1]}) scale(1 ${sq}) translate(0 ${-e[1]})`);
  tr('eyeR',`translate(${lx} ${ly+e[9]}) scale(1 ${sq}) translate(0 ${-e[9]})`);
  for(const id of ['eyeL','eyeR'])$(id).lastElementChild.style.opacity=clamp((sq-.35)*4);
  tr('m-nose',`translate(${lx*.6} ${ly*.6})`);
  show('eyes',!p.strain);show('strain',p.strain);show('grit',p.strain);show('smile',!p.strain);show('brows',!p.strain);show('m-sm',!p.strain);show('think',!p.strain);
  // Mood: o = open-mouth smile, s = closed smile, k = thinking. They cross-fade, so changes feel like a quick blink of expression.
  const talking=vis>=0&&!p.strain, set=turn>4.2||turn<1.8?'r':'f';
  show('vis',talking);$('smile').style.opacity=talking?0:ex.o;
  if(talking){
    for(const k of ['f','r'])for(let i=0;i<4;i++)show('v'+k+i,k===set&&i===vis);
    $('vis').style.opacity=ex.o;tr('vis',`translate(${mx+lx*.3} ${top+ly*.4}) scale(${turn<1.8?-1:1} 1)`);
  }$('m-sm').style.opacity=ex.s;$('think').style.opacity=ex.k;$('brows').style.opacity=1-ex.k;
  tr('m-sm',`translate(${lx*.3} ${ly*.4})`);tr('m-tm',`translate(${lx*.3} ${ly*.4-ex.k*0})`);
  tr('smile',`translate(${mx} ${top+ly*.4}) scale(${mix(.86,1,mouth)} ${mouth}) translate(${-mx} ${-top})`);
  tr('brows',`translate(0 ${p.brow+ly*.7})`);tr('tbrows',`translate(0 ${p.brow+ly*.7})`);
  const f=$('ask').style; f.opacity=clamp(p.bar*3); f.clipPath=p.bar<1?`inset(0 ${50*(1-p.bar)}% round 30px)`:''; f.transform=p.bar<1?`translateY(${18*(1-p.bar)}px)`:'';
  $('q').placeholder='Ask me anything!'.slice(0,Math.round(seg(p.t,3.2,4.1,x=>x)*16));
  $('hi').style.opacity=p.hi; $('hi').style.transform=p.hi<1?`translateY(${12*(1-p.hi)}px)`:'';
  $('tips').style.opacity=p.tips;
}

/* Idle life once he is up: breathing, blinking, eyes that follow the pointer, talking, waving */
let lip={at:0,lvl:2}, start=performance.now(), held=null, talkTill=0, blinkAt=0, waveAt=-99, aim={x:0,y:0}, aimAt=-99, eye={x:0,y:0}, head={v:3,s:0,to:3}, idle={at:0,x:0,y:0}, last=0, shine=0, thinking=false, thinkTill=0, mood={o:1,s:0,k:0}, pond=0, glow={x:.5,y:.4};
const now=()=>performance.now()/1000;
// Lip-sync without audio: hop between the drawn mouths at a speaking pace, closing briefly between "words"
function talkShape(n){
  if(n>lip.at){const word=Math.random()<.16;lip={at:n+(word?.16:.07+Math.random()*.07),lvl:word?0:[1,2,2,3,3,1,2,3][Math.random()*8|0]}}
  return lip.lvl;
}
function frame(){
  const n=now(), t=held??(performance.now()-start)/1000;
  if(!greeted&&held===null&&t>7.2&&t<9&&!document.body.classList.contains('talk')){greeted=true;hello()}
  let p=pose(Math.min(t,END));
  if(t>END){const w=n-waveAt; if(w<1.75){const q=pose(5.75+w);p.R=q.R;p.tilt=q.tilt;p.brow=q.brow}}
  const on=seg(t,5.6,6.4);
  if(n>blinkAt+.16) blinkAt=n+1.8+Math.random()*3;
  const bl=n>blinkAt?Math.sin((n-blinkAt)/.16*Math.PI):0;
  const typing=document.activeElement===$('q')&&$('q').value!=='', dt=Math.min(.05,n-last); last=n;
  // Where to look: the question being typed, then the pointer, then wander around by himself
  if(n>idle.at){const calm=n<talkTill+1||n<waveAt+2;idle={at:n+(calm?2:1.6+Math.random()*2.600),x:calm?0:[-1,-.7,-.35,0,0,.35,.7,1][Math.random()*8|0],y:calm?0:Math.random()*.9-.45}}
  const think=thinking||n<thinkTill;
  let to=typing?{x:0,y:1}:n<waveAt+1.8?{x:0,y:0}:n-aimAt<3.5?aim:idle;
  if(think) to={x:to.x,y:-.85}; // eyes drift up while he ponders
  // Settle on one of the seven drawn angles, with a little stickiness so he doesn't dither
  if(on>.5){const want=3+to.x*3.4;if(Math.abs(want-head.to)>.65){const next=Math.max(0,Math.min(6,Math.round(want)));if(Math.abs(next-head.to)>=1&&n>blinkAt)blinkAt=n;head.to=next}}else head.to=3;
  head.s+=((head.to-head.v)*95-head.s*17)*dt;head.v+=head.s*dt;
  if(t<5.7){head.v=p.turn;head.s=0}
  eye.x+=(to.x-eye.x)*.12; eye.y+=(to.y-eye.y)*.12;
  const say=n<talkTill&&!think;
  // Which face: thinking while the AI works, open mouth while talking, waving or in the intro, a closed smile otherwise
  const want=t<7.4?'o':think?'k':(say||n<waveAt+1.8)?'o':'s';
  for(const k of ['o','s','k'])mood[k]+=((k===want?1:0)-mood[k])*Math.min(1,dt*16);
  draw(p,{breath:Math.sin(n*1.9)*3.500*on,turn:head.v,gx:eye.x*on,gy:eye.y*on,blink:bl,nod:say?Math.sin(n*7)*3:0,mouth:1,ex:mood,vis:say?talkShape(n):-1});
  // Pondering pose: dissolves in while someone types a question or the AI works on it, out when he starts answering
  const typingNow=$('q').value!==''; // on from the first character until the box is empty again
  const pTo=t>5.6&&!still&&(typingNow||think)?1:0;pond+=(pTo-pond)*Math.min(1,dt*9);
  const pv=pond>.004;$('ponder').style.display=pv?'':'none';$('ponder').style.opacity=pond;
  for(const g of ['gripL','gripR'])$(g).style.opacity=1-pond;
  if(pv){
    const bL=Math.sin(n*2.3)*4, bR=Math.sin(n*2.3+2.4)*4; // brows bob out of step
    tr('pBrowL',`translate(0 ${bL.toFixed(1)}) rotate(${(Math.sin(n*1.7)*3).toFixed(2)} 532 478)`);
    tr('pBrowR',`translate(0 ${bR.toFixed(1)}) rotate(${(Math.sin(n*1.9+1)*3).toFixed(2)} 600 445)`);
    tr('pBody',`translate(${(Math.sin(n*.9)*4).toFixed(1)} ${(Math.sin(n*1.8)*2).toFixed(1)}) rotate(${(Math.sin(n*1.1)*1.6).toFixed(2)} 500 830)`);
  }
  shine+=((n-aimAt<3.5?Math.max(-1,Math.min(1,(glow.x-.5)*2)):Math.sin(n*.5)*.35)*26-shine)*.06;
  $('shine').setAttribute('transform',`rotate(${shine.toFixed(2)} 500 470)`);
  $('lamp').style.transform=`translate(${glow.x*innerWidth}px,${glow.y*innerHeight}px)`;
  requestAnimationFrame(frame);
}
function lookAt(cx,cy){
  const r=$('stage').getBoundingClientRect(),dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2),L=Math.hypot(dx,dy)||1,k=Math.min(1,L/220);
  aim={x:Math.max(-1,Math.min(1,dx/Math.max(260,r.width*.75))),y:dy/L*k};aimAt=performance.now()/1000;glow={x:cx/innerWidth,y:cy/innerHeight};
}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')lookAt(e.clientX,e.clientY)});
// Touch: press and hold anywhere (not on a control) and the avatar looks at your finger and follows it as you drag
{let hold=null,timer=0,eat=false;const T0=x=>x.touches[0];
 const quit=()=>{clearTimeout(timer);if(hold&&hold.on)document.documentElement.classList.remove('looking');hold=null};
 addEventListener('touchstart',e=>{quit();if(e.touches.length!==1||e.target.closest('a,button,input,textarea,#reel,.tl'))return;
   const t=T0(e);hold={x:t.clientX,y:t.clientY,on:false};
   timer=setTimeout(()=>{if(!hold)return;hold.on=true;eat=true;document.documentElement.classList.add('looking');navigator.vibrate?.(8);
     const go=()=>{if(!hold||!hold.on)return;lookAt(hold.x,hold.y);requestAnimationFrame(go)};go()},320)},{passive:true});
 addEventListener('touchmove',e=>{if(!hold)return;const t=T0(e);
   if(hold.on){e.preventDefault();hold.x=t.clientX;hold.y=t.clientY}            // holding: drag steers his gaze instead of scrolling
   else if(Math.hypot(t.clientX-hold.x,t.clientY-hold.y)>10)quit()},{passive:false});   // moved before the hold: it's a normal scroll
 addEventListener('touchend',quit);addEventListener('touchcancel',quit);
 addEventListener('contextmenu',e=>{if(hold&&hold.on)e.preventDefault()});
 addEventListener('click',e=>{if(eat){eat=false;e.preventDefault();e.stopPropagation()}},true);   // a hold isn't a tap
 addEventListener('touchstart',()=>{eat=false},{passive:true,capture:true});
}
const skip=()=>{start=Math.min(start,performance.now()-END*1000)};
function replay(){greeted=false;close();if(location.hash)history.replaceState(null,'',location.pathname+location.search);start=performance.now();scrollTo(0,0)}
$('replay').onclick=()=>still?0:replay();
{const R=[...$('roles').children];let i=0;setInterval(()=>{R[i].classList.replace('cur','out');const o=R[i];setTimeout(()=>o.classList.remove('out'),600);i=(i+1)%R.length;R[i].classList.add('cur')},2800)}
let bubT=0;
const phone=matchMedia('(max-width:700px)');
// On phones the bubble sits under the avatar, so the search bar and everything after it slide down to make room, then back up
function makeRoom(on){
  const f=$('ask');let px=0;
  if(on&&phone.matches){const b=$('bubble'),av=b.parentElement.getBoundingClientRect(),bottom=av.bottom-22+b.offsetHeight;px=Math.max(0,Math.round(bottom-(f.getBoundingClientRect().top-(parseFloat(f.style.marginTop)||0))+16))}
  f.style.marginTop=px?px+'px':'';
}
function byeBubble(){const b=$('bubble');clearTimeout(bubT);if(!b.classList.contains('on'))return;b.classList.add('off');b.classList.remove('on');setTimeout(()=>makeRoom(false),120);bubT=setTimeout(()=>b.classList.remove('off'),450)}
function hello(){ // pop the bubble, say it, then let it float away
  const b=$('bubble');clearTimeout(bubT);b.classList.remove('off');b.classList.add('on');makeRoom(true);talkTill=now()+2.8;
  bubT=setTimeout(byeBubble,6500);
}
$('stage').onclick=()=>hello();
$('q').addEventListener('input',byeBubble);
let greeted=false;
if(still||location.hash) skip();
window.intro={think:v=>{thinking=v},seek:t=>{held=t},play:replay,pose,draw}; // intro.seek(4.2) freezes on one moment
if(still){draw(pose(END),{turn:3,ex:{o:0,s:1,k:0}});$('replay').hidden=true}else frame();

/* ═════════ 2. AI ═════════
   The question goes to /api/ask (functions/api/ask.js), which keeps the Claude API key on
   the server and reads the facts from this page's <template> sections. The answer streams
   back as plain text, so it appears word by word. Returns null when this host has no
   AI endpoint (for example GitHub Pages), so the page shows the closest written section. */
const API='/api/ask';
let chat=[];
async function askAI(q,onText){
  let res;
  try{res=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:q,history:chat.slice(-6)})})}
  catch{return null} // offline or blocked
  const type=res.headers.get('content-type')||'';
  if(res.status===404||res.status===405||type.includes('text/html')) return null; // no AI endpoint on this host
  if(res.status===429){const e=new Error('rate limited');e.code='rate_limited';throw e}
  if(!res.ok||!res.body) throw new Error('AI request failed: '+res.status);
  const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();let text='';
  for(;;){const {value,done}=await reader.read();if(done)break;text+=value;onText(text)}
  if(!text.trim()) throw new Error('empty answer');
  chat.push({role:'user',content:q},{role:'assistant',content:text}); return text;
}
/* No AI available? Point to the closest written section instead. */
const nearest=q=>/contact|email|reach|touch|hire|call/i.test(q)?'get-in-touch':/project|portfolio|case stud|built|panel builder|proc control|config/i.test(q)?'what-ive-done':/tool|software|figma|adobe|use|stack|program/i.test(q)?'what-i-use':/how|design|process|approach|team|philosophy|bring/i.test(q)?'how-i-work':/evs|work|job|experience|where|school|degree|client|company|year/i.test(q)?'where-ive-been':'who-i-am';

/* ═════════ 3. PANEL ═════════ */
const panel=$('panel'); let turn=0;
/* What I've done: open a project "app". Its page zooms out of the icon and shrinks back into it on close */
const APPS={"panel-builder": {"title": "Routing panel builder", "when": "2022 to 2026", "at": "Technical Architect", "role": "Design & build · Cerebrum Designer", "blurb": "Lets operators create the layouts they want on the fly, turning a complicated multi-step process into a visual experience.", "img": "img/panel-builder.jpg", "pages": [{"k": "problem", "t": "Layouts locked behind an engineer", "x": "Changing a routing panel meant a multi-step configuration job that only an engineer could do. Operators were stuck with whatever layout they had been given, even when the show changed."}, {"k": "philosophy", "pr": "reduce", "t": "Make the job something you can see", "x": "Operators never wanted \u201cconfiguration\u201d. They wanted to put a source where their hand expects it. Reduce the job to exactly that, and the settings screens can disappear."}, {"k": "solution", "t": "A visual panel builder", "x": "Operators pick sources and destinations and place them on the panel directly, seeing the result as they go, with no settings screens in between."}, {"k": "solution", "t": "The result", "x": "Operators now create the layouts they want on the fly, without waiting for an engineer."}], "bg": "linear-gradient(150deg,#5b8cff,#2147c9)", "svg": "<rect x=\"4\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"10\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"16\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"4\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"10\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"16\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M6 19h12\"/>"}, "proc-control": {"title": "Proc Control", "when": "2022 to 2026", "at": "Technical Architect", "role": "UX, UI & build", "blurb": "Designed for different formats and platforms, and built from pinnable modules so each operator can assemble their own custom dashboard.", "img": "img/proc-control.jpg", "pages": [{"k": "problem", "t": "Every desk watches something different", "x": "Each operator keeps an eye on a different set of signals. A single fixed screen meant everyone scrolled past controls they never used to reach the few they needed."}, {"k": "problem", "t": "And it has to run everywhere", "x": "The same control had to work across different video formats and on different platforms, from a desk panel to a laptop. Building a separate screen for each combination would never keep up."}, {"k": "philosophy", "pr": "observe", "t": "Watch how each desk really works", "x": "Sitting with operators showed that nobody used the whole screen. Each person had their own handful of controls, so the interface should start from those, not from everything the system can do."}, {"k": "solution", "t": "Pinnable modules", "x": "I broke the interface into modules that operators pin where they want them. Everyone builds the dashboard they need from the same reliable blocks, and the layout adapts to the format and platform it runs on."}, {"k": "solution", "t": "The result", "x": "One interface that every operator can make their own, instead of a different build for each desk."}], "bg": "linear-gradient(150deg,#ffbf47,#e07a12)", "svg": "<path d=\"M6 4v16M12 4v16M18 4v16\"/><circle cx=\"6\" cy=\"14\" r=\"2.2\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"8\" r=\"2.2\" fill=\"currentColor\"/><circle cx=\"18\" cy=\"12\" r=\"2.2\" fill=\"currentColor\"/>"}, "config-guide": {"title": "System configuration guide", "when": "2022 to 2026", "at": "Technical Architect", "role": "UX, UI & build", "blurb": "A configuration tool that doubles as a helper, pointing the user in the right direction and offering a hand through each step.", "img": "img/config-guide.jpg", "pages": [{"k": "problem", "t": "A long list with no starting point", "x": "Configuring the system was a long list of settings with no sense of order. New users did not know where to start, and mistakes only showed up later, on air."}, {"k": "philosophy", "pr": "improve", "t": "Fix the spots where people get stuck", "x": "Supporting the tool after launch showed the same few places tripping people up, again and again. Each support call pointed at a step the interface should explain itself."}, {"k": "solution", "t": "A guide as well as a form", "x": "The tool points to the next step, explains what each setting does in plain words, and offers a hand at the points where people used to get stuck."}, {"k": "solution", "t": "The result", "x": "Configuration that new users can complete on their own, with fewer mistakes reaching the live show."}], "bg": "linear-gradient(150deg,#3fd6b4,#0e8a78)", "svg": "<path d=\"M5 6.5l1.6 1.6L9.5 5M12 6.8h7M5 12.5l1.6 1.6 2.9-3.1M12 12.8h7M12 18.8h7\"/><circle cx=\"7\" cy=\"18.8\" r=\"1.8\"/>"}},APPSTEP={problem:'The problem',philosophy:'The principle',solution:'The solution'};
{const dlg=$('appsheet'),card=dlg.querySelector('.as-card');let from=null;
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const fromIcon=btn=>{const r=btn.querySelector('.appicon').getBoundingClientRect();
   card.style.setProperty('--fx',`calc(-50% + ${r.left+r.width/2-innerWidth/2}px)`);card.style.setProperty('--fy',`calc(-50% + ${r.top+r.height/2-innerHeight/2}px)`)};
 function openApp(btn){const p=APPS[btn.dataset.id];if(!p)return;from=btn;
   const ic=$('as-icon');ic.style.background=p.bg;ic.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p.svg}</svg>`;
   $('as-title').textContent=p.title;$('as-meta').textContent=`${p.when} · ${p.role}`;$('as-img').src=p.img;$('as-img').alt=p.title+' interface';$('as-blurb').textContent=p.blurb;
   $('as-pages').innerHTML=p.pages.map(g=>{const res=g.t==='The result';return `<section class="as-step"><b>${res?'The result':APPSTEP[g.k]||''}</b>${res?'':`<h3>${esc(g.t)}</h3>`}<p>${esc(g.x)}</p></section>`}).join('');
   dlg.querySelector('.as-body').scrollTop=0;
   card.style.transition='none';fromIcon(btn);dlg.showModal();card.offsetWidth;card.style.transition='';
   requestAnimationFrame(()=>dlg.classList.add('in'))}
 function closeApp(){if(!dlg.open||!dlg.classList.contains('in'))return;if(from&&from.isConnected)fromIcon(from);
   dlg.classList.remove('in');setTimeout(()=>{dlg.close();from?.focus?.()},matchMedia('(prefers-reduced-motion:reduce)').matches?200:420)}
 panel.addEventListener('click',e=>{const b=e.target.closest('button.app');if(b)openApp(b)});
 dlg.querySelector('.as-x').onclick=closeApp;
 dlg.addEventListener('cancel',e=>{e.preventDefault();closeApp()});
 dlg.addEventListener('click',e=>{if(e.target===dlg)closeApp()});
}

/* Timeline. Scroll position picks the focused milestone; every other one is
   placed, shrunk and dimmed by how many steps away it is. */
const STEP=110, FADE=[1,.5,.24,.1,.04], SIZE=[1,.84,.7,.6,.52];
const at=(a,d)=>{const i=Math.min(Math.floor(d),a.length-2),k=Math.min(1,d-i);return mix(a[i],a[i+1],k)};
function timeline(reel){
  const li=[...reel.querySelectorAll('li')], N=li.length, [rail,done]=reel.querySelectorAll('.line'), knob=reel.querySelector('.knob'), view=reel.querySelector('.view');
  const part=li.map(e=>({yr:e.querySelector('.yr'),dot:e.querySelector('i'),tx:e.querySelector('.tx'),b:e.querySelector('b'),when:e.querySelector('.when'),more:e.querySelector('.more')}));
  for(let i=0;i<N;i++){const s=document.createElement('div');s.className='stop';s.style.top=i*STEP+'px';reel.append(s)}
  const end=document.createElement('div');end.style.height=(N-1)*STEP+'px';reel.append(end);
  let mores=[], titles=[];
  const size=()=>{mores=part.map(p=>p.more.offsetHeight);titles=part.map(p=>p.b.offsetHeight);paint()};
  function paint(){
    const H=view.clientHeight, f=Math.max(0,Math.min(N-1,reel.scrollTop/STEP)), mid=H*.4;
    const lit=i=>{const k=clamp(1-Math.abs(i-f)*1.7);return k*k*(3-2*k)}, y=[0];
    for(let i=1;i<N;i++) y[i]=y[i-1]+mix(50,33,clamp((Math.abs(i-.5-f)-.5)/3))+(mores[i-1]+titles[i-1]-30+6)*lit(i-1)+22*lit(i);
    const a=Math.floor(f), b=Math.min(N-1,a+1), base=mid-mix(y[a],y[b],f-a);
    li.forEach((e,i)=>{
      const d=Math.abs(i-f), p=part[i], k=at(SIZE,d), l=lit(i);
      e.style.transform=`translateY(${base+y[i]}px)`; e.style.opacity=at(FADE,d); e.classList.toggle('past',i<=f+.05);
      p.tx.style.transform=p.yr.style.transform=`scale(${k})`; p.dot.style.transform=`scale(${mix(.7,1,k)})`;
      p.when.style.opacity=p.more.style.opacity=l;
      i===Math.round(f)?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current');
    });
    const top=base, bot=base+y[N-1];
    rail.style.transform=`translateY(${mid}px)`;rail.style.height=Math.max(0,bot-mid)+'px';
    done.style.transform=`translateY(${top}px)`;done.style.height=Math.max(0,mid-top)+'px';
    knob.style.top=mid+'px';
  }
  const near=()=>Math.round(reel.scrollTop/STEP);
  const go=(i,how)=>reel.scrollTo({top:Math.max(0,Math.min(N-1,i))*STEP,behavior:how||(still?'auto':'smooth')});
  reel.addEventListener('scroll',paint,{passive:true});
  reel.addEventListener('keydown',e=>{const k={ArrowDown:near()+1,ArrowUp:near()-1,Home:0,End:N-1}[e.key];if(k!==undefined){e.preventDefault();go(k)}});
  let grab=null, moved=false;
  reel.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)grab={y:e.clientY,top:reel.scrollTop}});
  reel.addEventListener('pointermove',e=>{if(!grab)return;const dy=e.clientY-grab.y;if(!moved&&Math.abs(dy)<5)return;if(!moved){moved=true;reel.setPointerCapture(e.pointerId);reel.classList.add('drag')}reel.scrollTop=grab.top-dy*1.4});
  const drop=()=>{if(!grab)return;grab=null;if(moved){go(near());setTimeout(()=>reel.classList.remove('drag'),still?0:450)}};
  // Dragging the handle itself scrubs like the live site: pull it down to move forward in time
  let held=null;
  knob.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();held={y:e.clientY,top:reel.scrollTop};knob.setPointerCapture(e.pointerId);knob.classList.add('held');reel.classList.add('drag')});
  knob.addEventListener('pointermove',e=>{if(held)reel.scrollTop=held.top+(e.clientY-held.y)*1.6});
  const letGo=()=>{if(!held)return;held=null;knob.classList.remove('held');go(near());setTimeout(()=>reel.classList.remove('drag'),still?0:450)};
  knob.addEventListener('pointerup',letGo);knob.addEventListener('pointercancel',letGo);
  knob.addEventListener('click',e=>e.stopPropagation());
  reel.addEventListener('pointerup',drop);reel.addEventListener('pointercancel',drop);
  reel.addEventListener('click',e=>{const t=e.target.closest('li');if(t&&!moved)go(li.indexOf(t))});
  const ro=new ResizeObserver(size);ro.observe(view);size();document.fonts?.ready.then(size);
  go(li.findIndex(e=>e.textContent.includes('Senior Technical')),'instant');paint();
}
function open(){skip();document.body.classList.add('talk');panel.hidden=false;}
function close(){turn++;document.body.classList.remove('talk','journey');panel.hidden=true;panel.textContent='';$('tips').hidden=false;mark()}
function mark(id){document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
function section(id,lead){
  const box=document.createElement('div');box.className='in';
  if(lead){const p=document.createElement('p');p.textContent=lead;box.append(p)}
  box.append($('t-'+id).content.cloneNode(true));panel.replaceChildren(box);talkTill=now()+1.8;
  const reel=box.querySelector('.reel');document.body.classList.toggle('journey',!!reel);if(reel)timeline(reel);
}
function route(){const id=location.hash.slice(1);if(VIEWS.includes(id)){turn++;open();mark(id);$('tips').hidden=true;section(id)}else if(!id)close()}
addEventListener('hashchange',route);
// Clicking the open section again closes it and returns home
document.querySelector('nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hasAttribute('aria-current')){e.preventDefault();history.pushState(null,'',location.pathname+location.search);close();scrollTo(0,0)}});
const pause=t0=>new Promise(r=>setTimeout(r,Math.max(0,1400-(now()-t0)*1000))); // let him think for a moment even when the answer is instant
async function ask(q){
  q=q.trim(); if(!q) return; const me=++turn;
  if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  open();document.body.classList.remove('journey');mark();$('tips').hidden=true;$('q').value='';
  const box=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');
  box.className='in';h.textContent=q;p.textContent='Let me think…';box.append(h,p);panel.replaceChildren(box);
  thinking=true;thinkTill=now()+1.2;const t0=now();
  try{
    const a=await askAI(q,t=>{if(me===turn){thinking=false;p.textContent=t;talkTill=now()+.5}});
    if(a!==null)thinking=false;
    if(me!==turn) return;
    if(a===null){await pause(t0);if(me!==turn)return;thinking=false;}
    if(a===null) section(nearest(q),"The AI isn't connected in this view, so here's the closest thing I've written."); else p.textContent=a;
  }catch(err){
    if(me!==turn) return;
    if(err?.code==='rate_limited'){thinking=false;p.textContent="You've asked a lot of questions this hour. Try again later, or email me.";}
    else {await pause(t0);thinking=false;if(me!==turn)return;section(nearest(q),"I couldn't reach the AI just now, so here's the closest thing I've written.");}
  }
}
$('ask').addEventListener('submit',e=>{e.preventDefault();ask($('q').value)});
$('tips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)ask(b.textContent)});
if(location.hash) route();
}
