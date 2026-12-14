/* Busca rápido: encuentra el número antes de que se acabe el tiempo (velocidad de reacción) */
(()=>{
const {rnd,pick,shuffle}=App.U;
const CFG={
  facil:{n:3,max:20,similar:false,t:10,rounds:12},
  medio:{n:4,max:99,similar:true,t:8,rounds:15},
  dificil:{n:5,max:99,similar:true,t:6,rounds:20}
};
function makeGrid(cfg){
  const target=rnd(cfg.similar?12:1,cfg.max),set=new Set([target]);
  if(cfg.similar){ // números parecidos para despistar: cifras al revés, ±1, ±10
    const t=String(target),rev=+t.split('').reverse().join('');
    [rev,target+1,target-1,target+10,target-10,target+11].forEach(x=>{if(x>=1&&x<=cfg.max&&set.size<cfg.n*cfg.n)set.add(x)});
  }
  while(set.size<cfg.n*cfg.n)set.add(rnd(1,cfg.max));
  return{target,nums:shuffle([...set])};
}
App.register({
  id:'rapido',name:'Busca rápido',sub:'Encuentra el número a tiempo',
  color:'#1f7f68',dark:'#1f7f68',
  icon:'<svg viewBox="0 0 48 48"><circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="4"/><path d="M30 30l12 12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="20" y="25" fill="#fff" font-family="Nunito,sans-serif" font-weight="900" font-size="14" text-anchor="middle">7</text></svg>',
  how:'Arriba verás un número. Búscalo entre todos los de abajo y tócalo antes de que se vacíe la barra de colores. Cuando aciertas, el tiempo se acorta un poquito; si se acaba, se alarga para que vayas a tu ritmo.',
  levels:{facil:'9 números del 1 al 20',medio:'16 números, algunos se parecen',dificil:'25 números, con menos tiempo'},
  start(ctx){
    const cfg=CFG[ctx.lvl];
    let round=0,errs=0,limit=cfg.t,times=[],raf=null,t0=0,cur=null,lock=false;
    ctx.stage.innerHTML=`<div class="qwrap"><div class="prog" id="rProg"></div><div class="target" id="rT"></div><div class="tbar"><div id="rBar"></div></div><div class="rgrid" id="rG"></div><div class="explain" id="rMsg"></div></div>`;
    const $=s=>ctx.stage.querySelector(s),G=$('#rG'),bar=$('#rBar'),wrap=ctx.stage.querySelector('.qwrap');
    function size(){const W=Math.min(620,wrap.clientWidth-28),H=wrap.clientHeight-200,s=Math.min((W-(cfg.n-1)*10)/cfg.n,(H-(cfg.n-1)*10)/cfg.n);
      G.style.gridTemplateColumns=`repeat(${cfg.n},${Math.max(52,Math.floor(s))}px)`;G.style.width='auto';G.style.fontSize=Math.round(Math.max(52,s)*.42)+'px'}
    const ro=new ResizeObserver(size);ro.observe(wrap);
    ctx.onExit=()=>{ro.disconnect();cancelAnimationFrame(raf)};
    function next(){
      if(round>=cfg.rounds){
        const avg=times.length?(times.reduce((a,b)=>a+b,0)/times.length/1000).toFixed(1).replace('.',','):'–';
        ctx.finish({errors:errs,limits:[1,4],text:`Has tardado de media ${avg} segundos.`});return;
      }
      cur=makeGrid(cfg);lock=false;
      $('#rProg').innerHTML=Array.from({length:cfg.rounds},(_,k)=>`<span class="${k<round?'done':k===round?'now':''}"></span>`).join('');
      $('#rT').innerHTML=`Toca el <span>${cur.target}</span>`;$('#rMsg').textContent='';
      G.innerHTML=cur.nums.map(n=>`<button class="rn" data-n="${n}">${n}</button>`).join('');
      size();t0=performance.now();tick();
    }
    function tick(){
      const left=1-(performance.now()-t0)/(limit*1000);
      bar.style.transform=`scaleX(${Math.max(0,left)})`;
      if(left<=0){timeout();return}
      raf=requestAnimationFrame(tick);
    }
    function timeout(){
      lock=true;errs++;ctx.sfx.bad();limit=Math.min(cfg.t*1.5,limit*1.15);
      const b=G.querySelector(`[data-n="${cur.target}"]`);b.classList.add('ok');
      $('#rMsg').textContent='¡Se acabó el tiempo! Estaba aquí.';$('#rMsg').style.color='var(--red)';
      round++;setTimeout(next,1800);
    }
    G.addEventListener('click',e=>{
      const b=e.target.closest('.rn');if(!b||lock)return;App.audio();
      if(+b.dataset.n===cur.target){
        lock=true;cancelAnimationFrame(raf);const ms=performance.now()-t0;times.push(ms);
        b.classList.add('ok');ctx.sfx.ok();limit=Math.max(1.5,limit*.92);
        $('#rMsg').style.color='';$('#rMsg').textContent=`¡Bien! ${(ms/1000).toFixed(1).replace('.',',')} segundos`;
        round++;setTimeout(next,900);
      }else{errs++;ctx.sfx.bad();ctx.vibrate();b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}
    });
    next();
  }
});
App._rapido={makeGrid,CFG};
})();
