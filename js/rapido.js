/* Busca rápido: atención y velocidad. Según la dificultad: buscar un número, el resultado de una
   cuenta, todos los múltiplos de un número o una secuencia memorizada en orden. */
(()=>{
const {rnd,pick,shuffle}=App.U;
const T=[ // escalones de dificultad
  {modes:['num'],n:4,max:50,t:9},
  {modes:['cuenta','num'],n:4,max:99,t:9},
  {modes:['multiplos','cuenta'],n:5,max:99,t:14},
  {modes:['orden','multiplos','cuenta'],n:5,max:99,t:14}
];
function fill(set,size,max,bad){let g=0;while(set.size<size&&g++<5000){const x=rnd(1,max);if(!bad||!bad(x))set.add(x)}return set}
function makeRound(tier){
  const t=T[tier],mode=pick(t.modes),size=t.n*t.n;
  if(mode==='num'){
    const target=rnd(12,t.max),s=new Set([target]),rev=+String(target).split('').reverse().join('');
    [rev,target+1,target-1,target+10,target-10].forEach(x=>{if(x>=1&&x<=t.max)s.add(x)});
    fill(s,size,t.max);return{mode,title:`Toca el <span>${target}</span>`,targets:[target],nums:shuffle([...s]),time:t.t};
  }
  if(mode==='cuenta'){
    const op=pick(['+','−','×']);let a,b,r;
    if(op==='+'){a=rnd(6,45);b=rnd(6,45);r=a+b}else if(op==='−'){a=rnd(30,95);b=rnd(6,a-5);r=a-b}else{a=rnd(3,9);b=rnd(3,11);r=a*b}
    const s=new Set([r]);[r+1,r-1,r+10,r-10,+String(r).split('').reverse().join('')].forEach(x=>{if(x>=1&&x<=t.max+10)s.add(x)});
    fill(s,size,Math.max(t.max,r+10));return{mode,title:`Toca el resultado de <span>${a} ${op} ${b}</span>`,targets:[r],nums:shuffle([...s]),time:t.t+3};
  }
  if(mode==='multiplos'){
    const m=pick([3,4,6,7,8,9]),k=rnd(3,5),s=new Set();
    while(s.size<k)s.add(m*rnd(2,Math.floor(t.max/m)));
    const targets=[...s];fill(s,size,t.max,x=>x%m===0);
    return{mode,title:`Toca todos los múltiplos de <span>${m}</span> (hay ${k})`,targets,nums:shuffle([...s]),time:t.t+k*2,many:true};
  }
  // orden: memorizar una secuencia
  const k=tier===3?4:3,s=new Set();while(s.size<k)s.add(rnd(10,t.max));
  const targets=[...s];fill(s,size,t.max);
  return{mode,title:'Toca los números en el mismo orden',targets,nums:shuffle([...s]),time:t.t+k*2,many:true,ordered:true,memo:targets};
}
App.register({
  id:'rapido',name:'Busca rápido',sub:'Atención y velocidad',
  color:'#1f7f68',dark:'#1f7f68',
  icon:'<svg viewBox="0 0 48 48"><circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="4"/><path d="M30 30l12 12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="20" y="25" fill="#fff" font-family="Nunito,sans-serif" font-weight="900" font-size="14" text-anchor="middle">7</text></svg>',
  how:'Arriba te digo qué buscar: un número, el resultado de una cuenta, todos los múltiplos de un número o, en lo más difícil, unos números que verás unos segundos y tendrás que tocar en el mismo orden. Hazlo antes de que se vacíe la barra. Si aciertas seguido, sube la dificultad y el tiempo se acorta; si se acaba el tiempo, se alarga.',
  levels:{facil:'Empieza buscando números',medio:'Empieza buscando resultados de cuentas',dificil:'Empieza con múltiplos y secuencias'},
  start(ctx){
    const A=App.adapt(ctx.lvl),ROUNDS=15;
    let round=0,errs=0,speed=1,times=[],raf=null,t0=0,cur=null,lock=false,found=[],rErr=0;
    ctx.stage.innerHTML=`<div class="qwrap"><div class="prog" id="rProg"></div><div id="rTier"></div><div class="target" id="rT"></div><div class="tbar"><div id="rBar"></div></div><div class="rgrid" id="rG"></div><div class="explain" id="rMsg"></div></div>`;
    const $=s=>ctx.stage.querySelector(s),G=$('#rG'),bar=$('#rBar'),wrap=ctx.stage.querySelector('.qwrap'),msg=$('#rMsg');
    let n=4;
    function size(){const W=Math.min(660,wrap.clientWidth-28),H=wrap.clientHeight-230,s=Math.min((W-(n-1)*10)/n,(H-(n-1)*10)/n);
      G.style.gridTemplateColumns=`repeat(${n},${Math.max(50,Math.floor(s))}px)`;G.style.width='auto';G.style.fontSize=Math.round(Math.max(50,s)*.42)+'px'}
    const ro=new ResizeObserver(size);ro.observe(wrap);
    ctx.onExit=()=>{ro.disconnect();cancelAnimationFrame(raf);clearTimeout(memoT)};
    let memoT=null;
    function next(){
      if(round>=ROUNDS){
        const avg=times.length?(times.reduce((a,b)=>a+b,0)/times.length/1000).toFixed(1).replace('.',','):'–';
        ctx.finish({errors:errs,limits:[2,6],text:`Tiempo medio: ${avg} s. Has llegado a dificultad ${['suave','media','alta','experta'][A.tier]}.`});return;
      }
      cur=makeRound(A.tier);n=T[A.tier].n;found=[];rErr=0;lock=true;
      $('#rProg').innerHTML=Array.from({length:ROUNDS},(_,k)=>`<span class="${k<round?'done':k===round?'now':''}"></span>`).join('');
      $('#rTier').innerHTML=A.html();msg.style.color='';msg.textContent='';
      G.innerHTML=cur.nums.map(x=>`<button class="rn" data-n="${x}">${x}</button>`).join('');size();
      if(cur.memo){ // enseñar la secuencia unos segundos y taparla
        $('#rT').innerHTML=`Memoriza: <span>${cur.memo.join('</span><span>')}</span>`;bar.style.transform='scaleX(1)';
        G.style.visibility='hidden';
        memoT=setTimeout(()=>{G.style.visibility='';$('#rT').innerHTML=cur.title;go()},2500+cur.memo.length*700);
      }else{$('#rT').innerHTML=cur.title;go()}
    }
    function go(){lock=false;t0=performance.now();tick()}
    const limit=()=>cur.time*speed;
    function tick(){
      const left=1-(performance.now()-t0)/(limit()*1000);
      bar.style.transform=`scaleX(${Math.max(0,left)})`;
      if(left<=0){timeout();return}
      raf=requestAnimationFrame(tick);
    }
    function endRound(ok){
      cancelAnimationFrame(raf);lock=true;
      if(ok&&rErr===0){if(A.good()>0)msg.textContent+=' ¡Sube la dificultad!'}
      else if(!ok||rErr>=2){if(A.bad()<0)msg.textContent+=' Bajamos un poco la dificultad.'}
      round++;setTimeout(next,ok?1100:2200);
    }
    function timeout(){
      errs++;ctx.sfx.bad();speed=Math.min(1.5,speed*1.15);
      cur.targets.forEach(x=>{if(!found.includes(x)){const b=G.querySelector(`[data-n="${x}"]`);if(b)b.classList.add('ok')}});
      msg.style.color='var(--red)';msg.textContent=cur.ordered?`Se acabó el tiempo. Eran: ${cur.targets.join(', ')}.`:'¡Se acabó el tiempo! Estaban aquí.';
      endRound(false);
    }
    G.addEventListener('click',e=>{
      const b=e.target.closest('.rn');if(!b||lock||b.classList.contains('ok'))return;App.audio();
      const v=+b.dataset.n,want=cur.ordered?cur.targets[found.length]:null;
      const good=cur.ordered?v===want:cur.targets.includes(v)&&!found.includes(v);
      if(good){
        found.push(v);b.classList.add('ok');ctx.sfx.ok();
        if(found.length===cur.targets.length){
          const ms=performance.now()-t0;times.push(ms);speed=Math.max(.45,speed*.93);
          msg.textContent=`¡Bien! ${(ms/1000).toFixed(1).replace('.',',')} segundos.`;endRound(true);
        }
      }else{errs++;rErr++;ctx.sfx.bad();ctx.vibrate();b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}
    });
    next();
  }
});
App._rapido={makeRound,T};
})();
