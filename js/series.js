/* Series: completa la serie (números, letras, días, meses y fichas de dominó) */
(()=>{
const {rnd,pick,shuffle}=App.U;
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const near=(a,step)=>[a+1,a-1,a+2,a-2,a+step,a-step,a+10,a-10,a+2*step].filter(x=>x>=0&&x!==a);

/* ficha de dominó (vertical) con los puntos de a (arriba) y b (abajo) */
const PIPS={0:[],1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[0,2],[2,0],[2,2]],5:[[0,0],[0,2],[1,1],[2,0],[2,2]],6:[[0,0],[0,2],[1,0],[1,2],[2,0],[2,2]]};
function half(n,y){return PIPS[n].map(([r,c])=>`<circle cx="${8+c*12}" cy="${y+8+r*12}" r="4.2"/>`).join('')}
function domino(a,b){return`<svg viewBox="0 0 40 80" style="height:2.4em"><rect x="1.5" y="1.5" width="37" height="77" rx="6" fill="#fff" stroke="#3b2a14" stroke-width="3"/><path d="M6 40h28" stroke="#3b2a14" stroke-width="2.5"/><g fill="#3b2a14">${half(a,1)}${half(b,41)}</g></svg>`}

// Cada generador devuelve {seq, distract, explain, word?, dom?}
const G={
  sube:()=>{const s=rnd(1,15),d=rnd(2,6);const seq=Array.from({length:5},(_,i)=>s+i*d);return{seq,distract:near(seq[4],d),explain:`Va sumando ${d} cada vez.`}},
  baja:()=>{const d=rnd(3,8),s=d*5+rnd(5,30);const seq=Array.from({length:5},(_,i)=>s-i*d);return{seq,distract:near(seq[4],d),explain:`Va restando ${d} cada vez.`}},
  dias:()=>{const d=pick([1,2]),s=rnd(0,6);const seq=Array.from({length:5},(_,i)=>DIAS[(s+i*d)%7]);const k=(s+4*d)%7;return{seq,distract:[DIAS[(k+1)%7],DIAS[(k+6)%7],DIAS[(k+2)%7],DIAS[(k+5)%7]],explain:d===1?'Los días de la semana, en orden.':'Los días de la semana, saltando uno.',word:true}},
  meses:()=>{const d=pick([1,2,3]),s=rnd(0,11);const seq=Array.from({length:5},(_,i)=>MESES[(s+i*d)%12]);const k=(s+4*d)%12;return{seq,distract:[MESES[(k+1)%12],MESES[(k+11)%12],MESES[(k+2)%12],MESES[(k+10)%12]],explain:d===1?'Los meses en orden.':d===2?'Los meses saltando uno.':'Los meses saltando dos.',word:true}},
  crece:()=>{const s=rnd(1,10),d=rnd(1,3);const seq=[s];for(let i=1;i<6;i++)seq.push(seq[i-1]+d+i-1);return{seq,distract:near(seq[5],2),explain:`Cada vez suma uno más: +${d}, +${d+1}, +${d+2}…`}},
  dobles:()=>{const s=rnd(2,6);const seq=Array.from({length:5},(_,i)=>s*2**i);return{seq,distract:near(seq[4],s).concat(seq[3]*3),explain:'Cada número es el doble del anterior.'}},
  mitades:()=>{const e=rnd(2,7);const seq=Array.from({length:5},(_,i)=>e*2**(4-i));return{seq,distract:[e+1,e+2,e+3,e*3,e-1].filter(x=>x>0),explain:'Cada número es la mitad del anterior.'}},
  letras2:()=>{const d=2,s=rnd(0,ABC.length-1-5*d);const seq=Array.from({length:5},(_,i)=>ABC[s+i*d]);const k=s+4*d;return{seq,distract:[ABC[k+1],ABC[k-1],ABC[k+2],ABC[k-2]].filter(Boolean),explain:'Salta una letra cada vez.'}},
  alterna:()=>{const a=rnd(10,30),u=rnd(3,7),dn=rnd(1,u-1);const seq=[a];for(let i=1;i<6;i++)seq.push(seq[i-1]+(i%2?u:-dn));return{seq,distract:near(seq[5],u).concat(seq[4]-dn),explain:`Sube ${u} y baja ${dn}, una y otra vez.`}},
  dos:()=>{const a=rnd(1,6),b=rnd(20,40),da=rnd(2,4),db=rnd(2,5);const seq=[a,b,a+da,b-db,a+2*da,b-2*db,a+3*da];return{seq,distract:near(seq[6],da).concat(b-3*db),explain:`Son dos series mezcladas: una sube ${da} y la otra baja ${db}.`}},
  triples:()=>{const s=rnd(1,4);const seq=Array.from({length:5},(_,i)=>s*3**i);return{seq,distract:near(seq[4],seq[3]).concat(seq[4]-seq[3]),explain:'Cada número es el triple del anterior.'}},
  fibo:()=>{let a=rnd(1,5),b=rnd(2,6);const seq=[a,b];while(seq.length<7)seq.push(seq.at(-1)+seq.at(-2));return{seq,distract:near(seq[6],seq[4]),explain:'Cada número es la suma de los dos anteriores.'}},
  cuadrados:()=>{const s=rnd(2,6);const seq=Array.from({length:5},(_,i)=>(s+i)**2);return{seq,distract:near(seq[4],s+4).concat((s+4)*(s+3)),explain:`Son ${s}×${s}, ${s+1}×${s+1}, ${s+2}×${s+2}…`}},
  letras3:()=>{const d=pick([3,4]),s=rnd(0,ABC.length-1-4*d);const seq=Array.from({length:5},(_,i)=>ABC[s+i*d]);const k=s+4*d;return{seq,distract:[ABC[k+1],ABC[k-1],ABC[k+2],ABC[k-2]].filter(Boolean),explain:`Salta ${d-1} letras cada vez.`}},
  letrasAtras:()=>{const d=pick([2,3]),s=rnd(4*d,ABC.length-1);const seq=Array.from({length:5},(_,i)=>ABC[s-i*d]);const k=s-4*d;return{seq,distract:[ABC[k+1],ABC[k-1],ABC[k+2],ABC[k-2]].filter(Boolean),explain:`Va hacia atrás saltando ${d-1} ${d===2?'letra':'letras'}.`}},
  domino:()=>{ // arriba suma, abajo suma o resta (después del 6 viene el 0)
    const a=rnd(0,6),b=rnd(0,6),ua=pick([1,2]),ub=pick([-1,1]);
    const seq=Array.from({length:5},(_,i)=>[(a+i*ua)%7,((b+i*ub)%7+7)%7]);
    const ans=seq[4],d=[[ans[0],(ans[1]+1)%7],[(ans[0]+1)%7,ans[1]],[ans[1],ans[0]],[(ans[0]+6)%7,ans[1]],[ans[0],(ans[1]+6)%7]];
    return{seq,distract:d,dom:true,explain:`Arriba ${ua===1?'suma un punto':'suma dos puntos'} y abajo ${ub===1?'suma uno':'resta uno'} (después del 6 viene el 0).`};
  },
  doblaMas:()=>{const s=rnd(1,4),k=pick([1,2,-1]);const seq=[s];for(let i=1;i<5;i++)seq.push(seq[i-1]*2+k);if(seq.some(x=>x<=0))return G.doblaMas();return{seq,distract:near(seq[4],2).concat(seq[3]*2),explain:`Cada número es el doble del anterior ${k>0?'más '+k:'menos '+(-k)}.`}},
  crece2:()=>{const s=rnd(1,6);const seq=[s];for(let i=1;i<6;i++)seq.push(seq[i-1]+2*i);return{seq,distract:near(seq[5],2).concat(seq[5]+2),explain:'Suma 2, luego 4, luego 6, luego 8…'}},
  dosMult:()=>{const a=rnd(1,3),b=rnd(60,99);const seq=[a,b,a*2,b-7,a*4,b-14,a*8];return{seq,distract:near(seq[6],a*2).concat(a*6),explain:'Dos series mezcladas: una se dobla y la otra resta 7.'}},
  primos:()=>{const P=[2,3,5,7,11,13,17,19,23,29,31,37,41,43],s=rnd(0,6);const seq=P.slice(s,s+5);return{seq,distract:near(seq[4],2).filter(x=>!P.includes(x)),explain:'Son números primos: solo se dividen entre 1 y entre sí mismos.'}}
};
const TIERS=[
  ['sube','baja','dias','meses','sube','crece'],
  ['crece','dobles','mitades','letras2','alterna','meses','domino'],
  ['dos','triples','fibo','cuadrados','letras3','domino','letrasAtras'],
  ['doblaMas','crece2','dosMult','fibo','primos','domino','letrasAtras']
];
function question(tier){
  const s=G[pick(TIERS[tier])]();
  const n=s.seq.length,gap=tier===0||s.dom?n-1:(Math.random()<.5?n-1:rnd(1,n-2));
  const key=x=>s.dom?x.join('-'):String(x);
  const ans=s.seq[gap];
  let d=gap===n-1?s.distract:(typeof ans==='number'?near(ans,2):s.distract.concat(s.seq.filter((x,k)=>k!==gap)));
  d=d.filter(x=>x!=null&&key(x)!==key(ans));
  const seen=new Set([key(ans)]),dd=[];for(const x of shuffle(d.slice()))if(!seen.has(key(x))){seen.add(key(x));dd.push(x)}
  // por si faltan distractores (letras al principio o al final del abecedario…)
  let g=0;while(dd.length<3&&g++<200){
    const x=s.dom?[rnd(0,6),rnd(0,6)]:typeof ans==='number'?ans+rnd(-6,6):ans.length===1?pick(ABC):pick(s.seq.concat(DIAS,MESES).filter(w=>typeof w==='string'&&w.length>1));
    if(x!=null&&(typeof x!=='number'||x>=0)&&!seen.has(key(x))){seen.add(key(x));dd.push(x)}
  }
  const opts=shuffle([ans,...dd.slice(0,3)]);
  const show=x=>s.dom?domino(x[0],x[1]):App.U.esc(x);
  const html=`<div class="qbox">${s.seq.map((x,k)=>`<div class="item${s.word?' word':''}${k===gap?' q':''}">${k===gap?'?':show(x)}</div>`).join('')}</div>`;
  return{title:'¿Qué falta en el hueco?',html,options:opts.map(key),optionsHTML:s.dom?opts.map(show):null,answer:opts.findIndex(x=>key(x)===key(ans)),explain:s.explain};
}
App.register({
  id:'series',name:'Series',sub:'¿Qué viene después?',
  color:'#2f7fb5',dark:'#2f7fb5',
  icon:'<svg viewBox="0 0 48 48"><g fill="#fff"><rect x="1" y="15" width="10" height="18" rx="3"/><rect x="13" y="15" width="10" height="18" rx="3"/><rect x="25" y="15" width="10" height="18" rx="3"/></g><rect x="37" y="15" width="10" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 2"/><g fill="#2f7fb5" font-family="Nunito,sans-serif" font-weight="900" font-size="11" text-anchor="middle"><text x="6" y="28">2</text><text x="18" y="28">4</text><text x="30" y="28">6</text></g><text x="42" y="29" fill="#fff" font-family="Nunito,sans-serif" font-weight="900" font-size="13" text-anchor="middle">?</text></svg>',
  how:'Mira la fila de números, letras, días o fichas de dominó y descubre la regla. El hueco con la interrogación puede estar al final o en medio. Toca la respuesta. Si aciertas tres seguidas a la primera, la dificultad sube; si te cuesta, baja. Son 12 preguntas.',
  levels:{facil:'Empieza con sumas, restas, días y meses',medio:'Empieza con dobles, letras y dominó',dificil:'Empieza con series mezcladas, cuadrados y Fibonacci'},
  start(ctx){App.quiz(ctx,{rounds:12,limits:[1,4],make:(i,tier)=>question(tier)})}
});
App._series={G,TIERS,question};
})();
