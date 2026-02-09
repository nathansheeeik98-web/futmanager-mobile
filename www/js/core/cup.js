const Cup=(()=>{
function initCup32(){
  const st=Store.get();
  const all=[...st.teams].map(t=>t.id).sort(()=>Math.random()-0.5).slice(0,32);
  const pairs=[]; for(let i=0;i<32;i+=2) pairs.push([all[i],all[i+1]]);
  st.cup={round:"32",pairs,results:[]};
  st.logs.unshift("🏆 Copa iniciou (32 times)");
}
function nameOf(id){const st=Store.get(); return st.teams.find(t=>t.id===id)?.name||id;}
function playCupPhase(){
  const st=Store.get();
  if(!st.cup) initCup32();
  const winners=[], res=[];
  st.cup.pairs.forEach(([aId,bId])=>{
    const a=st.teams.find(t=>t.id===aId), b=st.teams.find(t=>t.id===bId);
    const user=st.user.teamId, tactic=st.user.tactic;
    const aUser=aId===user, bUser=bId===user;
    const aMod=aUser?(tactic==="ofensivo"?4:tactic==="defensivo"?-1:1):0;
    const bMod=bUser?(tactic==="ofensivo"?4:tactic==="defensivo"?-1:1):0;
    let ga=Math.max(0,Math.round((Math.random()*2.2)+((a.power+aMod)-(b.power))/30));
    let gb=Math.max(0,Math.round((Math.random()*2.2)+((b.power+bMod)-(a.power))/30));
    if(ga===gb){ if(Math.random()<0.5) ga++; else gb++; }
    const win=ga>gb?aId:bId;
    winners.push(win); res.push({aId,bId,ga,gb,win});
  });
  st.cup.results=res;
  if(winners.length===1){
    const champ=winners[0];
    st.logs.unshift("🏆 CAMPEÃO DA COPA: "+nameOf(champ));
    const t=st.teams.find(x=>x.id===champ); if(t) t.money+=6000000;
    st.cup=null; return;
  }
  const next=[]; for(let i=0;i<winners.length;i+=2) next.push([winners[i],winners[i+1]]);
  st.cup.pairs=next; st.cup.round=String(winners.length);
  st.logs.unshift("🏆 Copa avançou: restam "+winners.length);
}
return {initCup32,playCupPhase};
})();