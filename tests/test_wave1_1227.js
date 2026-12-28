/* Wave1 2026-12-27: identity lab + SDCF-1. Executed tests. */
const assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const Seed=require('../v2/seed.js'),Lab=require('../v2/identity/identity-lab.js'),S=require('../v2/sdcf/sdcf.js');
// identity
ok(Lab.CANON.length===144&& (Lab.CANON.match(/1/g)||[]).length===13,'canon 144/13');
ok(Seed.seedV1(Lab.CANON)==='48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2','seed vector');
let r=Lab.reproducibility(Seed.seedV1,500);ok(r.identical===500,'repro 500/500');
ok(r.perturbations.every(p=>p.seedChanged),'avalanche all perturbations');
let m0=Lab.measureSim(0,0.30,500,1);ok(m0.exactRate===1,'zero noise exact');
let m1=Lab.measureSim(0.15,0.30,2000,42);ok(m1.exactRate>0.9,'low noise mostly exact '+m1.exactRate);
let m2=Lab.measureSim(0.6,0.30,2000,42);ok(m2.exactRate<m1.exactRate,'high noise worse (honest break)');
let c=Lab.collision(20000,7);ok(c.duplicates===0,'no random dup in 20k');
ok(c.structuredDuplicates===0,'single-bit structured distinct');
ok(Math.abs(c.randomPairMeanHamming-72)<4,'hamming mean ~72: '+c.randomPairMeanHamming);
ok(c.collisionProbAt1e9<1e-24,'birthday prob tiny');
// SDCF
const run=(s,i)=>S.runSource(s,i);
ok(run('LOAD R0, 6\nMUL R0, 7\nOUT R0\nHALT').out[0]===42,'mul');
ok(run('LOAD R0, 0\nLOAD R1, 1\nloop: ADD R0, R1\nADD R1, 1\nCMP R1, 11\nJNZ loop\nOUT R0\nHALT').out[0]===55,'loop sum');
ok(run('LOAD R0, 5\nCALL dbl\nOUT R0\nHALT\ndbl: ADD R0, R0\nRET').out[0]===10,'call/ret');
ok(run('LOAD R0, 99\nSTORE [10], R0\nLOAD R1, [10]\nOUT R1\nHALT').out[0]===99,'memory');
ok(run('LOAD R0, 12\nAND R0, 10\nOUT R0\nHALT').out[0]===8,'and');
ok(run('LOAD R0, 12\nXOR R0, 10\nOUT R0\nHALT').out[0]===6,'xor');
ok(run('LOAD R0, 1\nSHL R0, 8\nOUT R0\nHALT').out[0]===256,'shl');
ok(run('PUSH 7\nPOP R0\nOUT R0\nHALT').out[0]===7,'stack');
ok(run('IN R0\nADD R0, 1\nOUT R0\nHALT',[41]).out[0]===42,'io');
ok(run(S.compile('let a = 6\nlet b = a * 7 + 2\nprint b')).out[0]===44,'compiler');
ok(!!run('LOAD R0, 1\nDIV R0, 0\nHALT').error,'div0 trapped');
ok(!!run('FLY R0\nHALT').error,'unknown trapped');
ok(!!run('POP R0\nHALT').error,'stack underflow trapped');
ok(run('LOAD R0, 3\nCMP R0, 3\nJZ eq\nLOAD R0, 0\neq: OUT R0\nHALT').out[0]===3,'jz');
ok(S.OPS.length===27,'27 ops');
let tr=run('LOAD R0, 1\nOUT R0\nHALT');ok(tr.trace.length===3,'trace');
// pages contain required honesty text
const fs=require('fs');
const idh=fs.readFileSync(__dirname+'/../v2/identity/index.html','utf8');
ok(idh.includes('does not establish universal identity'),'limitation exact on identity page');
const sh=fs.readFileSync(__dirname+'/../v2/sdcf/index.html','utf8');
ok(sh.includes('not yet a semiconductor replacement'),'sdcf honest');
ok(sh.includes('PENDING — lab'),'gates pending labeled');
const v2=fs.readFileSync(__dirname+'/../v2/index.html','utf8');
ok(v2.includes('identity-limitation')&&v2.includes('design-2030.css'),'v2 wired + design');
ok(v2.includes("No claim of consciousness or self-awareness is made"),'approved line intact');
const cl=fs.readFileSync(__dirname+'/../index.html','utf8');
ok(cl.includes('does not establish universal identity'),'classic limitation');

// collapse/expand round-trip
let sample=['Singularity 2.0','ELF 2.0','SDCF-1','Signature Math 2.0'];
let rec=Lab.collapse(sample,Seed.sha256Hex);
ok(rec.count===4&&rec.recordId.startsWith('JAH-COLLAPSE-'),'collapse record');
let rec2=Lab.collapse([...sample].reverse(),Seed.sha256Hex);
ok(rec.manifestSha256===rec2.manifestSha256,'canonical order: input order irrelevant');
let ex=Lab.expand(rec,sample,Seed.sha256Hex);
ok(ex.ok&&ex.manifestSha256===rec.manifestSha256,'expand round-trip identical hash');
ok(JSON.stringify(ex.entries)===JSON.stringify(Lab.canonicalList(sample)),'expanded list exact');
ok(!Lab.expand(rec,[...sample,'tamper'],Seed.sha256Hex).ok,'tamper caught');
ok(!Lab.expand(rec,sample.slice(1),Seed.sha256Hex).ok,'missing entry caught');
let big=Array.from({length:5000},(_,i)=>'entry-'+i);
let brec=Lab.collapse(big,Seed.sha256Hex);
ok(Lab.expand(brec,[...big].reverse(),Seed.sha256Hex).ok,'5000-entry collapse/expand');

for(const f of ['sdcf/index.html','bsc/index.html','identity/index.html','v2/bsc/index.html','network.json','v2/network.json'])
  ok(fs.existsSync(__dirname+'/../'+f),'exists '+f);
const net=JSON.parse(fs.readFileSync(__dirname+'/../v2/network.json','utf8'));
ok(net.entries.length===3&&net.entries.every(e=>e.original&&e.v2&&e.solver_route),'network original+2.0+singularity routes');

for(const d of ['','v2/','sdcf/','v2/sdcf/','bsc/','v2/bsc/','identity/','v2/identity/']){
 const man=JSON.parse(fs.readFileSync(__dirname+'/../'+d+'manifest.json','utf8'));
 ok(man.name&&man.icons.length===2&&fs.existsSync(__dirname+'/../'+d+'sw.js'),'separate PWA '+(d||'root')+' '+man.name);}
console.log(`wave1 tests ${n}/${n} PASS`);
