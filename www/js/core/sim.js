const Sim=(()=>{
function rand(a,b){return a+Math.random()*(b-a);}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function goals(att,def,attMod=0,defMod=0){
  const a=att+attMod,d=def+defMod;
  const base=(a-d)/28;
  return clamp(Math.round(rand(0,2.2)+base),0,6);
}
function apply(stand,homeId,awayId,gh,ga){
  const h=stand[homeId], a=stand[awayId];
  h.gf+=gh; h.ga+=ga; a.gf+=ga; a.ga+=gh;
  if(gh>ga){h.pts+=3; h.w++; a.l++;}
  else if(gh<ga){a.pts+=3; a.w++; h.l++;}
  else {h.pts++; a.pts++; h.d++; a.d++;}
}
function playRound(league){
  const st=Store.get();
  const sched=league==="A"?st.scheduleA:st.scheduleB;
  const key=league==="A"?"roundA":"roundB";
  const round=st[key];
  if(round> sched.length){st.logs.unshift(`🏁 Série ${league} terminou! Use "Nova Temporada".`);return;}
  const pairs=sched[round-1];
  st.lastResults=[];
  pairs.forEach(([homeId,awayId])=>{
    const home=st.teams.find(t=>t.id===homeId), away=st.teams.find(t=>t.id===awayId);
    const user=st.user.teamId, tactic=st.user.tactic;
    const hUser=homeId===user, aUser=awayId===user;
    const hAtt=hUser?(tactic==="ofensivo"?6:tactic==="defensivo"?-2:2):0;
    const hDef=hUser?(tactic==="defensivo"?6:tactic==="ofensivo"?-2:2):0;
    const aAtt=aUser?(tactic==="ofensivo"?6:tactic==="defensivo"?-2:2):0;
    const aDef=aUser?(tactic==="defensivo"?6:tactic==="ofensivo"?-2:2):0;
    const gh=goals(home.power,away.power,hAtt,aDef);
    const ga=goals(away.power,home.power,aAtt,hDef);
    const stand=league==="A"?st.standingsA:st.standingsB;
    apply(stand,homeId,awayId,gh,ga);
    if(hUser||aUser){
      const t=st.teams.find(x=>x.id===user);
      if(t){
        if((hUser&&gh>ga)||(aUser&&ga>gh)) t.money+=420000;
        else if(gh===ga) t.money+=220000;
        else t.money+=80000;
      }
    }
    st.lastResults.push({homeId,awayId,gh,ga});
  });
  st.logs.unshift(`⚽ Série ${league} • Rodada ${round} (${st.user.tactic.toUpperCase()})`);
  st[key]++;
}
function sortedTable(league){
  const st=Store.get();
  const stand=league==="A"?st.standingsA:st.standingsB;
  const rows=Object.values(stand).map(r=>({...r,sg:r.gf-r.ga}));
  rows.sort((x,y)=>(y.pts-x.pts)||(y.sg-x.sg)||(y.gf-x.gf));
  return rows;
}
return {playRound,sortedTable};
})();