// Shared by both invitations: scroll position -> film time, tap-to-play, petals, music, countdown.
const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const r=(s,a,b)=>{const x=cl((s-a)/(b-a));return x*x*(3-2*x)};
const put=(e,o,t)=>{e=typeof e=='string'?$(e):e;e.style.visibility=o<=.002?'hidden':'visible';e.style.opacity=o;if(t!==undefined)e.style.transform=t};
// lines of one text block appear one after another, then leave together
const lines=(id,s,a,gap,out)=>{const k=1-r(s,out,out+.35);[...$(id).children].forEach((e,i)=>{const t=r(s,a+i*gap,a+i*gap+.5);const w=e.classList.contains('nm');put(e,(w?cl(t*6):t)*k,`translateY(${(w?0:(1-t)*26)-(1-k)*18}px)`);
 // names are written from left to right
 if(w)e.style.maskImage=e.style.webkitMaskImage=t>=1?'none':`linear-gradient(90deg,#000 ${t*125-25}%,#0000 ${t*125}%)`})};
// foreground flowers rise from the corners, then pass the camera
const sweep=(id,s,a,b)=>{const t=cl((s-a)/(b-a)),i=r(t,0,.45),o=r(t,.5,1);for(const m of['l','r']){const q=m=='l'?-1:1;put(`${id} .${m}`,t>0&&t<1?1:0,`translate(${q*((1-i)*40+o*75)}%,${(1-i)*70+o*25}%) scale(${1+o*.9}) rotate(${q*((1-i)*16+o*10)}deg)`)}};
// a link ending in ?to=Name greets that guest
const guest=(new URLSearchParams(location.search).get('to')||'').trim().slice(0,32);
if(guest){const e=$('[data-guest]');e.textContent='Dear '+guest;if(e.textContent.length>16)e.style.fontSize=`calc(var(--h)*${(e.dataset.guest*Math.max(.62,16/e.textContent.length)).toFixed(4)})`}
function film({units,seconds,draw,petals,bursts=[],date,done,gate,finale}){
 const f=$('#film'),mq=matchMedia('(prefers-reduced-motion:reduce)');
 const au=$('audio'),mb=$('#music');let want=false;
 const fade=()=>{if(want){au.volume=0;au.play().then(()=>{mb.setAttribute('aria-pressed','true');const t0=performance.now();(function g(){au.volume=cl((performance.now()-t0)/2500)*.55;if(want&&au.volume<.549)requestAnimationFrame(g)})()}).catch(()=>{want=false;mb.setAttribute('aria-pressed','false')})}else{au.pause();mb.setAttribute('aria-pressed','false')}};
 mb.onclick=()=>{want=!want;fade()};
 const again=$('#again');if(again)again.onclick=()=>{scrollTo(0,0);setTimeout(()=>$('#open').click(),500)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)au.pause();else if(want)au.play().catch(()=>{})});
 if(mq.matches||innerHeight<480){document.documentElement.classList.add('still');const go=()=>$('#info').scrollIntoView({behavior:mq.matches?'auto':'smooth'});$('#open').onclick=go;$('#view').addEventListener('click',go);
  document.body.insertAdjacentHTML('beforeend','<button id="jump" class="show">Time and address</button>');$('#jump').onclick=go;
  new IntersectionObserver(e=>$('#jump').classList.toggle('show',!e[0].isIntersecting)).observe($('#info h2'))}
 else{
  f.style.height=units*115+'vh';
  const prog=()=>cl(-f.getBoundingClientRect().top/(f.offsetHeight-innerHeight));
  let cur=prog(),play=null,last=0,vis=true;
  // help for guests: a tapping hand, a way to go on, and a short cut to the time and address
  $('#open').insertAdjacentHTML('beforeend','<svg class="hand" style="position:absolute" width="46" height="46" fill="#fff" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V4.6a1.6 1.6 0 0 1 3.2 0V10l5.6 1.1c1.2.3 2 1.3 1.9 2.5l-.5 4.2c-.2 2-1.9 3.5-3.9 3.5h-2.6c-1.3 0-2.500-.6-3.300-1.600L4.700 14.900c-.5-.7-.4-1.600.2-2.100.6-.5 1.500-.5 2.100.1L9 14.800z"/></svg>');
  $('#view').insertAdjacentHTML('beforeend','<button id="guide" tabindex="-1"></button>');
  document.body.insertAdjacentHTML('beforeend','<button id="jump">Time and address</button>');
  const gd=$('#guide'),jp=$('#jump');let still0=0,seen=-1;
  const help=t=>{const p=prog(),s=p*units;if(Math.abs(p-seen)>.0004){seen=p;still0=t}
   const m=tip.classList.contains('show')?'':play&&!play.end&&s>.2&&s<1.9?'Sit back, it plays by itself':!play&&s>.3&&s<8.7&&t-still0>1500?'Tap here to continue':'';
   if(m&&gd.textContent!==m)gd.textContent=m;gd.classList.toggle('show',!!m);gd.classList.toggle('go2',m[0]=='T');gd.tabIndex=m[0]=='T'?0:-1;
   jp.classList.toggle('show',s>.3&&$('#info').getBoundingClientRect().top>innerHeight*.3)};
  gd.onclick=e=>{e.stopPropagation();if(!play)start()};
  jp.onclick=()=>{play=null;scrollTo({top:$('#info h2').getBoundingClientRect().top+scrollY-84,behavior:'smooth'})};
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($('#view'));
  const cv=$('#petals'),x=cv.getContext('2d');let P=[],W,H;
  const size=()=>{W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight;P=Array.from({length:W<600?18:38},(_,i)=>({x:Math.random()*W,y:Math.random()*H,z:.5+Math.random(),a:Math.random()*6,c:petals[i%petals.length]}))};
  size();addEventListener('resize',()=>{if(cv.offsetWidth!==W||Math.abs(cv.offsetHeight-H)>120)size()});
  const petal=(q,t)=>{const k=8*q.z;x.save();x.translate(q.x,q.y);x.rotate(q.a+t/2200*q.z);x.scale(1,.45+.45*Math.sin(t/1100+q.a));const g=x.createLinearGradient(0,-k,0,k);g.addColorStop(0,q.c[0]);g.addColorStop(1,q.c[1]);x.fillStyle=g;x.beginPath();x.moveTo(0,k);x.bezierCurveTo(-k*1.3,k*.3,-k*.9,-k*1.1,0,-k*.8);x.bezierCurveTo(k*.9,-k*1.1,k*1.3,k*.3,0,k);x.fill();x.restore()};
  // gold twinkles that never stop, and bursts at the big moments
  const S=Array.from({length:16},()=>({x:Math.random(),y:Math.random(),p:Math.random()*6,k:3+Math.random()*5}));let B=[],was=0;
  const star=(px,py,k,al)=>{if(al<=.02)return;x.globalAlpha=al;x.fillStyle='#ffe6a3';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?k*.22:k;x.lineTo(px+Math.cos(a)*d,py+Math.sin(a)*d)}x.fill()};
  const spark=(px,py,n,pw=1)=>{for(let i=0;i<n&&B.length<260;i++){const a=Math.random()*6.283,v=(.05+Math.random()*.3)*pw*H/800;B.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.08*pw,l:1,k:3+Math.random()*6})}};
  // things the guest sets free: petals over the couple, or lanterns into the sky
  let X=[],Y=[];
  const shower=(px,py,n)=>{for(let i=0;i<n&&X.length<170;i++)X.push({x:px+(Math.random()-.5)*W*.3,y:py-Math.random()*H*.16,vx:(Math.random()-.5)*.16,vy:-.1-Math.random()*.12,z:.7+Math.random()*.9,a:Math.random()*6,c:petals[i%petals.length]})};
  const lamp=(q,t)=>{const k=q.k*(.45+.55*cl(q.y/H));x.save();x.globalAlpha=cl(q.y/(H*.12))*cl(q.age/300);x.translate(q.x+Math.sin(t/1300+q.a)*12,q.y);x.rotate(Math.sin(t/1100+q.a)*.07);
   let g=x.createRadialGradient(0,0,0,0,0,k*3.4);g.addColorStop(0,'#ffc56acc');g.addColorStop(1,'#ffb04a00');x.fillStyle=g;x.fillRect(-k*3.4,-k*3.4,k*6.8,k*6.8);
   g=x.createLinearGradient(0,-k*1.2,0,k);g.addColorStop(0,'#ff9a3d');g.addColorStop(.6,'#ffd27a');g.addColorStop(1,'#fffbe6');x.fillStyle=g;x.beginPath();x.moveTo(-k*.55,k);x.bezierCurveTo(-k*.95,k*.1,-k*1.05,-k*1.2,0,-k*1.25);x.bezierCurveTo(k*1.05,-k*1.2,k*.95,k*.1,k*.55,k);x.closePath();x.fill();
   x.strokeStyle='#a4501a99';x.lineWidth=1;x.beginPath();x.moveTo(-k*.55,k);x.lineTo(k*.55,k);x.moveTo(0,-k*1.25);x.lineTo(0,k);x.stroke();x.restore()};
  const lantern=(px,py)=>{if(Y.length<26)Y.push({x:px,y:py,k:H*.032+Math.random()*H*.02,a:Math.random()*6,v:.05+Math.random()*.03,age:0})};
  const extras=(t,dt)=>{X=X.filter(q=>q.y<H+20);for(const q of X){q.vy=Math.min(.11*q.z,q.vy+dt*.0003);q.vx*=Math.exp(-dt/1600);q.x+=q.vx*dt+Math.sin(t/900+q.a)*.5;q.y+=q.vy*dt;x.globalAlpha=.95;petal(q,t)}
   Y=Y.filter(q=>q.y>-40);for(const q of Y){q.age+=dt;q.y-=dt*q.v*H/800;lamp(q,t)}x.globalAlpha=1};
  // the film waits here for a touch; it goes on by itself if none comes
  let on=!gate,L=on?1:0,held=0,taps=0;const tip=$('#tip'),light=(px=W/2,py=H*.45)=>{if(on)return;on=true;spark(px,py,80,1.5);shower(W/2,H*.3,26)};
  const spot=e=>{const b=$('#view').getBoundingClientRect();return e.detail===0||e.target.closest('#tip')?[W*(.35+Math.random()*.3),H*.5]:[e.clientX-b.left,e.clientY-b.top]};
  $('#view').addEventListener('click',e=>{if(e.target.closest('#open'))return;const[px,py]=spot(e),s=cur*units;
   // a tap anywhere on the closed card opens it
   if(!play&&s<.3)return $('#open').click();
   if(!on&&gate&&s>gate.at-.3)return light(px,py);
   if(finale&&s>8.4){taps++;if(play)play.t=Math.max(play.t,performance.now()+1800);spark(px,py,16,.7);if(finale.kind=='lantern'){lantern(px,py);lantern(px+(taps%2?-1:1)*H*.14,py+H*.09);if(taps==1){lantern(px+H*.15,py+H*.05);lantern(px-H*.3,py+H*.12)}}else shower(px,py,taps==1?60:34);return}
   spark(px,py,18,.8);shower(px,py,5)});
  // a pointer leaves gold dust, and near layers lean with it (or with the tilt of the phone)
  let mx=0,my=0,tx=0,ty=0,dust=0;
  $('#view').addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}if(e.timeStamp-dust>45){dust=e.timeStamp;const[px,py]=[e.clientX,e.clientY-$('#view').getBoundingClientRect().top];spark(px,py,1,.25)}});
  addEventListener('deviceorientation',e=>{if(e.gamma!=null){tx=cl(e.gamma/25,-1,1);ty=cl((e.beta-50)/25,-1,1)}});
  const lean=dt=>{const k=1-Math.exp(-dt/220),a=(tx-mx)*k,b=(ty-my)*k;if(Math.abs(a)+Math.abs(b)>.0008){mx+=a;my+=b;$('#view').style.setProperty('--mx',mx.toFixed(3));$('#view').style.setProperty('--my',my.toFixed(3))}};
  const say=s=>{const w=!on&&s>gate.at-.12?gate.text:finale&&s>8.75&&taps<4?finale.text:'';if(w&&tip.textContent!==w)tip.textContent=w;tip.classList.toggle('show',!!w);tip.tabIndex=w?0:-1};
  const sparkle=(s,t,dt)=>{for(const[m,fx,fy,n]of bursts)if(was<m&&s>=m&&s-m<1)spark(W/2+(fx-.5)*H*.5581,fy*H,n);
   was=s;for(const q of S)star(q.x*W,(q.y*H-t*.008*q.k/4%H+H)%H,q.k,Math.max(0,Math.sin(t/700+q.p))*.8);
   B=B.filter(q=>(q.l-=dt/1900)>0);for(const q of B){q.vx*=Math.exp(-dt/900);q.vy=q.vy*Math.exp(-dt/900)+dt*.00012;q.x+=q.vx*dt;q.y+=q.vy*dt;star(q.x,q.y,q.k*(.5+q.l*.7),Math.min(1,q.l*1.6))}x.globalAlpha=1};
  (function tick(t){const real=Math.min(1000,t-last),skip=t-last-real,dt=Math.min(200,real);last=t;
   // coming back from another tab or a long stall: the film goes on from where it was, it does not jump ahead
   if(play)play.t+=skip;
   if(gate&&!on){const p=prog()*units;if(p>gate.at+.8)light();else if(play&&!play.end&&p>=gate.at){play.t+=real;held+=real;if(held>1300)light()}}
   L+=((on?1:0)-L)*(1-Math.exp(-dt/420));lean(dt);
   help(t);
   if(play){const k=(t-play.t)/play.d;if(k>=0)scrollTo(0,play.a+(play.b-play.a)*(play.end?r(k,0,1):cl(k)));
    // then on by itself through every section below, down to the last line
    if(k>=1){const n=play.end||0,y=e=>e.getBoundingClientRect().top+scrollY,d=$('#date'),w=$('#info'),low=document.documentElement.scrollHeight-innerHeight;
     // stops: the date (its seals open by themselves), the letter, the address, the countdown
     const to=[d&&y(d)+Math.min(0,(d.offsetHeight-innerHeight)/2),y(w),y($('#info h2'))-84,y($('#cl'))+$('#cl').offsetHeight+28-innerHeight];
     if(n==1&&d)$('#show')?.click();
     let i=n;while(i<4&&(to[i]==null||Math.min(low,to[i])-scrollY<12))i++;
     play=i<4?{t:t+(n==0?1500:n==1&&d?2600:n==2?4500:2200),d:i>1?1300:1900,a:scrollY,b:Math.min(low,to[i]),end:i+1}:null}}
   if(vis){const v=prog()-cur;cur+=v*(1-Math.exp(-dt/130));if(Math.abs(v)<.0002)cur=prog();draw(cur*units,L);say(cur*units);
    x.clearRect(0,0,W,H);const al=cl(cur*units*2);if(al>0){x.globalAlpha=al*.9;for(const q of P){q.y+=dt*.035*q.z+Math.abs(v)*40;q.x+=Math.sin(t/1500+q.a)*.5;if(q.y>H+20){q.y=-20;q.x=Math.random()*W}petal(q,t)}}x.globalAlpha=1;sparkle(cur*units,t,dt);extras(t,dt)}
   requestAnimationFrame(tick)})(0);
  // the sections under the film arrive as they are scrolled to
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('#date>h2,#date>p,.coin,.in>div:first-child>*,#count,#cl,#note,.cn').forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=i%6*90+'ms';io.observe(e)});
  const start=()=>{const a=scrollY,b=f.offsetTop+f.offsetHeight-innerHeight;play={t:performance.now(),d:seconds*1000*(b-a)/(b-f.offsetTop||1),a,b}};
  $('#open').onclick=()=>{if(play)return;want=true;fade();start()};
  // scrolling takes over from the film; a plain tap does not
  let y0=0;addEventListener('touchstart',e=>y0=e.touches[0].clientY,{passive:true});
  addEventListener('touchmove',e=>{if(Math.abs(e.touches[0].clientY-y0)>12)play=null},{passive:true});addEventListener('wheel',()=>play=null,{passive:true});
  addEventListener('keydown',e=>{if(!['Enter',' ','Tab','Shift'].includes(e.key)||e.target==document.body)play=null});
 }
 // turning a phone sideways switches between the film and the stacked layout
 if(!mq.matches){const s=innerHeight<480;matchMedia('(orientation:landscape)').addEventListener('change',()=>setTimeout(()=>{if(innerHeight<480!==s)location.reload()},350))}
 const T=Date.parse(date),c=$('#count');let old=[];
 const count=()=>{const s=Math.floor((T-Date.now())/1000);if(s<=0){c.style.display='none';$('#cl').textContent=done;return}
  c.innerHTML=[[s/86400,'days'],[s/3600%24,'hours'],[s/60%60,'minutes'],[s%60,'seconds']].map(([n,l],i)=>{n=Math.floor(n);const g=old[i]!==undefined&&old[i]!==n;old[i]=n;return `<div><b${g?' class="tk"':''}>${n}</b><span>${l}</span></div>`}).join('')};
 count();setInterval(count,1000);
}
