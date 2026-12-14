/* El intruso: encuentra el que no encaja. Criterios cada vez menos obvios. */
(()=>{
const {rnd,pick,shuffle}=App.U;
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const CAT={
  frutas:['manzana','pera','plátano','uva','melón','fresa','cereza','limón','melocotón','sandía'],
  animales:['perro','gato','caballo','vaca','oveja','gallina','conejo','burro','cerdo','pato'],
  oficios:['panadero','médico','maestro','carpintero','pintor','cartero','enfermera','cocinero','albañil','sastre'],
  ciudades:['Madrid','Sevilla','Valencia','Bilbao','Zaragoza','Málaga','Toledo','Salamanca','Granada','Burgos']
};
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};
const dsum=n=>String(n).split('').reduce((a,c)=>a+ +c,0);
const pal=n=>{const s=String(n);return s===s.split('').reverse().join('')};
function some(k,lo,hi,ok){const s=new Set();let g=0;while(s.size<k&&g++<5000){const x=rnd(lo,hi);if(ok(x))s.add(x)}return[...s]}
function pack(good,odd,explain){if(good.length<4||odd==null||good.includes(odd))return null;const items=shuffle(good.concat([odd]));return{items,odd:items.indexOf(odd),explain}}
function ops(k,t,kinds){
  const s=new Set();let g=0;
  while(s.size<k&&g++<800){
    const o=pick(kinds);let a,b;
    if(o==='+'){a=rnd(1,t-1);b=t-a}
    else if(o==='−'){b=rnd(2,30);a=t+b}
    else if(o==='×'){const d=[];for(let i=2;i<=12;i++)if(t%i===0&&t/i>=2&&t/i<=12)d.push(i);if(!d.length)continue;a=pick(d);b=t/a}
    else{b=rnd(2,6);a=t*b}
    s.add(`${a} ${o} ${b}`);
  }
  return[...s];
}
const ev=s=>{const[a,o,b]=s.split(' ');return o==='+'?+a+ +b:o==='−'?a-b:o==='×'?a*b:a/b};
const G={
  pares:()=>{const o=some(1,11,59,x=>x%2===1)[0];return pack(some(4,10,60,x=>x%2===0),o,`Todos son pares menos el ${o}.`)},
  diasMes:()=>{const o=pick(MESES);return pack(shuffle(DIAS.slice()).slice(0,4),o,`Todos son días de la semana menos «${o}», que es un mes.`)},
  categoria:()=>{const ks=Object.keys(CAT),k=pick(ks),ok=pick(ks.filter(x=>x!==k)),o=pick(CAT[ok]);return pack(shuffle(CAT[k].slice()).slice(0,4),o,`Todos son ${k} menos «${o}».`)},
  decenas:()=>{const o=some(1,11,99,x=>x%10!==0)[0];return pack(some(4,1,9,()=>true).map(x=>x*10),o,`Todos acaban en cero menos el ${o}.`)},
  multiplos:()=>{const m=pick([3,4,6,7,8,9]),o=some(1,m+1,m*12,x=>x%m!==0)[0];return pack(some(4,2,12,()=>true).map(x=>x*m),o,`Todos están en la tabla del ${m} menos el ${o}.`)},
  cifras:()=>{const o=rnd(100,999);return pack(some(4,10,99,()=>true),o,`Todos tienen dos cifras menos el ${o}, que tiene tres.`)},
  sumas:()=>{const t=rnd(12,30),a=rnd(2,t-4),o=`${a} + ${t-a+pick([1,-1,2])}`;return pack(ops(4,t,['+']),o,`Todas dan ${t} menos ${o}, que da ${ev(o)}.`)},
  mixtas:()=>{const t=pick([12,18,20,24,30,36,40,48]),a=rnd(2,9),o=`${a} × ${Math.round(t/a)+pick([1,2])}`;return pack(ops(4,t,['+','−','×','÷']),o,`Todas dan ${t} menos ${o}, que da ${ev(o)}.`)},
  primos:()=>{const o=some(1,15,99,x=>x%2===1&&x%5!==0&&!isPrime(x))[0];return pack(some(4,11,97,isPrime),o,`Todos son primos (solo se dividen entre 1 y entre sí mismos) menos el ${o}, que se puede dividir entre ${[3,7,11,13].find(d=>o%d===0)}.`)},
  suma10:()=>{const k=pick([10,11,12]),o=some(1,19,98,x=>dsum(x)===k+1)[0];return pack(some(4,19,98,x=>dsum(x)===k),o,`Las cifras de todos suman ${k} menos las del ${o}, que suman ${k+1}.`)},
  cuadrados:()=>{const sq=shuffle([16,25,36,49,64,81,100,121,144]).slice(0,4),o=pick([18,24,32,40,45,50,60,72,90].filter(x=>!sq.includes(x)));return pack(sq,o,`Todos son un número multiplicado por sí mismo (como 7 × 7 = 49) menos el ${o}.`)},
  capicua:()=>{const o=some(1,101,989,x=>!pal(x))[0];return pack(some(4,101,989,pal),o,`Todos se leen igual al derecho y al revés (capicúas) menos el ${o}.`)},
  doble:()=>{const o=some(1,13,96,x=>x%3===0&&x%4!==0)[0];return pack(some(4,1,8,()=>true).map(x=>x*12),o,`Todos están en la tabla del 3 y también en la del 4 menos el ${o}, que solo está en la del 3.`)},
  mixtasDiv:()=>{const t=pick([6,8,9,12,15]),a=rnd(3,9),o=`${t*a+a} ÷ ${a}`;return pack(ops(4,t,['÷','×','−']),o,`Todas dan ${t} menos ${o}, que da ${t+1}.`)}
};
const TIERS=[
  ['pares','diasMes','categoria','decenas','categoria'],
  ['multiplos','cifras','sumas','categoria','multiplos'],
  ['primos','suma10','mixtas','cuadrados','multiplos'],
  ['capicua','doble','mixtasDiv','primos','suma10','cuadrados']
];
function question(tier){
  let q=null,g=0;while(!q&&g++<50)q=G[pick(TIERS[tier])]();
  return{title:'¿Cuál no encaja con los demás?',options:q.items.map(String),answer:q.odd,explain:q.explain};
}
App.register({
  id:'intruso',name:'El intruso',sub:'¿Cuál no encaja?',
  color:'#ad3f6a',dark:'#ad3f6a',
  icon:'<svg viewBox="0 0 48 48"><g fill="#fff"><circle cx="10" cy="14" r="6"/><circle cx="24" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="10" cy="34" r="6"/><circle cx="24" cy="34" r="6"/></g><rect x="32" y="28" width="12" height="12" rx="2" fill="#ffd34d" transform="rotate(15 38 34)"/></svg>',
  how:'Verás cinco cosas: números, cuentas o palabras. Todas tienen algo en común menos una. Toca la que sobra y te explico por qué. Al principio es fácil (pares, días, frutas…); si aciertas seguido aparecen reglas más difíciles: tablas, primos, suma de cifras, capicúas. Son 12 preguntas.',
  levels:{facil:'Empieza con pares, días y categorías',medio:'Empieza con tablas, cifras y sumas',dificil:'Empieza con primos, suma de cifras y cuadrados'},
  start(ctx){App.quiz(ctx,{rounds:12,limits:[1,4],make:(i,tier)=>question(tier)})}
});
App._intruso={G,TIERS,question,ev,isPrime,dsum,pal};
})();
