/* Each website own database + database AI + 2.0 database, networked to Singularity AI, phone app linked. */
const assert=require('assert'),fs=require('fs'),path=require('path');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const R=path.join(__dirname,'..'),E=require('../database-engine.js');
const net=JSON.parse(fs.readFileSync(R+'/network.json','utf8'));
ok(net.entries.length===9,'9 sites (8 + Broad) in network export');
ok(net.singularity.solver.includes('technological-singularity-2-0'),'singularity ai in export');
const v2net=JSON.parse(fs.readFileSync(R+'/v2/network.json','utf8'));
ok(JSON.stringify(v2net)===JSON.stringify(net),'network.json original = 2.0 export');
const B='https://justinahiggins614-cmyk.github.io/signature-math/';
for(const e of net.entries){
  for(const k of ['original','v2','database_original','database_v2','database_json_original','database_json_v2','phone_app_original','phone_app_v2','database_phone_app_original','database_phone_app_v2','solver_route'])
    ok(!!e[k],e.id+' has '+k);
  for(const ver of ['original','v2']){
    const d=e['database_'+ver].replace(B,''), site=e[ver].replace(B,'');
    const db=JSON.parse(fs.readFileSync(R+'/'+d+'database.json','utf8'));
    ok(db.records.length>=8,e.id+' '+ver+' db records '+db.records.length);
    ok(new Set(db.records.map(r=>r.id)).size===db.records.length,e.id+' '+ver+' ids unique');
    ok(db.records.every(r=>r.id&&r.category&&r.name&&r.body&&r.status),e.id+' '+ver+' record fields');
    // database AI answers from records
    const sample=db.records[0];
    const a=E.answer(db,sample.name);
    ok(a.records.length>0&&a.text.includes('['),e.id+' '+ver+' db-AI answers with record ids');
    const miss=E.answer(db,'zzqqxxyy nonexistent thing');
    ok(miss.text.includes('will not invent')&&miss.text.includes('Singularity'),e.id+' '+ver+' db-AI honest miss + singularity route');
    const cnt=E.answer(db,'how many records');
    ok(cnt.text.includes(String(db.records.length)),e.id+' '+ver+' db-AI count');
    // page: browse/search/chat/network/app
    const h=fs.readFileSync(R+'/'+d+'index.html','utf8');
    for(const s of ['Ask this database AI','Browse records','Networked databases','installBtn','manifest.json','database.json','accessible.txt','technological-singularity-2-0','database-engine.js'])
      ok(h.includes(s),e.id+' '+ver+' db page has '+s);
    ok(h.includes(ver==='original'?'2.0 database':'Original database'),e.id+' '+ver+' cross-linked db version');
    // separate phone app per database + per site
    for(const dir of [d,site]){
      const man=JSON.parse(fs.readFileSync(R+'/'+dir+'manifest.json','utf8'));
      ok(man.name&&man.icons.length===2&&fs.existsSync(R+'/'+dir+'sw.js'),e.id+' '+ver+' separate app '+(dir||'root'));
    }
    // site page links own database + app
    const sh=fs.readFileSync(R+'/'+site+'index.html','utf8');
    ok(sh.includes('data-db-nav')&&sh.includes('Own database + database AI'),e.id+' '+ver+' site links own database');
    ok(sh.includes('installBtn')&&sh.includes('manifest'),e.id+' '+ver+' site phone app linked');
    ok(fs.existsSync(R+'/'+d+'accessible.txt'),e.id+' '+ver+' accessible txt');
  }
}
// spot content
const sdcf=JSON.parse(fs.readFileSync(R+'/v2/sdcf/database/database.json','utf8'));
ok(sdcf.records.filter(r=>r.category==='instruction').length===27,'sdcf db 27 instructions');
ok(sdcf.records.some(r=>r.status.includes('PENDING')),'sdcf db pending gates honest');
const sig=JSON.parse(fs.readFileSync(R+'/v2/database/database.json','utf8'));
ok(sig.records.filter(r=>r.category==='conversion').length===32,'signature 2.0 db 32 conversions');
console.log(`database tests ${n}/${n} PASS`);
