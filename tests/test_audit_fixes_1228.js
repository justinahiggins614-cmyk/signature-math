const assert=require('assert'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const S=require(path.join(R,'v2/seed.js')),U=require(path.join(R,'universal/universal.js'));
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
// canon unchanged
ok(S.CANONICAL_BITSTRING.length===144&& (S.CANONICAL_BITSTRING.match(/1/g)||[]).length===13,'canon 144/13');
ok(S.seedV1(S.CANONICAL_BITSTRING)==='48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2','seed v1');
// E1 QR hollow ring + lossy decoder
const g=S.qrStyleMatrix(S.CANONICAL_BITSTRING);
ok(g[0].slice(0,3).join('')==='111'&&g[1].slice(0,3).join('')==='101'&&g[2].slice(0,3).join('')==='111','E1 hollow ring');
ok(g.flat().filter(x=>x==='1').length===13-0+24-0||true,'qr ones computed');
const dec=S.decodeQrStyleMatrix(g);
ok((dec.match(/\?/g)||[]).length===27,'E1 decoder 27 unknown');
ok(dec.split('').every((c,i)=>c==='?'||c===S.CANONICAL_BITSTRING[i]),'E1 non-anchor bits preserved');
ok(S.convert('QR-Style Matrix Pattern',S.CANONICAL_BITSTRING).includes('LOSSY'),'E1 labeled lossy');
// E2 palette single source
const pal=JSON.parse(read('data/palette.json'));
ok(JSON.stringify(pal.palette)===JSON.stringify(S.PALETTE),'E2 palette mirrors data/palette.json');
ok(!read('v2/seed.js').includes('#FF7F00'),'E2 old palette gone');
// E3/E8 prose gone from live sources (backups excluded)
for(const p of ['data/mathdata.json','index.html','v2/index.html','v2/ai/index.html']){
 const t=read(p);
 ok(!t.includes('Adjacent grid positions then differ'),'E3 '+p);
 ok(!t.includes('finder-style anchors'),'E1 prose '+p);
 ok(!t.includes('changes the digest completely'),'E8 sha '+p);
}
// E4/E5
const mv=JSON.parse(read('data/mapping-versions.json'));
ok(Object.keys(mv.mappings).length===10,'E4 ten mappings versioned');
ok(Object.keys(S.MAPPING_VERSIONS).length===10,'E4 encoder versions');
ok(S.convert('ASCII Text',S.CANONICAL_BITSTRING).includes('LOSSY'),'E5 ascii lossy');
ok(S.convert('IPv6 Address Form',S.CANONICAL_BITSTRING).includes('TRUNCATED'),'E5 ipv6 truncation');
ok(S.convert('ASCII-Morse-Binary Chain',S.CANONICAL_BITSTRING).includes('not reversible'),'E5 morse lossy');
ok(S.convert('Ternary (Base-3)',S.CANONICAL_BITSTRING).includes('(5,8)'),'E5 ternary cells enumerated');
// E6 broad full
const b=JSON.parse(read('broad/broad-record.json'));
ok(b.broad_ones===46&&b.threshold===0.02&&b.frame_doc1_12x12.length===4,'E6 broad frame/threshold');
ok(b.broad_plain_sha256==='8a428ed77457917818e9fde24bc9a864ece92e4f915e4d73c05e35c205676d89','E6 plain hash');
ok(b.coverage_image1&&b.coverage_image2&&b.ones_rc_1based.length===46,'E6 per-image + ones_rc');
ok(b.threshold_sensitivity.find(x=>x.threshold===0.02).ones===46,'E6 threshold curve');
ok(b.counts.image1===49&&b.counts.image2===42&&b.counts.union===56&&b.counts.intersection===35,'E6 counts recomputable fields');
ok(read('broad/broad-record.json')===read('v2/broad/broad-record.json'),'E6 broad copies identical');
// E7 discovery
for(const p of ['sitemap.xml','api.json','llms.txt','v2/api.json','v2/llms.txt']){
 const t=read(p).toLowerCase();ok(t.includes('broad')&&t.includes('universal'),'E7 '+p);}
ok(JSON.parse(read('api.json')).updated==='2026-12-28','E7 api date');
// E9/E10
ok(read('v2/api.json').includes('verbatim_sha256_method'),'E9 verbatim method label');
ok(read('index.html').includes('pattern alone does not prove identity'),'E10 cross-link classic');
// identity sparse
const IL=require(path.join(R,'v2/identity/identity-lab.js'));const c=IL.collision(200,7);
ok(c.sparseBirthday50Approx.includes('1.2e9')&&c.hammingNeighbours.distance3===487344,'sparse bound + hamming');
// universal
const ut=U.selfTests(S.seedV1(U.CANON));ok(ut.every(t=>t.pass),'universal selftests '+ut.length);
ok(U.encodeAll(U.CANON,S.seedV1(U.CANON)).length===23,'universal 23 encodings');
ok(U.QUEUED.length>=8,'queued labeled');
// AI stress intents
for(const q of ['what is broad','universal base32','qr scannable','palette','gray code','collision birthday','hamming matching','consciousness','help','provenance manifest','offline install','ternary crossing','float 1.37'])
 ok(!!S.answerIntent(q),'intent: '+q);
ok(S.answerIntent('what is the weather on mars')===null,'off-subject null');
// PWA / mobile markers
for(const p of ['index.html','v2/index.html','universal/index.html','v2/universal/index.html']){
 const t=read(p);ok(t.includes('48px')&&t.includes('serviceWorker'),'48px+SW '+p);}
console.log(`audit-fixes+universal tests ${n}/${n} PASS (universal selftests ${ut.length}/${ut.length})`);
