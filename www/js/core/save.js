const Save=(()=>{
const KEY="fm_pwa_p4_v1";
function save(){
  const st=Store.get();
  const payload={
    season:st.season,roundA:st.roundA,roundB:st.roundB,user:st.user,
    standingsA:st.standingsA,standingsB:st.standingsB,
    teams:st.teams.map(t=>({id:t.id,league:t.league,power:t.power,money:t.money})),
    players:st.players.map(p=>({id:p.id,teamId:p.teamId,form:p.form,morale:p.morale,injured:p.injured,overall:p.overall,value:p.value,pos:p.pos,name:p.name,age:p.age,potential:p.potential,squad:p.squad,contract:p.contract})),
    scheduleA:st.scheduleA,scheduleB:st.scheduleB,cup:st.cup,logs:st.logs,marketSeed:st.marketSeed,
    nextPlayerId: st.nextPlayerId
  };
  localStorage.setItem(KEY,JSON.stringify(payload));
  st.logs.unshift("💾 Salvou!");
}
function load(){const raw=localStorage.getItem(KEY); if(!raw) return false; return JSON.parse(raw);}
function clear(){localStorage.removeItem(KEY);}
return {save,load,clear,KEY};
})();