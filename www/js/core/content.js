/* V6.2 Content Packs - cache assets by manifest */
const Content=(function(){
  const CACHE_NAME="fm-packs-v1";
  function bytes(n){
    if(!n && n!==0) return "—";
    const u=["B","KB","MB","GB"]; let i=0; let x=n;
    while(x>=1024 && i<u.length-1){ x/=1024; i++; }
    return `${x.toFixed(i===0?0:1)} ${u[i]}`;
  }
  async function getCache(){ return await caches.open(CACHE_NAME); }

  async function isPackInstalled(packId){
    const key=`pack:${packId}:installed`;
    return localStorage.getItem(key)==="1";
  }
  async function setPackInstalled(packId, v){
    const key=`pack:${packId}:installed`;
    localStorage.setItem(key, v?"1":"0");
  }

  async function loadManifest(url){
    const res=await fetch(url, {cache:"no-store"});
    if(!res.ok) throw new Error("Não consegui baixar manifest");
    return await res.json();
  }

  async function installPack(manifestUrl, onProgress){
    const m=await loadManifest(manifestUrl);
    const cache=await getCache();
    const totalBytes=m.files.reduce((s,f)=>s+(f.size||0),0);
    let doneBytes=0, done=0, total=m.files.length;

    for(const file of m.files){
      const req=new Request(file.url, {cache:"reload"});
      let res=await cache.match(req);
      if(!res){
        const net=await fetch(req);
        if(!net.ok) throw new Error("Falha ao baixar "+file.url);
        await cache.put(req, net.clone());
      }
      done++;
      doneBytes += (file.size||0);
      if(onProgress) onProgress({pack:m, done, total, doneBytes, totalBytes});
    }

    await setPackInstalled(m.id, true);
    return m;
  }

  async function uninstallPack(packId, manifestUrl){
    const cache=await getCache();
    const m=await loadManifest(manifestUrl);
    for(const file of m.files){
      await cache.delete(file.url);
    }
    await setPackInstalled(packId, false);
    return true;
  }

  async function estimate(manifestUrl){
    const m=await loadManifest(manifestUrl);
    const totalBytes=m.files.reduce((s,f)=>s+(f.size||0),0);
    return {manifest:m, totalBytes, pretty:bytes(totalBytes)};
  }

  return {installPack, uninstallPack, isPackInstalled, estimate, bytes};
})();
