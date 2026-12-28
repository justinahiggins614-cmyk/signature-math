
(function(root){"use strict";
var CANON="000000000000000000000000000000000000000000000000000000011100001111011000001000100000010001000000000000000000000000000000000000000000000000000000";
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hamming(a,b){var d=0;for(var i=0;i<a.length;i++)if(a[i]!==b[i])d++;return d}
function flip(bits,pos){var a=bits.split("");pos.forEach(function(p){a[p]=a[p]==="1"?"0":"1"});return a.join("")}
function randomBits(r,n){var s="";for(var i=0;i<n;i++)s+=r()<0.5?"0":"1";return s}
function measureSim(noise,threshold,trials,seed){var r=rng(seed||42),exact=0,bitErr=0;
 for(var t=0;t<trials;t++){var out="";for(var i=0;i<144;i++){var ink=CANON[i]==="1"?0.60:0.01;var v=ink+(r()*2-1)*noise;out+=v>threshold?"1":"0"}
  if(out===CANON)exact++;bitErr+=hamming(out,CANON)}
 return{trials:trials,noise:noise,threshold:threshold,exactRate:exact/trials,meanBitErrors:bitErr/trials}}
function collision(sample,seed){var r=rng(seed||7),seen={},dup=0,i,b;
 for(i=0;i<sample;i++){b=randomBits(r,144);if(seen[b])dup++;seen[b]=1}
 var structured={},sdup=0;for(i=0;i<144;i++){b=flip(CANON,[i]);if(structured[b])sdup++;structured[b]=1}
 var pairs=0,sum=0,min=144;for(i=0;i<2000;i++){var d=hamming(randomBits(r,144),randomBits(r,144));sum+=d;if(d<min)min=d;pairs++}
 return{sample:sample,duplicates:dup,structuredSingleBit:144,structuredDuplicates:sdup,randomPairMeanHamming:sum/pairs,randomPairMinHamming:min,
  birthday50Approx:"1.18 x 2^72 patterns (~5.6e21)",collisionProbAt1e9:Math.pow(1e9,2)/Math.pow(2,145),
  sparsePatterns:"C(144,13) = 2^59.87 patterns with exactly 13 ones",sparseBirthday50Approx:"~1.2e9 patterns (1.18 x 2^29.9) over the exactly-13-ones set; real signings are correlated/clustered, smaller still",hammingNeighbours:{distance1:144,distance2:10296,distance3:487344},note:"Probabilistic bound for uniform random 144-bit patterns. Not a proof of uniqueness; measured marks are sparse and not uniform random - never quote the uniform bound as the identity-collision bound for measured marks. Matching needs a stated Hamming threshold + false-accept/false-reject rates, which do not exist yet."}}
function reproducibility(seedFn,runs){var first=seedFn(CANON),same=0;for(var i=0;i<runs;i++)if(seedFn(CANON)===first)same++;
 var pert=[];[1,2,4,8,16,72].forEach(function(k){var pos=[];for(var i=0;i<k;i++)pos.push(i*7%144);var b=flip(CANON,pos);
  pert.push({flips:k,hamming:hamming(CANON,b),seedChanged:seedFn(b)!==first})});
 return{runs:runs,identical:same,seed:first,perturbations:pert}}

function canonicalList(entries){return entries.map(function(e){return String(e).trim()}).filter(Boolean)
 .sort(function(a,b){return a<b?-1:a>b?1:0})}
function collapse(entries,sha){var list=canonicalList(entries);
 var manifest=list.join("\n");var root=sha(manifest);
 return{kind:"universal-seed-collapse-v1",count:list.length,manifestSha256:root,
  seedIdentity:"48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2",
  recordId:"JAH-COLLAPSE-"+root.slice(0,12).toUpperCase(),
  note:"144-bit seed + manifest hash identify and verify the list. They do not contain the list; expansion needs the manifest/generator."}}
function expand(record,entries,sha){var list=canonicalList(entries);
 var root=sha(list.join("\n"));
 if(root!==record.manifestSha256||list.length!==record.count)
  return{ok:false,error:"manifest does not match collapsed record - list changed, missing, or wrong manifest",expected:record.manifestSha256,got:root};
 return{ok:true,count:list.length,entries:list,manifestSha256:root}}
var api={canonicalList:canonicalList,collapse:collapse,expand:expand,CANON:CANON,hamming:hamming,flip:flip,measureSim:measureSim,collision:collision,reproducibility:reproducibility,rng:rng,randomBits:randomBits};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.IdentityLab=api;
})(typeof window!=="undefined"?window:globalThis);
