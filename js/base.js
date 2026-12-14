/* Juegos para la abuela Lourdes: núcleo común (pantallas, sonidos, guardado, final de partida) */
const App=(()=>{
const $=s=>document.querySelector(s);
const KEY='abuelaLourdes_v1';
const LEVELS=[['facil','Fácil',1],['medio','Medio',2],['dificil','Difícil',3]];
const games=[];
let S={snd:true,clock:false,stats:{},saves:{}};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d)S=Object.assign(S,d)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- utilidades ---------- */
const U={
  rnd:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  pick:a=>a[Math.floor(Math.random()*a.length)],
  shuffle:a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  euro:v=>(Number.isInteger(v)?String(v):v.toFixed(2).replace('.',','))+' €'
};

/* ---------- sonidos (sintetizados, sin archivos) ---------- */
let ac=null;
function audio(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac}
function tone(f,at,dur,type,vol,slide){
  const a=audio();if(!a||!S.snd)return;
  const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.25,t+.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.05);
}
const sfx={
  pick:()=>tone(520,0,.06,'sine',.12),
  flip:()=>tone(440,0,.08,'triangle',.15,660),
  ok:()=>{tone(784,0,.15,'sine',.3);tone(1047,.1,.25,'sine',.3);tone(1319,.2,.3,'triangle',.18)},
  bad:()=>tone(300,0,.35,'triangle',.3,170),
  tick:()=>tone(880,0,.05,'square',.05),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.14,.3,'triangle',.28))
};
function vibrate(){try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}

/* ---------- pantallas ---------- */
let cur=null,lvl=null,ctx=null,timer=null,secs=0;
const scr=id=>{['home','levels','play'].forEach(x=>$('#'+x).hidden=x!==id);$('#win').hidden=true};
const sndIcon=()=>S.snd
  ?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  :'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const played=id=>{const s=S.stats[id];return s?(s.facil||0)+(s.medio||0)+(s.dificil||0):0};

function home(){
  stopClock();if(ctx&&ctx.onExit)ctx.onExit();ctx=null;
  const h=new Date().getHours();
  $('#hello').textContent=h<6?'¡Buenas noches, Lourdes!':h<14?'¡Buenos días, Lourdes!':h<21?'¡Buenas tardes, Lourdes!':'¡Buenas noches, Lourdes!';
  const d=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  $('#today').textContent='Hoy es '+d;
  $('#cards').innerHTML=games.map(g=>{
    const n=played(g.id);
    return `<button class="gcard" data-g="${g.id}" style="background:${g.color}"><span class="ic">${g.icon}</span><span><b>${g.name}</b><small>${g.sub}</small>${n?`<em>Has jugado ${n} ${n===1?'vez':'veces'}</em>`:''}</span></button>`;
  }).join('');
  $('#tSound').setAttribute('aria-pressed',S.snd);$('#tClock').setAttribute('aria-pressed',S.clock);
  const tot=games.reduce((a,g)=>a+played(g.id),0);
  $('#foot').textContent=tot?`En total has terminado ${tot} ${tot===1?'partida':'partidas'}. ¡Sigue así!`:'Elige un juego para empezar.';
  scr('home');
}
function levels(g,push){
  stopClock();if(ctx&&ctx.onExit)ctx.onExit();ctx=null;
  cur=g;if(push)nav('levels');
  $('#lvHeader').style.background=g.color;
  const s=S.stats[g.id]||{};
  const cont=g.canResume&&g.canResume(S.saves[g.id]);
  $('#lvBody').innerHTML=`
    <div class="lhead"><span class="ic" style="background:${g.color}">${g.icon}</span><h1>${g.name}</h1></div>
    <div class="how"><b>Cómo se juega</b>${g.how}</div>
    ${cont?`<button class="lvl cont" data-l="__cont"><div><b>Continuar</b><small>Seguir la partida a medias (${U.esc(LEVELS.find(l=>l[0]===S.saves[g.id].lvl)[1].toLowerCase())})</small></div><i>›</i></button>`:''}
    ${LEVELS.map(([k,name,n])=>`<button class="lvl" data-l="${k}" style="color:${g.dark}"><div><b style="color:var(--ink)">${name}</b><small>${g.levels[k]}</small></div><span class="dots">${[1,2,3].map(i=>`<span class="${i<=n?'on':''}"></span>`).join('')}</span></button>`).join('')}
    <p class="stat">${played(g.id)?`Partidas terminadas: fácil ${s.facil||0}, medio ${s.medio||0}, difícil ${s.dificil||0}`:''}</p>`;
  scr('levels');$('#levels').scrollTop=0;
}
function play(level,resume,push){
  lvl=level;if(push)nav('play');
  $('#plHeader').style.background=cur.color;
  $('#plTitle').innerHTML=`${cur.name}<small>${LEVELS.find(l=>l[0]===level)[1]}</small>`;
  $('#plSnd').innerHTML=sndIcon();
  const stage=$('#stage');stage.innerHTML='';
  if(ctx&&ctx.onExit)ctx.onExit();
  ctx={lvl:level,stage,sfx,U,vibrate,onExit:null,
    saveState:st=>{S.saves[cur.id]=st;save()},
    clearState:()=>{delete S.saves[cur.id];save()},
    finish:done};
  secs=resume&&S.saves[cur.id]&&S.saves[cur.id].secs||0;
  ctx.secs=()=>secs;
  startClock();scr('play');
  cur.start(ctx,resume?S.saves[cur.id]:null);
}
function startClock(){stopClock();$('#clock').hidden=!S.clock;showTime();timer=setInterval(()=>{secs++;showTime()},1000)}
function stopClock(){if(timer)clearInterval(timer);timer=null}
function showTime(){$('#clock').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')}

/* ---------- final de partida ---------- */
const star=on=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill="${on?'#f5b301':'#e5dccb'}" stroke="${on?'#c98a00':'#cfc4ad'}" stroke-width="1"/></svg>`;
function done(r){
  stopClock();sfx.win();
  const errs=r.errors||0,hints=r.hints||0,n=errs+hints,[a,b]=r.limits||[0,3];
  const st=n<=a?3:n<=b?2:1;
  const s=S.stats[cur.id]=S.stats[cur.id]||{};s[lvl]=(s[lvl]||0)+1;save();
  $('#winH').textContent=st===3?'¡Estupendo!':st===2?'¡Muy bien!':'¡Conseguido!';
  $('#stars').innerHTML=[1,2,3].map(i=>star(i<=st)).join('');
  const msg=[];
  if(r.text)msg.push(r.text);
  msg.push(errs===0?'¡Sin ningún fallo!':errs===1?'Solo un fallo.':`${errs} fallos.`);
  if(hints)msg.push(hints===1?'Con una pista.':`Con ${hints} pistas.`);
  if(S.clock)msg.push('Tiempo: '+$('#clock').textContent+'.');
  $('#winTxt').textContent=msg.join(' ');
  $('#win').hidden=false;confetti();
}
function confetti(){
  const c=$('#confetti');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cols=['#e8664f','#f5c84c','#4caf6a','#5aa9e6','#b86cc7'];
  const P=Array.from({length:120},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,r:Math.random()*6.28,s:6+Math.random()*8,c:U.pick(cols)}));
  let t=0;
  (function f(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++t<200)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})();
}

/* ---------- dificultad adaptativa ----------
   Cada nivel empieza en un escalón (fácil 0, medio 1, difícil 2; hay un 3 "experto").
   3 aciertos seguidos a la primera: sube un escalón. Una pregunta con 2 fallos: baja uno. */
const TIER0={facil:0,medio:1,dificil:2},TIERN=['Suave','Media','Alta','Experta'];
function adapt(lvl,onChange){
  const a={tier:TIER0[lvl],streak:0,
    good(){a.streak++;if(a.streak>=3&&a.tier<3){a.tier++;a.streak=0;onChange&&onChange(+1);return 1}return 0},
    bad(){a.streak=0;if(a.tier>0){a.tier--;onChange&&onChange(-1);return -1}return 0},
    html(){return`<span class="tier" title="Dificultad">Dificultad: ${TIERN[a.tier]} ${[0,1,2,3].map(k=>`<i class="${k<=a.tier?'on':''}"></i>`).join('')}</span>`}};
  return a;
}

/* ---------- juegos de preguntas (Series, La compra, El intruso) ---------- */
function quiz(ctx,o){
  let i=0,errs=0,note='';
  const A=adapt(ctx.lvl);
  const wrap=document.createElement('div');wrap.className='qwrap';ctx.stage.appendChild(wrap);
  const prog=()=>`<div class="prog">${Array.from({length:o.rounds},(_,k)=>`<span class="${k<i?'done':k===i?'now':''}"></span>`).join('')}</div>${A.html()}${note?`<div class="tnote">${note}</div>`:''}`;
  function next(){
    if(i>=o.rounds){ctx.finish({errors:errs,limits:o.limits||[0,3],text:`Has llegado a dificultad ${TIERN[A.tier].toLowerCase()}.`});return}
    const q=o.make(i,A.tier);
    if(q.memo){
      wrap.innerHTML=`${prog()}<h3 class="qtitle">${q.memo.title}</h3>${q.memo.html}<button class="big-btn" id="qMemo">${q.memo.btn||'Ya me acuerdo'}</button>`;
      wrap.querySelector('#qMemo').onclick=()=>{ctx.sfx.flip();ask(q)};
    }else ask(q);
    wrap.scrollTop=0;note='';
  }
  function ask(q){
    const word=q.options.some(x=>String(x).length>4||isNaN(parseFloat(String(x))));
    let fails=0;
    wrap.innerHTML=`${prog()}<h3 class="qtitle">${q.title}</h3>${q.html||''}
      <div class="opts${q.options.length>4?' five':''}">${q.options.map((x,k)=>`<button class="opt${word?' word':''}" data-k="${k}">${q.optionsHTML?q.optionsHTML[k]:U.esc(x)}</button>`).join('')}</div>
      <div class="explain"></div>`;
    let locked=false;
    wrap.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      if(locked)return;audio();
      if(+b.dataset.k===q.answer){
        locked=true;b.classList.add('ok');ctx.sfx.ok();
        wrap.querySelectorAll('.opt').forEach(x=>{if(x!==b)x.classList.add('off')});
        const qq=wrap.querySelector('.item.q');if(qq){qq.innerHTML=q.optionsHTML?q.optionsHTML[q.answer]:U.esc(q.options[q.answer]);qq.classList.add('ok')}
        if(q.explain)wrap.querySelector('.explain').textContent=q.explain;
        if(fails===0&&A.good()>0)note='¡Muy bien! Sube la dificultad.';
        i++;setTimeout(next,q.explain?2300:1100);
      }else{
        errs++;fails++;ctx.sfx.bad();vibrate();b.classList.add('bad');setTimeout(()=>{b.classList.remove('bad');b.classList.add('off')},450);
        if(fails===1)A.streak=0;
        if(fails===2&&A.bad()<0)note='Bajamos un poco la dificultad.';
      }
    });
  }
  next();
}
// opciones: la buena + distractores distintos, mezclados
function options(ans,cands,n){
  const set=[ans];for(const c of U.shuffle(cands.slice()))if(set.length<(n||4)&&!set.some(x=>String(x)===String(c)))set.push(c);
  U.shuffle(set);return{options:set,answer:set.findIndex(x=>String(x)===String(ans))};
}

/* ---------- ventana de confirmación (sin ventanas del navegador) ---------- */
function confirmBox(title,text,yes,no){
  return new Promise(res=>{
    const d=document.createElement('div');d.className='dlg';
    d.innerHTML=`<div class="card"><h2 style="font-size:34px;color:var(--ink)">${U.esc(title)}</h2><p>${U.esc(text)}</p><button class="fb" data-a="1">${U.esc(yes)}</button><button class="fb hint" data-a="0">${U.esc(no)}</button></div>`;
    d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;d.remove();sfx.pick();res(b.dataset.a==='1')});
    document.body.appendChild(d);
  });
}

/* ---------- navegación con el botón Atrás de Android ---------- */
let depth=0;
function nav(){try{history.pushState({d:++depth},'')}catch(e){}}
window.addEventListener('popstate',()=>{
  depth=Math.max(0,depth-1);
  if(!$('#play').hidden){$('#win').hidden=true;levels(cur,false)}
  else if(!$('#levels').hidden)home();
});
const back=()=>{if(depth>0)history.back();else{if(!$('#play').hidden)levels(cur,false);else home()}};

function boot(){
  $('#cards').addEventListener('click',e=>{const b=e.target.closest('.gcard');if(!b)return;audio();sfx.pick();levels(games.find(g=>g.id===b.dataset.g),true)});
  $('#lvBody').addEventListener('click',e=>{const b=e.target.closest('.lvl');if(!b)return;audio();sfx.pick();
    if(b.dataset.l==='__cont')play(S.saves[cur.id].lvl,true,true);else play(b.dataset.l,false,true)});
  $('#lvBack').onclick=back;$('#plBack').onclick=back;
  $('#wAgain').onclick=()=>{$('#win').hidden=true;play(lvl,false,false)};
  $('#wHome').onclick=()=>{$('#win').hidden=true;try{depth=0;history.go(-2)}catch(e){}home()};
  $('#plSnd').onclick=()=>{S.snd=!S.snd;save();$('#plSnd').innerHTML=sndIcon();if(S.snd)sfx.pick()};
  $('#tSound').onclick=e=>{S.snd=!S.snd;save();e.currentTarget.setAttribute('aria-pressed',S.snd);if(S.snd){audio();sfx.pick()}};
  $('#tClock').onclick=e=>{S.clock=!S.clock;save();e.currentTarget.setAttribute('aria-pressed',S.clock)};
  home();
  if('serviceWorker' in navigator&&location.protocol==='https:'&&!location.hostname.endsWith('claude.ai')&&!location.hostname.includes('claudeusercontent')){
    try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
  }
}
return{register:g=>games.push(g),boot,confirm:confirmBox,quiz,adapt,store:(k,v)=>{if(v===undefined)return(S.mem||{})[k];S.mem=S.mem||{};S.mem[k]=v;save()},options,U,sfx,audio};
})();
