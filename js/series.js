/* Series: completa la serie (números, letras, días y meses) */
(()=>{
const {rnd,pick,shuffle}=App.U;
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const nearNums=(a,step)=>[a+1,a-1,a+2,a-2,a+step,a-step,a+10,a-10].filter(x=>x>=0&&x!==a);

// cada generador devuelve {seq:[...], gap:posición, distract:[...], explain}
const gen={
  sube(lo){const s=rnd(1,lo?10:30),d=rnd(lo?1:2,lo?5:9);const seq=Array.from({length:5},(_,i)=>s+i*d);return{seq,distract:nearNums(seq[4],d),explain:`Va sumando ${d} cada vez.`}},
  baja(lo){const d=rnd(2,lo?3:7),s=d*5+rnd(lo?0:5,lo?10:40);const seq=Array.from({length:5},(_,i)=>s-i*d);return{seq,distract:nearNums(seq[4],d),explain:`Va restando ${d} cada vez.`}},
  dobles(){const s=rnd(1,5);const seq=Array.from({length:5},(_,i)=>s*2**i);return{seq,distract:nearNums(seq[4],s).concat(seq[3]+seq[3]/2),explain:'Cada número es el doble del anterior.'}},
  mitades(){const e=rnd(1,6);const seq=Array.from({length:5},(_,i)=>e*2**(4-i));return{seq,distract:[e+1,e+2,e+3,e*3,e-1].filter(x=>x>0),explain:'Cada número es la mitad del anterior.'}},
  triples(){const s=rnd(1,3);const seq=Array.from({length:5},(_,i)=>s*3**i);return{seq,distract:nearNums(seq[4],seq[3]).concat(seq[4]-seq[3]),explain:'Cada número es el triple del anterior.'}},
  crece(){const s=rnd(1,10),d=rnd(1,3);const seq=[s];for(let i=1;i<6;i++)seq.push(seq[i-1]+d+i-1);return{seq,distract:nearNums(seq[5],2),explain:`Cada vez suma uno más: +${d}, +${d+1}, +${d+2}…`}},
  fibo(){let a=rnd(1,4),b=rnd(1,5);const seq=[a,b];while(seq.length<6)seq.push(seq.at(-1)+seq.at(-2));return{seq,distract:nearNums(seq[5],seq[3]),explain:'Cada número es la suma de los dos anteriores.'}},
  alterna(){const a=rnd(10,30),u=rnd(2,5),dn=rnd(1,u-1);const seq=[a];for(let i=1;i<6;i++)seq.push(seq[i-1]+(i%2?u:-dn));return{seq,distract:nearNums(seq[5],u).concat(seq[4]-dn),explain:`Sube ${u} y baja ${dn}, una y otra vez.`}},
  dos(){const a=rnd(1,5),b=rnd(20,40),da=rnd(1,3),db=rnd(2,5);const seq=[a,b,a+da,b-db,a+2*da,b-2*db];return{seq,distract:nearNums(seq[5],db).concat(a+3*da),explain:`Son dos series mezcladas: una sube ${da} y la otra baja ${db}.`}},
  cuadrados(){const s=rnd(1,5);const seq=Array.from({length:5},(_,i)=>(s+i)**2);return{seq,distract:nearNums(seq[4],s+4),explain:`Son ${s}×${s}, ${s+1}×${s+1}, ${s+2}×${s+2}…`}},
  letras(st){const d=st||rnd(1,2),s=rnd(0,ABC.length-1-5*d);const seq=Array.from({length:5},(_,i)=>ABC[s+i*d]);const k=s+4*d;return{seq,distract:[ABC[k+1],ABC[k-1],ABC[k+2],ABC[k-2]].filter(Boolean),explain:d===1?'Las letras van seguidas.':`Salta ${d-1} ${d===2?'letra':'letras'} cada vez.`}},
  dias(st){const d=st||1,s=rnd(0,6);const seq=Array.from({length:4},(_,i)=>DIAS[(s+i*d)%7]);const k=(s+3*d)%7;return{seq,distract:[DIAS[(k+1)%7],DIAS[(k+6)%7],DIAS[(k+2)%7]],explain:d===1?'Los días de la semana, en orden.':'Los días de la semana, saltando uno.',word:true}},
  meses(st){const d=st||1,s=rnd(0,11);const seq=Array.from({length:4},(_,i)=>MESES[(s+i*d)%12]);const k=(s+3*d)%12;return{seq,distract:[MESES[(k+1)%12],MESES[(k+11)%12],MESES[(k+2)%12]],explain:d===1?'Los meses del año, en orden.':'Los meses del año, saltando uno.',word:true}},
  mesesAtras(){const s=rnd(0,11);const seq=Array.from({length:4},(_,i)=>MESES[(s-i+24)%12]);const k=(s-3+24)%12;return{seq,distract:[MESES[(k+1)%12],MESES[(k+11)%12],MESES[(k+2)%12]],explain:'Los meses del año, hacia atrás.',word:true}}
};
const PLAN={
  facil:[()=>gen.sube(true),()=>gen.baja(true),()=>gen.dias(1),()=>gen.meses(1),()=>gen.letras(1),()=>gen.sube(true)],
  medio:[()=>gen.sube(false),()=>gen.baja(false),()=>gen.dobles(),()=>gen.letras(2),()=>gen.dias(2),()=>gen.mesesAtras(),()=>gen.alterna(),()=>gen.mitades()],
  dificil:[()=>gen.crece(),()=>gen.fibo(),()=>gen.dos(),()=>gen.triples(),()=>gen.cuadrados(),()=>gen.letras(3),()=>gen.meses(2),()=>gen.alterna()]
};
App.register({
  id:'series',name:'Series',sub:'¿Qué viene después?',
  color:'#2f7fb5',dark:'#2f7fb5',
  icon:'<svg viewBox="0 0 48 48"><g fill="#fff"><rect x="1" y="15" width="10" height="18" rx="3"/><rect x="13" y="15" width="10" height="18" rx="3"/><rect x="25" y="15" width="10" height="18" rx="3"/></g><rect x="37" y="15" width="10" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 2"/><g fill="#2f7fb5" font-family="Nunito,sans-serif" font-weight="900" font-size="11" text-anchor="middle"><text x="6" y="28">2</text><text x="18" y="28">4</text><text x="30" y="28">6</text></g><text x="42" y="29" fill="#fff" font-family="Nunito,sans-serif" font-weight="900" font-size="13" text-anchor="middle">?</text></svg>',
  how:'Mira la fila de números, letras o días y piensa qué hay que poner en el hueco con la interrogación. Toca la respuesta de abajo. Si aciertas, te explica la regla. Si fallas, puedes volver a probar. Son 10 preguntas.',
  levels:{facil:'Contar de uno en uno, de dos en dos, días y meses',medio:'Dobles, mitades, letras saltadas',dificil:'Series que crecen, mezcladas y cuadrados'},
  start(ctx){
    const bag=[];
    App.quiz(ctx,{rounds:10,limits:[1,4],make(i){
      if(!bag.length)bag.push(...shuffle(PLAN[ctx.lvl].slice()));
      const s=bag.pop()();
      // hueco: al final casi siempre; en medio y difícil a veces en medio
      const n=s.seq.length,gap=ctx.lvl==='facil'||Math.random()<.6?n-1:rnd(1,n-2);
      const ans=s.seq[gap];
      // distractores si el hueco no está al final
      let d=s.distract;
      if(gap!==n-1)d=typeof ans==='number'?nearNums(ans,2):s.distract.concat(s.seq.filter((x,k)=>k!==gap));
      const o=App.options(ans,d.filter(x=>x!==ans&&x!=null),4);
      const html=`<div class="qbox">${s.seq.map((x,k)=>`<div class="item${s.word?' word':''}${k===gap?' q':''}">${k===gap?'?':App.U.esc(x)}</div>`).join('')}</div>`;
      return{title:'¿Qué falta en el hueco?',html,options:o.options,answer:o.answer,explain:s.explain};
    }});
  }
});
App._series={gen,PLAN};
})();
