const Store=(()=>{
let state=null;
async function load(){
  const res=await fetch("js/data/data.json");
  state=await res.json();
  // V6.1: base
  state.nextPlayerId = state.nextPlayerId || (Math.max(...state.players.map(p=>parseInt(String(p.id).replace(/\D/g,''))||0)) + 1);
  state.players.forEach(p=>{ if(!p.squad) p.squad='PRO'; if(p.age==null) p.age = (p.squad==='PRO'? 22:16); if(p.potential==null) p.potential = Math.min(99,(p.overall||60)+Math.round(Math.random()*18)); });
  state.roundA=1; state.roundB=1;
  state.user={teamId:null,tactic:"normal"};
  state.lastResults=[]; state.logs=[];
  state.uiLeague="A"; state.marketSeed=1;
  state.scheduleA=makeSchedule(getTeams("A").map(t=>t.id));
  state.scheduleB=makeSchedule(getTeams("B").map(t=>t.id));
  state.standingsA=initStandings(getTeams("A"));
  state.standingsB=initStandings(getTeams("B"));
  state.cup=null;
  // V6.1: Youth intake at season start
  youthIntakeAllTeams();
  ageUpAllPlayers();
  return state;
}
function get(){return state;}
function getTeams(l){return state.teams.filter(t=>t.league===l);}
function initStandings(ts){const s={};ts.forEach(t=>s[t.id]={id:t.id,pts:0,w:0,d:0,l:0,gf:0,ga:0});return s;}
function makeSchedule(ids0){
  const ids=[...ids0]; if(ids.length%2===1) ids.push("BYE");
  const n=ids.length, rounds=[]; let arr=[...ids];
  for(let r=0;r<n-1;r++){
    const pairs=[];
    for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i]; if(a!=="BYE"&&b!=="BYE") pairs.push(r%2===0?[a,b]:[b,a]);}
    rounds.push(pairs);
    arr=[arr[0], arr[n-1], ...arr.slice(1,n-1)];
  }
  return rounds;
}
function newSeason(){
  const aRows=Object.values(state.standingsA).map(r=>({...r,sg:r.gf-r.ga})).sort((x,y)=>(y.pts-x.pts)||(y.sg-x.sg)||(y.gf-x.gf));
  const bRows=Object.values(state.standingsB).map(r=>({...r,sg:r.gf-r.ga})).sort((x,y)=>(y.pts-x.pts)||(y.sg-x.sg)||(y.gf-x.gf));
  const down=aRows.slice(-4).map(r=>r.id), up=bRows.slice(0,4).map(r=>r.id);
  down.forEach(id=>{const t=state.teams.find(x=>x.id===id); if(t) t.league="B";});
  up.forEach(id=>{const t=state.teams.find(x=>x.id===id); if(t) t.league="A";});
  state.season=(state.season||1)+1;
  state.roundA=1; state.roundB=1;
  state.scheduleA=makeSchedule(getTeams("A").map(t=>t.id));
  state.scheduleB=makeSchedule(getTeams("B").map(t=>t.id));
  state.standingsA=initStandings(getTeams("A"));
  state.standingsB=initStandings(getTeams("B"));
  state.cup=null;
  // V6.1: Youth intake at season start
  youthIntakeAllTeams();
  ageUpAllPlayers();
  state.teams.forEach(t=>{const d=Math.round((Math.random()*5)-2); t.power=Math.max(55,Math.min(93,t.power+d));});
  state.players.forEach(p=>{
    p.form=Math.max(35,Math.min(95,(p.form||60)+Math.round((Math.random()*12)-6)));
    p.morale=Math.max(35,Math.min(95,(p.morale||60)+Math.round((Math.random()*12)-6)));
    if(Math.random()<0.03) p.injured=true; else if(Math.random()<0.28) p.injured=false;
  });
  state.logs.unshift("🆕 Nova temporada! 4 sobem/4 descem • Temporada "+state.season);
}

function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function youthName(){
  const first=["João","Pedro","Lucas","Mateus","Gustavo","Rafael","Enzo","Diego","Bruno","Caio","Vitor","Henrique","Arthur","Gabriel","Felipe","Igor","Vinícius","Daniel","Eduardo","Thiago"];
  const last=["Silva","Santos","Souza","Oliveira","Lima","Pereira","Ferreira","Almeida","Costa","Ribeiro","Carvalho","Gomes","Martins","Araújo","Barbosa","Rocha","Melo","Cardoso","Nascimento","Teixeira"];
  return pick(first)+" "+pick(last);
}
function generateYouthForTeam(teamId, count=4){
  const st=state;
  const posPool=["GOL","ZAG","LAT","VOL","MEI","PON","ATA"];
  for(let i=0;i<count;i++){
    const id="Y"+(st.nextPlayerId++);
    const pos=pick(posPool);
    const age=14+Math.floor(Math.random()*3);
    const overall=38+Math.floor(Math.random()*20);
    const potential=Math.min(95, overall + 20 + Math.floor(Math.random()*20));
    const value=Math.max(50000, Math.round((overall/100)*(potential/100)*800000));
    st.players.push({
      id, teamId, name:youthName(), pos,
      overall, potential, value,
      form: 55+Math.floor(Math.random()*10),
      morale: 55+Math.floor(Math.random()*10),
      injured:false,
      age,
      squad:"U17",
      contract:{ years:3, salary: 5000, clause: 0 }
    });
  }
}
function youthIntakeAllTeams(){
  const teams=state.teams.map(t=>t.id);
  teams.forEach(tid=>generateYouthForTeam(tid, 3+Math.floor(Math.random()*3)));
}
function ageUpAllPlayers(){
  state.players.forEach(p=>{ p.age = (p.age||18)+1; });
}

return {load,get,getTeams,newSeason,generateYouthForTeam,youthIntakeAllTeams,ageUpAllPlayers};
})();