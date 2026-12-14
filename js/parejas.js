/* Parejas de cuentas: juego de memoria, cada cuenta con su resultado */
(()=>{
const {rnd,pick,shuffle}=App.U;
const CFG={facil:{pairs:6,ops:['+','−'],max:20},medio:{pairs:8,ops:['+','−','×'],max:50},dificil:{pairs:10,ops:['+','−','×','÷'],max:100}};
function makePair(op,max){
  let a,b,c;
  if(op==='+'){c=rnd(4,max);a=rnd(1,c-1);b=c-a}
  else if(op==='−'){a=rnd(5,max);b=rnd(1,a-1);c=a-b}
  else if(op==='×'){a=rnd(2,9);b=rnd(2,Math.min(10,Math.floor(max/a)));c=a*b}
  else{b=rnd(2,9);c=rnd(2,Math.min(10,Math.floor(max/b)));a=b*c}
  return{q:`${a} ${op} ${b}`,r:c};
}
function deal(cfg){
  const used=new Set(),pairs=[];let guard=0;
  while(pairs.length<cfg.pairs&&guard++<500){
    const p=makePair(cfg.ops[pairs.length%cfg.ops.length],cfg.max);
    if(used.has(p.r))continue;used.add(p.r);pairs.push(p);
  }
  return shuffle(pairs.flatMap((p,i)=>[{id:i,txt:p.q,op:true},{id:i,txt:String(p.r),op:false}]));
}
const backIcon='<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 21s-7-4.5-9.5-9C.8 8.6 3 4.5 6.8 4.5c2.2 0 3.6 1.3 5.2 3 1.6-1.7 3-3 5.2-3 3.8 0 6 4.1 4.3 7.5C19 16.5 12 21 12 21z"/></svg>';
App.register({
  id:'parejas',name:'Parejas',sub:'Encuentra cada cuenta con su resultado',
  color:'#7b5ea7',dark:'#7b5ea7',
  icon:'<svg viewBox="0 0 48 48"><rect x="3" y="8" width="19" height="28" rx="4" fill="#fff" transform="rotate(-8 12 22)"/><rect x="25" y="10" width="19" height="28" rx="4" fill="#fff" transform="rotate(8 34 24)"/><g fill="#7b5ea7" font-family="Nunito,sans-serif" font-weight="900" text-anchor="middle"><text x="12" y="27" font-size="9" transform="rotate(-8 12 22)">3+4</text><text x="34" y="30" font-size="14" transform="rotate(8 34 24)">7</text></g></svg>',
  how:'Las cartas están boca abajo. Toca dos cartas para darles la vuelta. Si una tiene una cuenta y la otra su resultado (por ejemplo 3 + 4 y 7), se quedan en verde. Si no, se vuelven a tapar: intenta recordar dónde estaba cada una.',
  levels:{facil:'12 cartas con sumas y restas',medio:'16 cartas con multiplicaciones',dificil:'20 cartas con las cuatro operaciones'},
  start(ctx){
    const cfg=CFG[ctx.lvl],cards=deal(cfg);
    let open=[],lock=false,errs=0,found=0;
    ctx.stage.innerHTML=`<div class="qwrap" style="justify-content:center"><h3 class="qtitle" id="pTitle">Busca las parejas</h3><div class="pgrid" id="pg"></div></div>`;
    const pg=ctx.stage.querySelector('#pg'),wrap=ctx.stage.querySelector('.qwrap');
    pg.innerHTML=cards.map((c,i)=>`<button class="pc" data-i="${i}" aria-label="Carta"><div class="in"><div class="ba">${backIcon}</div><div class="fa">${App.U.esc(c.txt)}</div></div></button>`).join('');
    function size(){
      const n=cards.length,W=wrap.clientWidth-28,H=wrap.clientHeight-90;let best=0,bc=4;
      for(let cols=3;cols<=7;cols++){const rows=Math.ceil(n/cols),s=Math.min((W-(cols-1)*10)/cols,(H-(rows-1)*10)/rows);if(s>best){best=s;bc=cols}}
      best=Math.max(60,Math.min(best,190));
      pg.style.gridTemplateColumns=`repeat(${bc},${Math.floor(best)}px)`;pg.style.width='auto';
      pg.querySelectorAll('.fa').forEach(f=>f.style.fontSize=Math.round(best*(f.textContent.length>3?.24:.4))+'px');
    }
    const ro=new ResizeObserver(size);ro.observe(wrap);ctx.onExit=()=>ro.disconnect();
    pg.addEventListener('click',e=>{
      const b=e.target.closest('.pc');if(!b||lock)return;App.audio();
      const i=+b.dataset.i;if(b.classList.contains('up')||b.classList.contains('ok'))return;
      b.classList.add('up');ctx.sfx.flip();open.push(i);
      if(open.length<2)return;
      const [x,y]=open,A=cards[x],B=cards[y],ex=pg.children[x],ey=pg.children[y];open=[];
      if(A.id===B.id&&A.op!==B.op){
        setTimeout(()=>{ex.classList.add('ok');ey.classList.add('ok');ctx.sfx.ok();found++;
          if(found===cfg.pairs)setTimeout(()=>ctx.finish({errors:errs,limits:[cfg.pairs,cfg.pairs*2],text:`Has encontrado las ${cfg.pairs} parejas.`}),700)},350);
      }else{
        lock=true;errs++;
        setTimeout(()=>{ex.classList.add('bad');ey.classList.add('bad');ctx.sfx.bad()},450);
        setTimeout(()=>{ex.classList.remove('up','bad');ey.classList.remove('up','bad');lock=false},1700);
      }
    });
  }
});
App._parejas={deal,CFG};
})();
