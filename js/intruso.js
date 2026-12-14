/* El intruso: encuentra el que no encaja */
(()=>{
const {rnd,pick,shuffle}=App.U;
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const CAT={
  frutas:['manzana','pera','plátano','naranja','uva','melón','fresa','cereza','limón','melocotón'],
  animales:['perro','gato','caballo','vaca','oveja','gallina','conejo','burro','cerdo','pato'],
  colores:['rojo','azul','verde','amarillo','blanco','negro','morado','naranja','rosa','gris'],
  verduras:['lechuga','zanahoria','tomate','pimiento','cebolla','pepino','calabacín','berenjena','ajo','puerro']
};
const CATN={frutas:'frutas',animales:'animales',colores:'colores',verduras:'verduras'};
// varios números distintos que cumplen una condición
function some(n,lo,hi,ok){const s=new Set();let g=0;while(s.size<n&&g++<2000){const x=rnd(lo,hi);if(ok(x))s.add(x)}return[...s]}
function pack(good,odd,explain,word){const items=shuffle(good.concat([odd]));return{items,odd:items.indexOf(odd),explain,word}}
function ops(n,target,kinds){ // n cuentas que dan target
  const s=new Set();let g=0;
  while(s.size<n&&g++<500){
    const k=pick(kinds);let a,b;
    if(k==='+'){a=rnd(1,target-1);b=target-a}
    else if(k==='−'){b=rnd(1,20);a=target+b}
    else if(k==='×'){const d=[];for(let i=2;i<=10;i++)if(target%i===0&&target/i<=12&&target/i>=2)d.push(i);if(!d.length)continue;a=pick(d);b=target/a}
    else{b=rnd(2,6);a=target*b}
    s.add(`${a} ${k} ${b}`);
  }
  return[...s];
}
const evalOp=s=>{const[a,k,b]=s.split(' ');return k==='+'?+a+ +b:k==='−'?a-b:k==='×'?a*b:a/b};
const gen={
  pares(){const g=some(4,2,40,x=>x%2===0),o=some(1,1,40,x=>x%2===1)[0];return pack(g,o,`Todos son pares menos el ${o}.`)},
  impares(){const g=some(4,1,40,x=>x%2===1),o=some(1,2,40,x=>x%2===0)[0];return pack(g,o,`Todos son impares menos el ${o}.`)},
  decenas(){const g=some(4,1,9,()=>true).map(x=>x*10),o=some(1,11,89,x=>x%10!==0)[0];return pack(g,o,`Todos acaban en cero menos el ${o}.`)},
  pequenos(){const g=some(4,1,9,()=>true),o=rnd(20,60);return pack(g,o,`Todos tienen una sola cifra menos el ${o}.`)},
  diasMes(){const g=shuffle(DIAS.slice()).slice(0,4),o=pick(MESES);return pack(g,o,`Todos son días de la semana menos ${o}.`,true)},
  mesesDia(){const g=shuffle(MESES.slice()).slice(0,4),o=pick(DIAS);return pack(g,o,`Todos son meses menos ${o}.`,true)},
  categoria(){const ks=Object.keys(CAT),k=pick(ks),ok=pick(ks.filter(x=>x!==k&&!(x==='frutas'&&k==='colores')&&!(x==='colores'&&k==='frutas')&&!(x==='verduras'&&k==='frutas')&&!(x==='frutas'&&k==='verduras')));
    const g=shuffle(CAT[k].filter(w=>!CAT[ok].includes(w))).slice(0,4),o=pick(CAT[ok].filter(w=>!CAT[k].includes(w)));return pack(g,o,`Todos son ${CATN[k]} menos ${o}.`,true)},
  multiplos(m){m=m||pick([3,4,5]);const g=some(4,1,12,()=>true).map(x=>x*m),o=some(1,m+1,m*12,x=>x%m!==0)[0];return pack(g,o,`Todos están en la tabla del ${m} menos el ${o}.`)},
  sumas(){const t=rnd(8,20),g=ops(4,t,['+']),o=(()=>{const a=rnd(1,t-3);return`${a} + ${t-a+pick([1,-1,2])}`})();return pack(g,o,`Todas dan ${t} menos ${o}, que da ${evalOp(o)}.`)},
  mixtas(){const t=pick([12,18,20,24,30,36]),g=ops(4,t,['+','−','×','÷']),o=(()=>{const a=rnd(2,9);return`${a} × ${Math.round(t/a)+pick([1,2])}`})();return pack(g,o,`Todas dan ${t} menos ${o}, que da ${evalOp(o)}.`)},
  restas(){const t=rnd(5,15),g=ops(4,t,['−']),o=(()=>{const b=rnd(1,20);return`${t+b+pick([1,-1])} − ${b}`})();return pack(g,o,`Todas dan ${t} menos ${o}, que da ${evalOp(o)}.`)}
};
const PLAN={
  facil:[gen.pares,gen.impares,gen.decenas,gen.pequenos,gen.diasMes,gen.mesesDia,gen.categoria,gen.categoria],
  medio:[()=>gen.multiplos(5),()=>gen.multiplos(3),gen.sumas,gen.restas,gen.categoria,gen.mesesDia,gen.pares],
  dificil:[()=>gen.multiplos(pick([6,7,8,9])),gen.mixtas,gen.mixtas,gen.restas,gen.sumas,()=>gen.multiplos(4)]
};
App.register({
  id:'intruso',name:'El intruso',sub:'¿Cuál no encaja?',
  color:'#ad3f6a',dark:'#ad3f6a',
  icon:'<svg viewBox="0 0 48 48"><g fill="#fff"><circle cx="10" cy="14" r="6"/><circle cx="24" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="10" cy="34" r="6"/><circle cx="24" cy="34" r="6"/></g><rect x="32" y="28" width="12" height="12" rx="2" fill="#ffd34d" transform="rotate(15 38 34)"/></svg>',
  how:'Verás cinco cosas: números, cuentas o palabras. Todas se parecen en algo menos una. Toca la que sobra. Después te explico por qué. Son 10 preguntas.',
  levels:{facil:'Pares, días, meses, frutas y animales',medio:'Tablas y cuentas que dan lo mismo',dificil:'Las cuatro operaciones y tablas difíciles'},
  start(ctx){
    const bag=[];
    App.quiz(ctx,{rounds:10,limits:[1,3],make(){
      if(!bag.length)bag.push(...shuffle(PLAN[ctx.lvl].slice()));
      const q=bag.pop()();
      return{title:'¿Cuál no encaja con los demás?',options:q.items.map(String),answer:q.odd,explain:q.explain};
    }});
  }
});
App._intruso={gen,PLAN,evalOp};
})();
