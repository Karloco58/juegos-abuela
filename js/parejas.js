/* Parejas: memoria. Fácil: cuenta con su resultado. Medio y difícil: dos cuentas que dan lo mismo.
   Difícil: a mitad de partida, las cartas tapadas cambian de sitio. */
(()=>{
const {rnd,pick,shuffle}=App.U;
const CFG={
  facil:{pairs:8,ops:['+','−','×'],max:40,equiv:false,move:false},
  medio:{pairs:10,ops:['+','−','×'],max:60,equiv:true,move:false},
  dificil:{pairs:12,ops:['+','−','×','÷'],max:80,equiv:true,move:true}
};
// una cuenta que da v con la operación op (o null si no se puede)
function expr(v,op){
  if(op==='+'){if(v<3)return null;const a=rnd(1,v-1);return`${a} + ${v-a}`}
  if(op==='−'){const b=rnd(2,25);return`${v+b} − ${b}`}
  if(op==='×'){const d=[];for(let i=2;i<=10;i++)if(v%i===0&&v/i>=2&&v/i<=12)d.push(i);if(!d.length)return null;const a=pick(d);return`${a} × ${v/a}`}
  const b=rnd(2,6);return v*b<=150?`${v*b} ÷ ${b}`:null;
}
function deal(cfg,pairs){
  const used=new Set(),list=[];let guard=0;
  while(list.length<pairs&&guard++<2000){
    const v=cfg.equiv?pick([12,14,15,16,18,20,21,24,27,28,30,32,35,36,40,42,45,48,54,56,60,63,64,72]):rnd(4,cfg.max);
    if(used.has(v))continue;
    if(cfg.equiv){
      const ops=shuffle(cfg.ops.slice());let a=null,b=null,oa;
      for(const o of ops){a=expr(v,o);if(a){oa=o;break}}
      for(const o of ops){if(o===oa)continue;b=expr(v,o);if(b)break}
      if(!a||!b)continue;
      used.add(v);list.push([a,b,v]);
    }else{
      const a=expr(v,cfg.ops[list.length%cfg.ops.length]);if(!a)continue;
      used.add(v);list.push([a,String(v),v]);
    }
  }
  return shuffle(list.flatMap((p,i)=>[{id:i,txt:p[0],v:p[2]},{id:i,txt:p[1],v:p[2]}]));
}
const backIcon='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12h6M12 9v6"/></svg>';
App.register({
  id:'parejas',name:'Parejas',sub:'Memoria con cuentas',
  color:'#7b5ea7',dark:'#7b5ea7',
  icon:'<svg viewBox="0 0 48 48"><rect x="3" y="8" width="19" height="28" rx="4" fill="#fff" transform="rotate(-8 12 22)"/><rect x="25" y="10" width="19" height="28" rx="4" fill="#fff" transform="rotate(8 34 24)"/><g fill="#7b5ea7" font-family="Nunito,sans-serif" font-weight="900" text-anchor="middle"><text x="12" y="27" font-size="9" transform="rotate(-8 12 22)">3+4</text><text x="34" y="30" font-size="14" transform="rotate(8 34 24)">7</text></g></svg>',
  how:'Las cartas están boca abajo. Toca dos para darles la vuelta. En fácil hay que juntar cada cuenta con su resultado (3 + 4 con 7). En medio y difícil hay que juntar dos cuentas que dan lo mismo (6 × 4 con 30 − 6). Si aciertas, se quedan en verde; si no, se tapan otra vez. En difícil, a mitad de partida las cartas tapadas cambian de sitio. Si te sale muy bien, la siguiente partida tendrá más cartas.',
  levels:{facil:'Unas 16 cartas: cuenta y resultado',medio:'Unas 20 cartas: cuentas que dan lo mismo',dificil:'Unas 24 cartas que además se mueven'},
  start(ctx){
    const cfg=CFG[ctx.lvl],key='parejas-'+ctx.lvl;
    // dificultad adaptativa entre partidas: ±2 parejas según cómo fue la anterior
    const pairs=Math.max(6,Math.min(15,App.store(key)||cfg.pairs));
    const cards=deal(cfg,pairs),n=pairs;
    let open=[],lock=false,errs=0,found=0,moved=false;
    ctx.stage.innerHTML=`<div class="qwrap" style="justify-content:center"><h3 class="qtitle" id="pTitle">Busca las parejas (${n})</h3><div class="pgrid" id="pg"></div><div class="explain" id="pMsg"></div></div>`;
    const pg=ctx.stage.querySelector('#pg'),wrap=ctx.stage.querySelector('.qwrap'),msg=ctx.stage.querySelector('#pMsg');
    let order=cards.map((c,i)=>i); // posición en pantalla -> carta
    function draw(){
      pg.innerHTML=order.map(ci=>{const c=cards[ci];return`<button class="pc${c.ok?' ok':''}" data-c="${ci}" aria-label="Carta"><div class="in"><div class="ba">${backIcon}</div><div class="fa">${App.U.esc(c.txt)}</div></div></button>`}).join('');size();
    }
    function size(){
      const N=cards.length,W=wrap.clientWidth-28,H=wrap.clientHeight-120;let best=0,bc=4;
      for(let cols=3;cols<=8;cols++){const rows=Math.ceil(N/cols),s=Math.min((W-(cols-1)*10)/cols,(H-(rows-1)*10)/rows);if(s>best){best=s;bc=cols}}
      best=Math.max(56,Math.min(best,180));
      pg.style.gridTemplateColumns=`repeat(${bc},${Math.floor(best)}px)`;pg.style.width='auto';
      pg.querySelectorAll('.fa').forEach(f=>f.style.fontSize=Math.round(best*(f.textContent.length>6?.2:f.textContent.length>3?.24:.4))+'px');
    }
    const ro=new ResizeObserver(size);ro.observe(wrap);ctx.onExit=()=>ro.disconnect();
    const el=ci=>pg.querySelector(`.pc[data-c="${ci}"]`);
    function shuffleHidden(){
      // las cartas tapadas intercambian sus sitios; las acertadas se quedan
      const slots=order.map((ci,k)=>k).filter(k=>!cards[order[k]].ok),ids=shuffle(slots.map(k=>order[k]));
      slots.forEach((k,j)=>order[k]=ids[j]);
      pg.style.transition='opacity .4s';pg.style.opacity='0';
      setTimeout(()=>{draw();pg.style.opacity='1';msg.textContent='¡Las cartas tapadas han cambiado de sitio!';ctx.sfx.flip();lock=false},450);
    }
    pg.addEventListener('click',e=>{
      const b=e.target.closest('.pc');if(!b||lock)return;App.audio();
      const ci=+b.dataset.c;if(b.classList.contains('up')||cards[ci].ok)return;
      b.classList.add('up');ctx.sfx.flip();open.push(ci);
      if(open.length<2)return;
      const [x,y]=open;open=[];
      if(cards[x].id===cards[y].id){
        cards[x].ok=cards[y].ok=true;
        setTimeout(()=>{el(x).classList.add('ok');el(y).classList.add('ok');ctx.sfx.ok();found++;msg.textContent='';
          if(found===n){
            const next=errs<=n?n+2:errs>n*2?n-2:n;App.store(key,Math.max(6,Math.min(15,next)));
            setTimeout(()=>ctx.finish({errors:errs,limits:[n,n*2],text:`Has encontrado las ${n} parejas.${next>n?' La próxima tendrá más cartas.':''}`}),700);
          }else if(cfg.move&&!moved&&found>=Math.floor(n/2)){moved=true;lock=true;setTimeout(shuffleHidden,900)}
        },350);
      }else{
        lock=true;errs++;
        setTimeout(()=>{el(x).classList.add('bad');el(y).classList.add('bad');ctx.sfx.bad()},450);
        setTimeout(()=>{el(x).classList.remove('up','bad');el(y).classList.remove('up','bad');lock=false},1700);
      }
    });
    draw();
  }
});
App._parejas={deal,CFG,expr};
})();
