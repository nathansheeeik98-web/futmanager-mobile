const Store=(()=>{
let state=null;
async function load(){
  const res=await fetch("js/data/data.json");
  state=await res.json();
  state.roundA=1; state.roundB=1;
  state.user={teamId:null,tactic:"normal"};
  state.lastResults=[]; state.logs=[];
  state.uiLeague="A"; state.marketSeed=1;
  state.scheduleA=makeSchedule(getTeams("A").map(t=>t.id));
  state.scheduleB=makeSchedule(getTeams("B").map(t=>t.id));
  state.standingsA=initStandings(getTeams("A"));
  state.standingsB=initStandings(getTeams("B"));
  state.cup=null;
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
  state.teams.forEach(t=>{const d=Math.round((Math.random()*5)-2); t.power=Math.max(55,Math.min(93,t.power+d));});
  state.players.forEach(p=>{
    p.form=Math.max(35,Math.min(95,(p.form||60)+Math.round((Math.random()*12)-6)));
    p.morale=Math.max(35,Math.min(95,(p.morale||60)+Math.round((Math.random()*12)-6)));
    if(Math.random()<0.03) p.injured=true; else if(Math.random()<0.28) p.injured=false;
  });
  state.logs.unshift("🆕 Nova temporada! 4 sobem/4 descem • Temporada "+state.season);
}
return {load,get,getTeams,newSeason};
})();