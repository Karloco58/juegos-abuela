/* La compra: memoriza los productos, cantidades, ofertas y precios, y responde */
(()=>{
const {rnd,pick,shuffle,euro,esc}=App.U;
const I=(b)=>`<svg viewBox="0 0 64 64">${b}</svg>`;
const PROD=[
  {n:'Pan',a:'el pan',i:I('<path d="M8 40c0-14 10-22 24-22s24 8 24 22v6H8z" fill="#d9a05b"/><path d="M20 26l-4 8M32 23v9M44 26l4 8" stroke="#a8692b" stroke-width="3" stroke-linecap="round"/>')},
  {n:'Leche',a:'la leche',i:I('<path d="M20 20l6-10h12l6 10v38H20z" fill="#fff" stroke="#5aa9e6" stroke-width="3"/><rect x="20" y="32" width="24" height="12" fill="#5aa9e6"/>')},
  {n:'Huevos',a:'los huevos',i:I('<ellipse cx="22" cy="36" rx="11" ry="14" fill="#f6e3c6" stroke="#c9a77a" stroke-width="2"/><ellipse cx="42" cy="36" rx="11" ry="14" fill="#fff6ea" stroke="#c9a77a" stroke-width="2"/>')},
  {n:'Manzanas',a:'las manzanas',i:I('<path d="M32 22c-6-6-20-4-20 12 0 14 10 22 20 18 10 4 20-4 20-18 0-16-14-18-20-12z" fill="#e0453a"/><path d="M32 22c0-6 2-10 6-12" stroke="#6b4a2a" stroke-width="3" fill="none"/><path d="M36 16c6-4 10-2 12 0-4 4-8 4-12 0z" fill="#4caf6a"/>')},
  {n:'Queso',a:'el queso',i:I('<path d="M8 44l40-24 8 6v18z" fill="#f7c948"/><path d="M8 44h48v8H8z" fill="#e8b330"/><circle cx="34" cy="38" r="3" fill="#e8b330"/><circle cx="46" cy="34" r="2.5" fill="#e8b330"/>')},
  {n:'Tomates',a:'los tomates',i:I('<circle cx="32" cy="36" r="18" fill="#e8483a"/><path d="M24 20l8 6 8-6-4 8h-8z" fill="#3d8b3d"/>')},
  {n:'Plátanos',a:'los plátanos',i:I('<path d="M10 20c4 22 22 32 44 26-16-2-28-12-34-28z" fill="#f7d33c" stroke="#c9a400" stroke-width="2"/>')},
  {n:'Pescado',a:'el pescado',i:I('<path d="M6 32c10-12 30-14 42 0-12 14-32 12-42 0z" fill="#7fb3d5"/><path d="M48 32l10-10v20z" fill="#5b93b8"/><circle cx="16" cy="30" r="2.5" fill="#1d3b52"/>')},
  {n:'Café',a:'el café',i:I('<path d="M14 24h32v18a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12z" fill="#8a5a3b"/><path d="M46 28h4a6 6 0 0 1 0 12h-4" stroke="#8a5a3b" stroke-width="4" fill="none"/><path d="M24 12c-2 4 2 6 0 10M34 12c-2 4 2 6 0 10" stroke="#b8977e" stroke-width="3" fill="none" stroke-linecap="round"/>')},
  {n:'Arroz',a:'el arroz',i:I('<path d="M18 14h28l4 40H14z" fill="#f2efe6" stroke="#c9a77a" stroke-width="2.5"/><rect x="20" y="28" width="24" height="12" rx="2" fill="#e8664f"/>')},
  {n:'Naranjas',a:'las naranjas',i:I('<circle cx="32" cy="36" r="18" fill="#f59a23"/><circle cx="26" cy="30" r="2" fill="#fbc77a"/><circle cx="36" cy="40" r="2" fill="#fbc77a"/><path d="M32 18c4-4 8-4 10-2-4 4-8 4-10 2z" fill="#4caf6a"/>')},
  {n:'Yogures',a:'los yogures',i:I('<path d="M16 20h14l-2 32H18zM34 20h14l-2 32H36z" fill="#fff" stroke="#b86cc7" stroke-width="2.5"/><path d="M16 20h14M34 20h14" stroke="#b86cc7" stroke-width="5"/>')},
  {n:'Patatas',a:'las patatas',i:I('<ellipse cx="24" cy="38" rx="14" ry="11" fill="#c99a5b"/><ellipse cx="42" cy="34" rx="12" ry="10" fill="#d8ab6c"/><circle cx="20" cy="36" r="1.5" fill="#8a6230"/><circle cx="44" cy="32" r="1.5" fill="#8a6230"/>')},
  {n:'Aceite',a:'el aceite',i:I('<path d="M26 8h12v8l4 6v34H22V22l4-6z" fill="#d7c83a" stroke="#8f8a1e" stroke-width="2.5"/><rect x="24" y="32" width="16" height="12" fill="#4c8b3a"/>')}
];
const T=[
  {n:3,price:()=>rnd(1,6),offer:false,qty:false,q:['total','precio','caro'],steps:[1,2]},
  {n:4,price:()=>rnd(1,9),offer:false,qty:false,q:['total','precio','cambio','dos','cual'],steps:[1,2]},
  {n:5,price:()=>rnd(1,19)/2,offer:true,qty:true,q:['total','cambio','precio','cual','oferta'],steps:[.5,1]},
  {n:6,price:()=>rnd(5,99)/10,offer:true,qty:true,q:['total','cambio','dos','oferta','precio'],steps:[.1,.5,1]}
];
const r2=x=>Math.round(x*100)/100;
const OFF={
  '3x2':{qty:3,cost:p=>2*p,txt:'3x2',how:'Te llevas 3 y pagas 2'},
  '-20':{qty:1,cost:p=>r2(p*.8),txt:'−20 %',how:'20 % de descuento'},
  'mitad':{qty:2,cost:p=>r2(p*1.5),txt:'2ª a mitad',how:'La segunda unidad a mitad de precio'}
};
function round(tier){
  const t=T[tier];
  const items=shuffle(PROD.slice()).slice(0,t.n).map(p=>({...p,p:r2(t.price()),q:1,off:null}));
  if(new Set(items.map(x=>x.p)).size<items.length)return round(tier);
  if(t.qty)items.forEach(x=>{if(Math.random()<.35)x.q=2});
  if(t.offer){const o=pick(items),k=pick(tier===3?Object.keys(OFF):['3x2','-20']);o.off=k;o.q=OFF[k].qty}
  items.forEach(x=>x.cost=x.off?OFF[x.off].cost(x.p):r2(x.p*x.q));
  const total=r2(items.reduce((a,x)=>a+x.cost,0));
  const near=v=>{const out=[];t.steps.forEach(s=>{out.push(r2(v+s),r2(v-s),r2(v+2*s))});return out.filter(x=>x>0&&x!==v)};
  const opts=(ans,extra)=>{const o=App.options(euro(ans),near(ans).concat(extra||[]).map(euro));return o};
  const line=x=>`${x.q>1?x.q+' × ':''}${euro(x.p)}${x.off?` (${OFF[x.off].txt})`:''}`;
  const memo={title:'Fíjate bien en la compra',btn:'Ya me acuerdo, tápala',
    html:`<div class="cart">${items.map(x=>`<div class="prod">${x.i}<b>${esc(x.n)}</b>${x.q>1?`<small>${x.q} unidades</small>`:''}<span>${euro(x.p)}</span>${x.q>1?'<small>cada una</small>':''}${x.off?`<em>${OFF[x.off].txt}</em>`:''}</div>`).join('')}</div>`};
  const cover=`<div class="covered">La compra está tapada.<br>¿Te acuerdas?</div>`;
  let kind=pick(t.q);
  const simple=items.filter(x=>x.q===1&&!x.off);
  if(kind==='dos'&&simple.length<2)kind='total';
  if(kind==='oferta'&&!items.some(x=>x.off))kind='total';
  const art=x=>x.a,verb=x=>/^l[oa]s /.test(x.a)?'costaban':'costaba';
  if(kind==='total')return{memo,title:'¿Cuánto cuesta toda la compra?',html:cover,...opts(total),explain:`${items.map(line).join(' + ')} = ${euro(total)}`};
  if(kind==='precio'){const it=pick(items);return{memo,title:`¿Cuánto ${verb(it)} ${art(it)}${it.q>1?' (cada unidad)':''}?`,html:cover,...opts(it.p,items.filter(x=>x!==it).map(x=>x.p)),explain:`${it.n}: ${euro(it.p)}`}}
  if(kind==='cambio'){const bill=[10,20,50].find(b=>b>total)||100,ch=r2(bill-total);return{memo,title:`Pagas todo con un billete de ${bill} €. ¿Cuánto te devuelven?`,html:cover,...opts(ch),explain:`La compra cuesta ${euro(total)}, así que te devuelven ${bill} € − ${euro(total)} = ${euro(ch)}`}}
  if(kind==='dos'){const [x,y]=shuffle(simple.slice()).slice(0,2),s=r2(x.p+y.p);return{memo,title:`¿Cuánto cuestan juntos ${art(x)} y ${art(y)}?`,html:cover,...opts(s),explain:`${euro(x.p)} + ${euro(y.p)} = ${euro(s)}`}}
  if(kind==='cual'){const it=pick(items),o=App.options(it.n,items.filter(x=>x!==it).map(x=>x.n));return{memo,title:`¿Qué producto costaba ${euro(it.p)}?`,html:cover,...o,explain:`${it.n}: ${euro(it.p)}`}}
  if(kind==='oferta'){const it=items.find(x=>x.off);return{memo,title:`${art(it)[0].toUpperCase()+art(it).slice(1)} ${/^l[oa]s /.test(it.a)?'estaban':'estaba'} en oferta (${OFF[it.off].txt}). ¿Cuánto pagas por ${({el:'él',la:'ella',los:'ellos',las:'ellas'})[it.a.split(' ')[0]]}?`,html:cover,...opts(it.cost,[r2(it.p*it.q)]),explain:`${OFF[it.off].how}: pagas ${euro(it.cost)} en vez de ${euro(r2(it.p*it.q))}`}}
  const top=items.reduce((a,x)=>x.p>a.p?x:a),o=App.options(top.n,items.filter(x=>x!==top).map(x=>x.n));
  return{memo,title:'¿Qué era lo más caro?',html:cover,...o,explain:`${top.n}: ${euro(top.p)}`};
}
App.register({
  id:'compra',name:'La compra',sub:'Recuerda precios y ofertas',
  color:'#c9483a',dark:'#c9483a',
  icon:'<svg viewBox="0 0 48 48"><path d="M4 8h6l5 24h24l5-16H13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18" cy="40" r="3.5" fill="#fff"/><circle cx="36" cy="40" r="3.5" fill="#fff"/><text x="28" y="27" fill="#fff" font-family="Nunito,sans-serif" font-weight="900" font-size="11" text-anchor="middle">€</text></svg>',
  how:'Primero verás la compra: productos, cuántas unidades, precios y alguna oferta (3x2, −20 %, la segunda a mitad de precio). Fíjate bien y pulsa "Ya me acuerdo". La compra se tapa y te pregunto: cuánto cuesta todo, cuánto te devuelven, qué costaba algo… Si aciertas seguido, la lista se hace más larga y con céntimos. Son 10 compras.',
  levels:{facil:'Empieza con 3 productos y euros enteros',medio:'Empieza con 4 productos y la vuelta',dificil:'Empieza con 5 productos, unidades y ofertas'},
  start(ctx){App.quiz(ctx,{rounds:10,limits:[1,4],make:(i,tier)=>round(tier)})}
});
App._compra={round,T};
})();
