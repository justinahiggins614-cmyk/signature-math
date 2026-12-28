/* Database engine + database AI: chat over this database only.
   Check records, pull, reorganize, deliver with record ids. Honest local brain. */
(function(root){
"use strict";
var STOP={the:1,a:1,an:1,is:1,are:1,what:1,how:1,do:1,does:1,of:1,to:1,in:1,on:1,for:1,me:1,show:1,list:1,all:1,tell:1,about:1};
function toks(s){return String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(function(w){return w&&!STOP[w]})}
function score(rec,q){var t=toks(q),hay=(rec.id+" "+rec.category+" "+rec.name+" "+rec.body+" "+rec.status).toLowerCase(),s=0;
 t.forEach(function(w){if(rec.name.toLowerCase().indexOf(w)>=0)s+=5;if(rec.category.toLowerCase()===w)s+=4;if(hay.indexOf(w)>=0)s+=1});return s}
function search(records,q){return records.map(function(r){return{r:r,s:score(r,q)}}).filter(function(x){return x.s>0})
 .sort(function(a,b){return b.s-a.s||a.r.id.localeCompare(b.r.id)}).map(function(x){return x.r})}
function categories(records){var c={};records.forEach(function(r){c[r.category]=(c[r.category]||0)+1});return c}
function answer(db,q){
 var records=db.records||[],low=String(q||"").toLowerCase();
 if(/^(list|show all|all records)/.test(low))return{records:records.slice(0,20),text:"Checked "+records.length+" records in "+db.name+". First "+Math.min(20,records.length)+":\n"+records.slice(0,20).map(function(r){return"• "+r.name+" ["+r.id+"] — "+r.status}).join("\n")};
 if(/count|how many/.test(low)){var c=categories(records);return{records:[],text:db.name+" holds "+records.length+" records. Categories: "+Object.keys(c).sort().map(function(k){return k+" "+c[k]}).join(", ")+"."}}
 var hits=search(records,q).slice(0,5);
 if(!hits.length)return{records:[],text:"I checked all "+records.length+" records in "+db.name+" and found no match for that. I will not invent one. Ask the Singularity AI for beyond this database: "+db.singularity_route+"?q="+encodeURIComponent(q)};
 return{records:hits,text:"Checked "+records.length+" records, pulled "+hits.length+", reorganized:\n"+hits.map(function(r){return"• "+r.name+" ["+r.id+" · "+r.category+" · "+r.status+"]\n  "+r.body}).join("\n")};
}
var api={search:search,answer:answer,categories:categories,score:score};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.DbEngine=api;
})(typeof window!=="undefined"?window:globalThis);
