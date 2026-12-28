/* Signature Broad 24x24 companion tests. Canon must stay untouched. */
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const R=path.join(__dirname,'..');let pass=0,fail=0;
function ok(c,m){if(c){pass++}else{fail++;console.log('FAIL',m)}}
const CANON='0'.repeat(48)+'000000011100'+'001111011000'+'001000100000'+'010001000000'+'0'.repeat(48);
const SEED=crypto.createHash('sha256').update('Anonymous of Peace|signature-seed-v1|'+CANON).digest('hex');
ok(SEED==='48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2','canon seed unchanged');
for(const d of ['broad','v2/broad']){
  const rec=JSON.parse(fs.readFileSync(path.join(R,d,'broad-record.json'),'utf8'));
  ok(rec.broad_bitstring.length===576,d+' bitstring 576');
  ok(rec.broad_rows.length===24&&rec.broad_rows.every(r=>r.length===24),d+' 24 rows');
  ok(rec.broad_bitstring.split('1').length-1===rec.broad_ones&&rec.broad_ones===46,d+' ones 46');
  const h=crypto.createHash('sha256').update('Anonymous of Peace|signature-broad-v1|'+rec.broad_bitstring).digest('hex');
  ok(h===rec.broad_sha256,d+' hash recompute');
  ok(rec.canon_bitstring===CANON&&rec.canon_seed_v1===SEED,d+' canon untouched in record');
  // downsample any-rule contains all 13 canon
  let ov=0,extra=0;
  for(let r=0;r<12;r++)for(let c=0;c<12;c++){
    const any=[rec.broad_rows[2*r][2*c],rec.broad_rows[2*r][2*c+1],rec.broad_rows[2*r+1][2*c],rec.broad_rows[2*r+1][2*c+1]].includes('1');
    if(any&&CANON[r*12+c]==='1')ov++; if(any&&CANON[r*12+c]==='0')extra++;}
  ok(ov===13&&extra===7,d+' downsample 13 canon +7 extra');
  ok(rec.counts.image1===49&&rec.counts.image2===42&&rec.counts.mean_coverage===46,d+' derivation counts');
  const html=fs.readFileSync(path.join(R,d,'index.html'),'utf8');
  ok(html.includes('46 ones')&&html.includes(rec.broad_sha256)&&html.includes('Canon untouched'),d+' page content');
  ok(!/FB_IMG|legal-signature/.test(html),d+' no signature image published');
  for(const f of ['manifest.json','sw.js','icon-192.png','icon-512.png','accessible.txt'])
    ok(fs.existsSync(path.join(R,d,f)),d+' '+f);
  const man=JSON.parse(fs.readFileSync(path.join(R,d,'manifest.json'),'utf8'));
  ok(man.name.includes('Broad')&&man.icons.length===2,d+' manifest separate app');
  const db=JSON.parse(fs.readFileSync(path.join(R,d,'database/database.json'),'utf8'));
  ok(db.records.length===14,d+' db records');
  ok(new Set(db.records.map(r=>r.id)).size===14,d+' db ids unique');
  const engine=require(path.join(R,'database-engine.js'));
  const ans=engine.answer(db,'downsample canon core');
  ok(ans.records.length>0&&ans.text.includes('JAH-BROAD-DOWNSAMPLE'),d+' db-AI sample');
  const miss=engine.answer(db,'zzzzqqqq');
  ok(miss.text.includes('no match'),d+' db-AI honest miss');
  for(const f of ['index.html','manifest.json','sw.js','icon-192.png','accessible.txt'])
    ok(fs.existsSync(path.join(R,d,'database',f)),d+'/database '+f);
}
for(const p of ['site-index/index.html','v2/site-index/index.html']){
  const s=fs.readFileSync(path.join(R,p),'utf8');
  ok(s.includes('Alphabetical index')&&s.includes('Categories')&&s.includes('Broad'),p+' index');
  const order=['AI','Broad','BSC','Database','Generator','Identity Lab','Information','SDCF-1','Signature Math','Site Index','Spec'];
  let last=-1,sorted=true;
  for(const n of order){const i=s.indexOf('<strong>'+n+'</strong>');if(i<last)sorted=false;last=i;}
  ok(sorted,p+' alphabetized');
}
for(const p of ['network.json','v2/network.json']){
  const net=JSON.parse(fs.readFileSync(path.join(R,p),'utf8'));
  const e=net.entries.find(x=>x.id==='signature-broad');
  ok(!!e&&e.broad_ones===46&&e.canon_unchanged===true,p+' network broad entry');
}
for(const p of ['v2/identity/index.html','v2/bsc/index.html','v2/sdcf/index.html','v2/broad/index.html']){
  const s=fs.readFileSync(path.join(R,p),'utf8');
  ok(s.includes('details class="menu"')&&s.includes('broad/'),p+' compact menu + broad link');
}
console.log(`broad tests ${pass}/${pass+fail}`);
process.exit(fail?1:0);
