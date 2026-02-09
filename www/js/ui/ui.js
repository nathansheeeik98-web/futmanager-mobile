document.addEventListener("DOMContentLoaded", async ()=>{
document.querySelectorAll(".tabs button").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll(".tabs button").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    const tab=btn.getAttribute("data-tab");
    document.querySelectorAll("main .card").forEach(c=>c.classList.add("hidden"));
    document.getElementById("tab-"+tab).classList.remove("hidden");
    renderAll();
  });
});

await Store.load();
const st=Store.get();

const saved=Save.load();
if(saved){
  st.season=saved.season ?? st.season;
  st.roundA=saved.roundA ?? st.roundA;
  st.roundB=saved.roundB ?? st.roundB;
  st.user=saved.user ?? st.user;
  st.standingsA=saved.standingsA ?? st.standingsA;
  st.standingsB=saved.standingsB ?? st.standingsB;
  st.scheduleA=saved.scheduleA ?? st.scheduleA;
  st.scheduleB=saved.scheduleB ?? st.scheduleB;
  st.cup=saved.cup ?? st.cup;
  st.logs=saved.logs ?? st.logs;
  st.marketSeed=saved.marketSeed ?? st.marketSeed;
  st.nextPlayerId=saved.nextPlayerId ?? st.nextPlayerId;
  (saved.teams||[]).forEach(x=>{const t=st.teams.find(t=>t.id===x.id); if(t){t.league=x.league;t.power=x.power;t.money=x.money;}});
  (saved.players||[]).forEach(x=>{let p=st.players.find(p=>p.id===x.id);
    if(!p){ st.players.push(x); return; }
    p.teamId=x.teamId; p.form=x.form; p.morale=x.morale; p.injured=!!x.injured;
    if(x.overall!=null) p.overall=x.overall; if(x.value!=null) p.value=x.value;
    if(x.pos) p.pos=x.pos; if(x.name) p.name=x.name; if(x.age!=null) p.age=x.age;
    if(x.potential!=null) p.potential=x.potential; if(x.squad) p.squad=x.squad;
    if(x.contract!=null) p.contract=x.contract;
  });
}

let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",(e)=>{
  e.preventDefault();
  deferredPrompt=e;
  document.getElementById("installBtn").style.display="inline-block";
});
document.getElementById("installBtn").onclick=async ()=>{
  if(!deferredPrompt){ alert("Chrome → ⋮ → Adicionar à tela inicial"); return; }
  deferredPrompt.prompt(); deferredPrompt=null;
};

const clickAudio=new Audio("assets/audio/click.wav");
const whistle=new Audio("assets/audio/whistle.wav");
const goal=new Audio("assets/audio/goal.wav");
function click(){try{clickAudio.currentTime=0;clickAudio.play();}catch(_){}}
function sfx(a){try{a.currentTime=0;a.play();}catch(_){}}

const sel=document.getElementById("teamSelect");
function rebuildSelect(){
  sel.innerHTML="";
  st.teams.forEach(t=>{
    const opt=document.createElement("option");
    opt.value=t.id;
    opt.textContent=`Série ${t.league} • ${t.name} (Força ${t.power})`;
    sel.appendChild(opt);
  });
  if(st.user.teamId) sel.value=st.user.teamId;
}
rebuildSelect();

const tacticSel=document.getElementById("tacticSelect");
tacticSel.value=st.user.tactic||"normal";
tacticSel.onchange=()=>{ st.user.tactic=tacticSel.value; st.logs.unshift("🧠 Tática: "+st.user.tactic.toUpperCase()); Save.save(); renderAll(); };

document.getElementById("startBtn").onclick=()=>{ click(); st.user.teamId=sel.value; st.logs.unshift("🎮 Manager do "+teamName(st.user.teamId)); Save.save(); renderAll(); };

document.getElementById("playRoundA").onclick=()=>{ click(); if(!st.user.teamId){alert("Escolha seu time e clique Iniciar.");return;} sfx(whistle); Sim.playRound("A"); Save.save(); animateMatchHero(); renderAll(); };
document.getElementById("playRoundB").onclick=()=>{ click(); if(!st.user.teamId){alert("Escolha seu time e clique Iniciar.");return;} sfx(whistle); Sim.playRound("B"); Save.save(); animateMatchHero(); renderAll(); };
document.getElementById("playCup").onclick=()=>{ click(); if(!st.user.teamId){alert("Escolha seu time e clique Iniciar.");return;} Cup.playCupPhase(); Save.save(); renderAll(); };

document.getElementById("showA").onclick=()=>{ st.uiLeague="A"; renderAll(); };
document.getElementById("showB").onclick=()=>{ st.uiLeague="B"; renderAll(); };

document.getElementById("endSeasonBtn").onclick=()=>{
  if(confirm("Iniciar nova temporada? (4 sobem/4 descem)")){
    click(); Store.newSeason(); rebuildSelect(); Save.save(); renderAll();
  }
};

document.getElementById("refreshMarket").onclick=()=>{ click(); st.marketSeed=(st.marketSeed||1)+1; renderMarket(); Save.save(); };
document.getElementById("posFilter").onchange=()=>{ renderMarket(); };

document.getElementById("saveBtn").onclick=()=>{ click(); Save.save(); renderAll(); };
document.getElementById("resetBtn").onclick=()=>{ if(confirm("Apagar save?")){ Save.clear(); location.reload(); } };

// V6.1: Academy test buttons
const genBtn=document.getElementById("genYouthBtn");
if(genBtn) genBtn.onclick=()=>{ click(); if(!st.user.teamId){alert("Defina seu time na Home.");return;} Store.generateYouthForTeam(st.user.teamId, 5); st.logs.unshift("🌱 Chegaram 5 jovens na base!"); Save.save(); renderAll(); };
const ageBtn=document.getElementById("ageUpBtn");
if(ageBtn) ageBtn.onclick=()=>{ click(); Store.ageUpAllPlayers(); st.logs.unshift("📅 +1 ano para todos os jogadores"); Save.save(); renderAll(); };

function teamById(id){ return st.teams.find(t=>t.id===id); }
function teamName(id){ return teamById(id)?.name || id; }
function fmtMoney(v){ return "R$ "+Math.round(v).toLocaleString("pt-BR"); }

function animateMatchHero(){
  const hero=document.getElementById("matchHero");
  hero.style.transform="scale(0.995)";
  setTimeout(()=>hero.style.transform="scale(1)",120);
  if(!st.lastResults?.length) return;
  const last=st.lastResults[0];
  const home=teamById(last.homeId), away=teamById(last.awayId);
  document.getElementById("mhHomeBadge").src=home.badge;
  document.getElementById("mhAwayBadge").src=away.badge;
  document.getElementById("mhHomeName").textContent=home.name;
  document.getElementById("mhAwayName").textContent=away.name;
  document.getElementById("mhScore").textContent=`${last.gh} : ${last.ga}`;
  document.getElementById("mhMinute").textContent="90'";
  const ev = (last.gh===last.ga) ? "Empate no sufoco!" : (last.gh>last.ga ? "Vitória em casa!" : "Virada fora!");
  document.getElementById("mhEvent").textContent=ev;
  if(Math.max(last.gh,last.ga)>=4) sfx(goal);
}

function renderStatus(){
  const el=document.getElementById("status");
  const t=st.user.teamId?teamById(st.user.teamId):null;
  el.innerHTML=`
    <div class="kpi"><div class="t">Temporada</div><div class="v">${st.season||1}</div></div>
    <div class="kpi"><div class="t">Seu time</div><div class="v">${t? t.name:"(não definido)"}</div><div class="small">Série ${t? t.league:"—"}</div></div>
    <div class="kpi"><div class="t">Rodada A</div><div class="v">${st.roundA}/${st.scheduleA.length}</div></div>
    <div class="kpi"><div class="t">Rodada B</div><div class="v">${st.roundB}/${st.scheduleB.length}</div></div>
    <div class="kpi"><div class="t">Caixa</div><div class="v">${t? fmtMoney(t.money):"—"}</div></div>
    <div class="kpi"><div class="t">Tática</div><div class="v">${(st.user.tactic||"normal").toUpperCase()}</div></div>
  `;
}

function renderResults(){
  const el=document.getElementById("results");
  el.innerHTML="";
  if(!st.lastResults?.length){ el.innerHTML=`<div class="muted">Jogue uma rodada para ver placares.</div>`; return; }
  st.lastResults.slice(0,12).forEach(r=>{
    const h=teamById(r.homeId), a=teamById(r.awayId);
    const d=document.createElement("div");
    d.textContent=`🏟️ ${h.name} ${r.gh} x ${r.ga} ${a.name}`;
    el.appendChild(d);
  });
}

function renderTable(){
  const league=st.uiLeague||"A";
  const rows=Sim.sortedTable(league);
  const userId=st.user.teamId;
  let html=`<table><tr><th>#</th><th>Time</th><th>P</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr>`;
  rows.forEach((r,i)=>{
    const t=teamById(r.id), hl=r.id===userId?"hl":"";
    html+=`<tr class="${hl}"><td>${i+1}</td><td><img class="badge" src="${t.badge}" alt=""> ${t.name}</td>
    <td><b>${r.pts}</b></td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf-r.ga}</td></tr>`;
  });
  html+=`</table>`;
  document.getElementById("table").innerHTML=html;
}

function renderCup(){
  const el=document.getElementById("cup");
  el.innerHTML="";
  if(!st.cup){ el.innerHTML=`<div class="muted">Copa não começou. Vá na aba Jogo e clique Copa.</div>`; return; }
  el.innerHTML+=`<div><b>Fase:</b> ${st.cup.round} times</div>`;
  st.cup.pairs.forEach(([aId,bId])=>{const d=document.createElement("div"); d.textContent=`🏆 ${teamName(aId)} vs ${teamName(bId)}`; el.appendChild(d);});
  if(st.cup.results?.length){
    el.innerHTML+=`<div class="muted small">Últimos resultados:</div>`;
    st.cup.results.forEach(r=>{const d=document.createElement("div"); d.textContent=`✅ ${teamName(r.aId)} ${r.ga} x ${r.gb} ${teamName(r.bId)} • Venceu: ${teamName(r.win)}`; el.appendChild(d);});
  }
}

function renderMarket(){
  const el=document.getElementById("market");
  el.innerHTML="";
  if(!st.user.teamId){ el.innerHTML=`<div class="muted">Defina seu time na Home.</div>`; return; }
  const myTeam=teamById(st.user.teamId);
  const pos=document.getElementById("posFilter").value||"ALL";
  const pool=st.players.filter(p=>p.teamId!==st.user.teamId).filter(p=>pos==="ALL"?true:p.pos===pos).sort((a,b)=>(b.overall-a.overall)||(b.value-a.value));
  const seed=st.marketSeed||1;
  const start=(seed*17) % Math.max(1, pool.length-25);
  const slice=pool.slice(start, start+25);
  let html=`<div class="kpi"><div class="t">Seu caixa</div><div class="v">${fmtMoney(myTeam.money)}</div></div>`;
  html+=`<table><tr><th>Jogador</th><th>POS</th><th>OVR</th><th>Valor</th><th></th></tr>`;
  slice.forEach(p=>{
    html+=`<tr><td>${p.name}</td><td><span class="pill">${p.pos}</span></td><td><b>${p.overall}</b></td><td>${fmtMoney(p.value)}</td>
    <td><button class="primary" data-buy="${p.id}">Comprar</button></td></tr>`;
  });
  html+=`</table>`;
  el.innerHTML=html;
  el.querySelectorAll("button[data-buy]").forEach(btn=>btn.onclick=()=>buy(btn.getAttribute("data-buy")));
}
function buy(pid){
  const myTeam=teamById(st.user.teamId);
  const p=st.players.find(x=>x.id===pid);
  if(!p) return;
  if(myTeam.money<p.value){ st.logs.unshift("❌ Sem grana pra "+p.name); renderAll(); return; }
  const seller=teamById(p.teamId);
  myTeam.money-=p.value; if(seller) seller.money+=p.value;
  p.teamId=myTeam.id;
  st.logs.unshift("✅ Comprou: "+p.name+" por "+fmtMoney(p.value));
  Save.save(); renderAll();
}


function renderAcademy(){
  const el=document.getElementById("academy");
  if(!el) return;
  el.innerHTML="";
  if(!st.user.teamId){ el.innerHTML=`<div class="muted">Defina seu time na Home.</div>`; return; }
  const youths=st.players.filter(p=>p.teamId===st.user.teamId && (p.squad||"PRO")==="U17").sort((a,b)=>(b.potential-a.potential)||(b.overall-a.overall));
  if(!youths.length){ el.innerHTML=`<div class="muted">Sem jogadores na base. (Na nova temporada chegam 3–5.)</div>`; return; }
  let html=`<table><tr><th>Jogador</th><th>POS</th><th>Idade</th><th>OVR</th><th>POT</th><th></th><th></th></tr>`;
  youths.forEach(p=>{
    html+=`<tr>
      <td>${p.name}</td>
      <td><span class="pill">${p.pos}</span></td>
      <td>${p.age||15}</td>
      <td><b>${p.overall}</b></td>
      <td>${p.potential}</td>
      <td><button class="ghost" data-train="${p.id}">Treinar</button></td>
      <td><button class="primary" data-promote="${p.id}">Promover</button></td>
    </tr>`;
  });
  html+=`</table>`;
  el.innerHTML=html;
  el.querySelectorAll("button[data-train]").forEach(btn=>btn.onclick=()=>trainYouth(btn.getAttribute("data-train")));
  el.querySelectorAll("button[data-promote]").forEach(btn=>btn.onclick=()=>promoteYouth(btn.getAttribute("data-promote")));
}
function trainYouth(pid){
  const p=st.players.find(x=>x.id===pid);
  if(!p) return;
  const cap=p.potential||70;
  const gain = (Math.random()<0.35?1:0) + (Math.random()<0.12?1:0);
  const old=p.overall;
  p.overall=Math.min(cap, p.overall + gain);
  p.value=Math.max(p.value||50000, Math.round((p.overall/100)*(cap/100)*900000));
  st.logs.unshift(`🏋️ Treino: ${p.name} ${old}→${p.overall}`);
  Save.save(); renderAll();
}
function promoteYouth(pid){
  const p=st.players.find(x=>x.id===pid);
  if(!p) return;
  if((p.age||15)<15){ alert("Muito novo pra subir."); return; }
  p.squad="PRO";
  st.logs.unshift(`⬆️ Promovido ao profissional: ${p.name}`);
  Save.save(); renderAll();
}

function renderLog(){
  const el=document.getElementById("log");
  el.innerHTML="";
  (st.logs||[]).slice(0,18).forEach(x=>{const d=document.createElement("div"); d.textContent=x; el.appendChild(d);});
}

function renderAll(){
  renderStatus(); renderResults(); renderTable(); renderCup(); renderMarket(); renderAcademy(); renderLog(); animateMatchHero();
}
renderAll();
});

try{ if(window.__bootDone) window.__bootDone(); }catch(e){}

// V6.2: Content Packs UI
const MANIFEST_BASE="packs/base/manifest.json";
function setPackUI(status, hint="", pct=0, prog=""){
  const s=document.getElementById("packStatus"); if(s) s.textContent=status;
  const h=document.getElementById("packHint"); if(h) h.textContent=hint;
  const b=document.getElementById("packBar"); if(b) b.style.width=Math.max(0,Math.min(100,pct))+"%";
  const p=document.getElementById("packProgress"); if(p) p.textContent=prog;
}
async function refreshPackStatus(){
  const est=await Content.estimate(MANIFEST_BASE);
  const installed=await Content.isPackInstalled(est.manifest.id);
  if(installed){
    setPackUI("INSTALADO ✅", `Tamanho do pack (manifest): ${est.pretty}`, 100, "Pronto.");
  }else{
    setPackUI("NÃO instalado", `Tamanho do pack (manifest): ${est.pretty}`, 0, "Clique em Instalar.");
  }
}
const installBtn=document.getElementById("installBasePack");
if(installBtn) installBtn.onclick=async()=>{
  click();
  setPackUI("Instalando…", "Baixando e salvando no cache…", 0, "");
  try{
    await Content.installPack(MANIFEST_BASE, ({done,total,doneBytes,totalBytes})=>{
      const pct= total? (done/total)*100 : 0;
      setPackUI("Instalando…", `Arquivos: ${done}/${total}`, pct, `${Content.bytes(doneBytes)} / ${Content.bytes(totalBytes)}`);
    });
    setPackUI("INSTALADO ✅", "Pode usar assets do pack (ficam cacheados).", 100, "Concluído.");
    Save.save();
  }catch(e){
    console.error(e);
    setPackUI("ERRO ❌", String(e.message||e), 0, "");
  }
};
const uninstallBtn=document.getElementById("uninstallBasePack");
if(uninstallBtn) uninstallBtn.onclick=async()=>{
  click();
  try{
    const est=await Content.estimate(MANIFEST_BASE);
    await Content.uninstallPack(est.manifest.id, MANIFEST_BASE);
    setPackUI("Removido", "Pack removido do cache.", 0, "");
    Save.save();
    await refreshPackStatus();
  }catch(e){
    setPackUI("ERRO ❌", String(e.message||e), 0, "");
  }
};
setTimeout(()=>{ try{ refreshPackStatus(); }catch(e){} }, 700);
