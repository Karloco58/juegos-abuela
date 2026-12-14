/* Cuentas cruzadas: crucigrama matemático de arrastrar números */
(()=>{
const {rnd,pick,shuffle}=App.U;
const CFG={
  facil:{ops:['+','−'],max:20,eqs:8,ratio:1,minHide:8,bw:11,bh:13,boards:4},
  medio:{ops:['+','−','×'],max:50,eqs:10,ratio:1,minHide:10,bw:11,bh:13,boards:4},
  dificil:{ops:['+','−','×','÷'],max:100,eqs:12,ratio:1,minHide:12,bw:11,bh:13,boards:5}
};

/* ---------- generador ---------- */
function divs(n){const r=[];for(let d=2;d<=Math.min(12,n-1);d++)if(n%d===0&&n/d>=2)r.push(d);return r}
// [A,B,C] con el valor v en la posición k (0=A, 2=B, 4=C)
function makeEq(op,k,v,max){
  let A,B,C;
  if(op==='+'){
    if(k===4){if(v<2)return null;A=rnd(1,v-1);B=v-A;C=v}
    else{if(max-v<1)return null;const o=rnd(1,Math.min(max-v,Math.max(5,v*2)));if(k===0){A=v;B=o}else{A=o;B=v}C=A+B}
  }else if(op==='−'){
    if(k===0){if(v<2)return null;A=v;B=rnd(1,v-1);C=v-B}
    else{if(max-v<1)return null;const o=rnd(1,Math.min(max-v,Math.max(5,v*2)));if(k===2){B=v;C=o;A=v+C}else{C=v;B=o;A=v+B}}
  }else if(op==='×'){
    if(k===4){const d=divs(v);if(!d.length)return null;A=pick(d);B=v/A;C=v}
    else{const hi=Math.min(10,Math.floor(max/v));if(hi<2||v<2)return null;const o=rnd(2,hi);if(k===0){A=v;B=o}else{A=o;B=v}C=A*B}
  }else{ // ÷   A ÷ B = C  <=>  A = B·C
    if(k===0){const d=divs(v);if(!d.length)return null;A=v;B=pick(d);C=v/B}
    else{const hi=Math.min(10,Math.floor(max/v));if(hi<2||v<2)return null;const o=rnd(2,hi);if(k===2){B=v;C=o}else{C=v;B=o}A=B*C}
  }
  const r=[A,B,C];
  return r.every(x=>Number.isInteger(x)&&x>=1&&x<=max)?r:null;
}
/* Resolvedor por lógica: repite "si una cuenta tiene un solo hueco, ese número
   sale de las otras dos" hasta llenar el tablero. Devuelve true si lo consigue. */
function deducible(p,known){
  const k=known||p.cells.map(c=>c.t!=='n'||!c.h||c.f!=null);
  let prog=true;
  while(prog){
    prog=false;
    for(const e of p.eqs){
      const u=[e[0],e[2],e[4]].filter(i=>!k[i]);
      if(u.length===1){k[u[0]]=true;prog=true}
    }
  }
  return k.every(Boolean);
}
// casillas que ahora mismo tienen una única opción (para la pista)
function forced(p){
  const k=p.cells.map(c=>c.t!=='n'||!c.h||c.f!=null),out=[];
  for(const e of p.eqs){const u=[e[0],e[2],e[4]].filter(i=>!k[i]);if(u.length===1)out.push(u[0])}
  return[...new Set(out)];
}
function build(cfg){
  for(let attempt=0;attempt<400;attempt++){
    const g=new Map(),eqs=[];const K=(r,c)=>r+','+c;
    let mnR=0,mxR=0,mnC=0,mxC=0;
    const put=(sr,sc,dr,dc,op,v)=>{
      const id=eqs.length,keys=[];
      for(let i=0;i<5;i++){
        const r=sr+i*dr,c=sc+i*dc,k=K(r,c);keys.push(k);
        let cell=g.get(k);
        if(!cell){cell={r,c,t:i%2?(i===1?'o':'e'):'n',v:i===0?v[0]:i===1?op:i===2?v[1]:i===3?'=':v[2],eqs:[]};g.set(k,cell)}
        if(cell.t==='n')cell.eqs.push(id);
        mnR=Math.min(mnR,r);mxR=Math.max(mxR,r);mnC=Math.min(mnC,c);mxC=Math.max(mxC,c);
      }
      eqs.push({dr,dc,keys});
    };
    let first=null;const op0=pick(cfg.ops);
    for(let i=0;i<60&&!first;i++)first=makeEq(op0,pick([0,2,4]),rnd(2,cfg.max),cfg.max);
    if(!first)continue;
    const h0=Math.random()<.5;put(0,0,h0?0:1,h0?1:0,op0,first);
    let guard=0;
    while(eqs.length<cfg.eqs&&guard++<600){
      const nums=[...g.values()].filter(x=>x.t==='n'&&x.eqs.length===1);
      if(!nums.length)break;
      const P=pick(nums),old=eqs[P.eqs[0]],dr=old.dc,dc=old.dr,k=pick([0,2,4]);
      const sr=P.r-k*dr,sc=P.c-k*dc,op=pick(cfg.ops),v=makeEq(op,k,P.v,cfg.max);
      if(!v)continue;
      let ok=!g.has(K(sr-dr,sc-dc))&&!g.has(K(sr+5*dr,sc+5*dc));
      const mine=new Set();for(let i=0;i<5;i++)mine.add(K(sr+i*dr,sc+i*dc));
      for(let i=0;i<5&&ok;i++){
        if(i===k)continue;
        const r=sr+i*dr,c=sc+i*dc;
        if(g.has(K(r,c))){ok=false;break}
        for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=K(r+a,c+b);if(g.has(nk)&&!mine.has(nk)){ok=false;break}}
      }
      if(!ok)continue;
      const R0=Math.min(mnR,sr),R1=Math.max(mxR,sr+4*dr),C0=Math.min(mnC,sc),C1=Math.max(mxC,sc+4*dc);
      if(C1-C0+1>cfg.bw||R1-R0+1>cfg.bh)continue;
      put(sr,sc,dr,dc,op,v);
    }
    if(eqs.length<cfg.eqs)continue;
    const list=[...g.values()],idx=new Map(list.map((x,i)=>[x,i]));
    const cells=list.map(x=>({r:x.r-mnR,c:x.c-mnC,t:x.t,v:x.v,h:false,f:null}));
    const E=eqs.map(e=>e.keys.map(k=>idx.get(g.get(k))));
    // elegir huecos: se ocultan números uno a uno solo si el tablero sigue
    // pudiéndose resolver por lógica (siempre hay una casilla con una única opción)
    const nums=shuffle(cells.map((x,i)=>i).filter(i=>cells[i].t==='n'));
    const target=Math.round(nums.length*cfg.ratio);let hidden=0;
    const P={cells,eqs:E};
    for(const i of nums){
      if(hidden>=target)break;
      cells[i].h=true;
      if(deducible(P))hidden++;else cells[i].h=false;
    }
    // cada cuenta debe tener al menos un hueco
    if(E.some(e=>![e[0],e[2],e[4]].some(i=>cells[i].h)))continue;
    if(hidden<cfg.minHide)continue;
    const tiles=cells.filter(x=>x.h).map(x=>({v:x.v,u:false})).sort((a,b)=>a.v-b.v);
    return {W:mxC-mnC+1,H:mxR-mnR+1,cells,eqs:E,tiles};
  }
  return null;
}

/* ---------- comprobación: ¿se puede terminar el tablero? ----------
   Acepta cualquier número que deje todas las cuentas bien y que permita
   terminar el tablero con las fichas que quedan (búsqueda con vuelta atrás). */
function holds(op,a,b,c){
  if(a==null||b==null||c==null)return true;
  return op==='+'?a+b===c:op==='−'?a-b===c:op==='×'?a*b===c:b!==0&&a===b*c;
}
function eqsOf(p){if(!p._eo){p._eo=p.cells.map(()=>[]);p.eqs.forEach((e,k)=>[e[0],e[2],e[4]].forEach(i=>p._eo[i].push(k)))}return p._eo}
function solve(p,assign,pool,budget){
  // assign: valor de cada casilla hueco (o null); pool: {valor: cuántas fichas quedan}
  const eo=eqsOf(p),val=i=>p.cells[i].h?assign[i]:p.cells[i].v;
  const okAt=i=>eo[i].every(k=>{const e=p.eqs[k];return holds(p.cells[e[1]].v,val(e[0]),val(e[2]),val(e[4]))});
  let nodes=0;
  function rec(){
    if(++nodes>budget)throw new Error('budget');
    let best=null,bestC=null;
    for(let i=0;i<p.cells.length;i++){
      if(!p.cells[i].h||assign[i]!=null)continue;
      const cands=[];
      for(const v in pool){if(pool[v]>0){assign[i]=+v;if(okAt(i))cands.push(+v);assign[i]=null}}
      if(!cands.length)return false;
      if(!bestC||cands.length<bestC.length){best=i;bestC=cands;if(cands.length===1)break}
    }
    if(best===null)return true;
    for(const v of bestC){
      assign[best]=v;pool[v]--;
      if(rec())return true;
      pool[v]++;assign[best]=null;
    }
    return false;
  }
  return rec();
}
function state(p){
  const assign=p.cells.map(c=>c.h?c.f:null),pool={};
  p.tiles.forEach(t=>{if(!t.u)pool[t.v]=(pool[t.v]||0)+1});
  return{assign,pool};
}
// ¿se puede poner el valor v en la casilla ci?  Devuelve true / false
function canPlace(p,ci,v){
  const {assign,pool}=state(p);
  if(!pool[v])return false;
  assign[ci]=v;pool[v]--;
  const eo=eqsOf(p),val=i=>p.cells[i].h?assign[i]:p.cells[i].v;
  if(!eo[ci].every(k=>{const e=p.eqs[k];return holds(p.cells[e[1]].v,val(e[0]),val(e[2]),val(e[4]))}))return false;
  try{return solve(p,assign,pool,200000)}
  catch(e){ // por si acaso la búsqueda fuese demasiado larga: solo se acepta la solución prevista
    return v===p.cells[ci].v&&p.cells.every(c=>!c.h||c.f==null||c.f===c.v);
  }
}
// una forma de terminar el tablero desde donde está (para la pista)
function completion(p){
  const {assign,pool}=state(p);
  try{if(solve(p,assign,pool,200000))return assign}catch(e){}
  return null;
}

/* ---------- juego ---------- */
App.register({
  id:'cuentas',name:'Cuentas cruzadas',sub:'Arrastra los números a su hueco',
  color:'#c46f12',dark:'#c46f12',
  icon:'<svg viewBox="0 0 48 48"><g fill="#fff"><rect x="2" y="2" width="13" height="13" rx="3"/><rect x="17.5" y="2" width="13" height="13" rx="3" opacity=".6"/><rect x="33" y="2" width="13" height="13" rx="3"/><rect x="2" y="17.5" width="13" height="13" rx="3" opacity=".6"/><rect x="2" y="33" width="13" height="13" rx="3"/></g><g fill="#c46f12" font-family="Nunito,sans-serif" font-weight="900" font-size="12" text-anchor="middle"><text x="8.5" y="13">3</text><text x="39.5" y="13">7</text><text x="8.5" y="44">5</text></g><g stroke="#c46f12" stroke-width="2.4" stroke-linecap="round"><path d="M24 5v7M20.5 8.5h7M5 24h7"/></g></svg>',
  how:'Toca un número de abajo y arrástralo hasta un hueco. Si la cuenta sale bien, se queda en verde. Si no, vuelve a su sitio. También puedes tocar el número y después el hueco. Cada partida tiene varios tableros seguidos. Si te atascas, pulsa la bombilla.',
  levels:{facil:'4 tableros de sumas y restas',medio:'4 tableros con multiplicaciones',dificil:'5 tableros con las cuatro operaciones'},
  canResume:s=>!!(s&&s.p),
  start(ctx,saved){
    // con la tablet tumbada, tableros más anchos que altos para aprovechar la pantalla
    const land=innerWidth>innerHeight*1.1,base=CFG[ctx.lvl],cfg=land?Object.assign({},base,{bw:base.bh,bh:base.bw}):base;
    let G=saved||{lvl:ctx.lvl,idx:0,total:cfg.boards,err:0,hints:0,p:build(cfg)};
    const persist=()=>ctx.saveState(Object.assign(G,{secs:ctx.secs()}));
    persist();
    ctx.stage.innerHTML=`<div class="cz"><div class="cmain"><div class="prog" id="cProg" style="padding:10px 0 0"></div><div id="bw"><div id="board"></div></div></div><div class="cside"><div id="tray"></div>
      <div class="gfoot"><button class="fb hint" id="bHint"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2zM9 20h6v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/></svg>Pista</button>
      <button class="fb" id="bNew"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>Otra</button></div></div></div>`;
    const st=ctx.stage,board=st.querySelector('#board'),bw=st.querySelector('#bw'),tray=st.querySelector('#tray');
    let cs=60,sel=null,drag=null,nearEl=null,busy=false;
    const P=()=>G.p;

    function render(){
      const p=P();
      st.querySelector('#cProg').innerHTML=Array.from({length:G.total},(_,k)=>`<span class="${k<G.idx?'done':k===G.idx?'now':''}"></span>`).join('')+`<b style="margin-left:8px;font-size:18px">Tablero ${G.idx+1} de ${G.total}</b>`;
      board.innerHTML=p.cells.map((x,i)=>`<div class="c${x.h?' h':''}${x.h&&x.f!=null?' ok':''}" data-i="${i}" style="grid-row:${x.r+1};grid-column:${x.c+1}">${x.h?(x.f!=null?x.f:''):x.v}</div>`).join('');
      tray.innerHTML=p.tiles.map((t,i)=>`<button class="t${t.u?' used':''}" data-i="${i}" aria-label="Número ${t.v}">${t.v}</button>`).join('');
      tray.classList.toggle('many',p.tiles.length>10);
      size();
    }
    function size(){
      const p=P();if(!p||!bw.isConnected)return;
      const aw=bw.clientWidth-16,ah=bw.clientHeight-16;
      cs=Math.max(28,Math.floor(Math.min((aw-(p.W-1)*3)/p.W,(ah-(p.H-1)*3)/p.H,96)));
      board.style.gridTemplateColumns=`repeat(${p.W},${cs}px)`;
      board.style.gridTemplateRows=`repeat(${p.H},${cs}px)`;
      board.style.fontSize=Math.round(cs*(p.cells.some(x=>x.t==='n'&&x.v>99)?.42:.52))+'px';
    }
    const ro=new ResizeObserver(size);ro.observe(bw);
    ctx.onExit=()=>{ro.disconnect();if(drag&&drag.ghost)drag.ghost.remove();document.querySelectorAll('.ghost,.cfm').forEach(e=>e.remove());if(G.p)persist()};

    const holeEl=i=>board.querySelector(`.c[data-i="${i}"]`);
    const tileEl=i=>tray.querySelector(`.t[data-i="${i}"]`);
    function clearSel(){if(sel!==null){const e=tileEl(sel);if(e)e.classList.remove('sel')}sel=null}
    function goBack(ghost,tEl){
      const r=tEl.getBoundingClientRect();ghost.classList.add('back');
      requestAnimationFrame(()=>{ghost.style.left=r.left+'px';ghost.style.top=r.top+'px';ghost.style.transform='scale(1)'});
      setTimeout(()=>{ghost.remove();tEl.classList.remove('lift')},380);
    }
    function tryPlace(ti,ci,ghost){
      const p=P(),t=p.tiles[ti],c=p.cells[ci],tEl=tileEl(ti),cEl=holeEl(ci);
      clearSel();
      if(c.f!=null||t.u){if(ghost)goBack(ghost,tEl);return}
      if(canPlace(p,ci,t.v)){
        t.u=true;c.f=t.v;if(ghost)ghost.remove();
        tEl.classList.remove('lift');tEl.classList.add('used');
        cEl.textContent=c.f;cEl.classList.add('ok','pop');
        ctx.sfx.ok();persist();
        if(p.cells.every(x=>!x.h||x.f!=null))setTimeout(boardDone,700);
      }else{
        G.err++;persist();ctx.sfx.bad();ctx.vibrate();
        cEl.classList.add('bad');setTimeout(()=>cEl.classList.remove('bad'),500);
        const back=()=>{tEl.classList.remove('lift');tEl.classList.add('bad');setTimeout(()=>tEl.classList.remove('bad'),500)};
        if(ghost){goBack(ghost,tEl);setTimeout(back,380)}else back();
      }
    }
    function boardDone(){
      if(G.idx+1>=G.total){const r={errors:G.err,hints:G.hints,limits:[G.total,G.total*3],text:`Has completado ${G.total} tableros.`};G.p=null;ctx.clearState();ctx.finish(r);return}
      busy=true;
      bw.insertAdjacentHTML('beforeend',`<div class="cfm" style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(253,246,233,.85);z-index:5"><div style="text-align:center"><div class="qtitle" style="color:var(--green);font-size:40px">¡Tablero ${G.idx+1} terminado!</div><p style="font-size:22px">Vamos con el siguiente…</p></div></div>`);
      ctx.sfx.win();
      setTimeout(()=>{bw.querySelectorAll('.cfm').forEach(e=>e.remove());G.idx++;G.p=build(cfg);persist();busy=false;render()},1800);
    }
    function nearestHole(x,y){
      let best=null,bd=cs*0.95;
      board.querySelectorAll('.c.h:not(.ok)').forEach(e=>{const r=e.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(d<bd){bd=d;best=e}});
      return best;
    }
    function mark(e){if(nearEl===e)return;if(nearEl)nearEl.classList.remove('near');nearEl=e;if(e)e.classList.add('near')}

    tray.addEventListener('pointerdown',e=>{
      const t=e.target.closest('.t');if(busy||!t||t.classList.contains('used'))return;
      e.preventDefault();App.audio();
      const r=t.getBoundingClientRect();
      drag={el:t,i:+t.dataset.i,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,h:r.height,moved:false,ghost:null};
      try{t.setPointerCapture(e.pointerId)}catch(_){}
    });
    const move=e=>{
      if(!drag)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<10)return;
      if(!drag.moved){
        drag.moved=true;clearSel();ctx.sfx.pick();
        const g=drag.el.cloneNode(true);g.classList.add('ghost');g.classList.remove('sel');
        g.style.width=drag.w+'px';g.style.height=drag.h+'px';document.body.appendChild(g);
        drag.ghost=g;drag.el.classList.add('lift');
      }
      const L=e.clientX-drag.dx,T=e.clientY-drag.dy-24;
      drag.ghost.style.left=L+'px';drag.ghost.style.top=T+'px';
      mark(nearestHole(L+drag.w/2,T+drag.h/2));
    };
    const end=()=>{
      if(!drag)return;const d=drag;drag=null;mark(null);
      if(!d.moved){const was=sel===d.i;clearSel();if(!was){sel=d.i;d.el.classList.add('sel');ctx.sfx.pick()}return}
      const r=d.ghost.getBoundingClientRect(),h=nearestHole(r.left+r.width/2,r.top+r.height/2);
      if(h)tryPlace(d.i,+h.dataset.i,d.ghost);else goBack(d.ghost,d.el);
    };
    tray.addEventListener('pointermove',move);tray.addEventListener('pointerup',end);tray.addEventListener('pointercancel',end);
    board.addEventListener('click',e=>{const c=e.target.closest('.c.h:not(.ok)');if(!c||sel===null||busy)return;tryPlace(sel,+c.dataset.i,null)});

    st.querySelector('#bHint').onclick=()=>{
      if(busy)return;App.audio();const p=P(),sol=completion(p);if(!sol)return;
      const open=p.cells.map((x,i)=>i).filter(i=>p.cells[i].h&&p.cells[i].f==null);if(!open.length)return;
      const fc=forced(p),ci=fc.length?pick(fc):pick(open),ti=p.tiles.findIndex(t=>!t.u&&t.v===sol[ci]);if(ti<0)return;
      G.hints++;clearSel();busy=true;
      const tEl=tileEl(ti),cEl=holeEl(ci),a=tEl.getBoundingClientRect(),b=cEl.getBoundingClientRect();
      const g=tEl.cloneNode(true);g.classList.add('ghost','fly');g.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
      document.body.appendChild(g);tEl.classList.add('lift');
      requestAnimationFrame(()=>requestAnimationFrame(()=>{g.style.left=(b.left+b.width/2-a.width/2)+'px';g.style.top=(b.top+b.height/2-a.height/2)+'px'}));
      setTimeout(()=>{busy=false;tryPlace(ti,ci,g)},650);
    };
    st.querySelector('#bNew').onclick=()=>{
      if(busy)return;
      const started=G.idx>0||G.err>0||G.hints>0||P().cells.some(x=>x.h&&x.f!=null);
      const go=()=>{G={lvl:ctx.lvl,idx:0,total:cfg.boards,err:0,hints:0,p:build(cfg)};persist();render()};
      if(!started){go();return}
      App.confirm('¿Empezar otra partida?','Perderás la partida que llevas a medias.','Sí, empezar otra','No, seguir jugando').then(y=>{if(y)go()});
    };
    render();
  }
});
// para las pruebas automáticas
App._cuentas={build,canPlace,completion,CFG,holds,deducible,forced};
})();
