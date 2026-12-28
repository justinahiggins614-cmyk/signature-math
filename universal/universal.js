/* Signature Universal encodings v1 (2026-12-28). By Anonymous of Peace.
   Canon 144 bits / 18 bytes unchanged. Every encoding labeled
   lossless / lossy / demo. Queued items are listed, not claimed built.
   Signature Math — deterministic, proven by executed tests. It either
   works or it doesn't. Test it. No claim of consciousness or
   self-awareness is made. */
(function(root){"use strict";
var CANON="000000000000000000000000000000000000000000000000000000011100001111011000001000100000010001000000000000000000000000000000000000000000000000000000";
function bytesOf(bits){var b=String(bits||CANON).replace(/\s+/g,"");if(!/^[01]+$/.test(b))throw new Error("bits 0/1 only");
 var p=b+"0".repeat((8-b.length%8)%8),o=[];for(var i=0;i<p.length;i+=8)o.push(parseInt(p.slice(i,i+8),2));return o}
function bitsOf(bytes){return bytes.map(function(x){return x.toString(2).padStart(8,"0")}).join("")}
function hex(bytes){return bytes.map(function(x){return x.toString(16).padStart(2,"0")}).join("")}
/* generic base-N over bytes (big integer), leading zero bytes preserved */
function baseN(bytes,alpha){var n=BigInt(alpha.length),v=0n;bytes.forEach(function(x){v=v*256n+BigInt(x)});
 var out=v===0n?alpha[0]:"";while(v>0n){out=alpha[Number(v%n)]+out;v/=n}
 var lead=0;while(lead<bytes.length&&bytes[lead]===0)lead++;return alpha[0].repeat(lead)+out}
function unBaseN(text,alpha){var n=BigInt(alpha.length),v=0n;
 for(var i=0;i<text.length;i++){var d=alpha.indexOf(text[i]);if(d<0)throw new Error("invalid char "+text[i]);v=v*n+BigInt(d)}
 var bytes=[];while(v>0n){bytes.unshift(Number(v%256n));v/=256n}
 var lead=0;while(lead<text.length&&text[lead]===alpha[0])lead++;return new Array(lead).fill(0).concat(bytes)}
var B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",CROCK="0123456789ABCDEFGHJKMNPQRSTVWXYZ",
 B58="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base32(bytes,alpha){var bits=bitsOf(bytes),out="";bits+="0".repeat((40-bits.length%40)%40);
 for(var i=0;i<bits.length;i+=5)out+=alpha[parseInt(bits.slice(i,i+5),2)];return out}
function unBase32(text,alpha,byteLen){var bits="";for(var i=0;i<text.length;i++){var d=alpha.indexOf(text[i]);
 if(d<0)throw new Error("invalid base32 char");bits+=d.toString(2).padStart(5,"0")}
 var o=[];for(var j=0;j<(byteLen||18)*8;j+=8)o.push(parseInt(bits.slice(j,j+8),2));return o}
function crc32(bytes){var c=0xFFFFFFFF;bytes.forEach(function(x){c^=x;for(var k=0;k<8;k++)c=(c>>>1)^(0xEDB88320&-(c&1))});
 return (c^0xFFFFFFFF)>>>0}
function adler32(bytes){var a=1,b=0;bytes.forEach(function(x){a=(a+x)%65521;b=(b+a)%65521});return ((b<<16)|a)>>>0}
function fnv1a64(bytes){var h=14695981039346656037n;bytes.forEach(function(x){h^=BigInt(x);h=(h*1099511628211n)&((1n<<64n)-1n)});
 return h.toString(16).padStart(16,"0")}
function hamming74(bits){var out=[];for(var i=0;i<bits.length;i+=4){var d=bits.slice(i,i+4).split("").map(Number);
 while(d.length<4)d.push(0);var p1=d[0]^d[1]^d[3],p2=d[0]^d[2]^d[3],p3=d[1]^d[2]^d[3];
 out.push(""+p1+p2+d[0]+p3+d[1]+d[2]+d[3])}return out.join(" ")}
function unHamming74(text){return text.trim().split(/\s+/).map(function(g){return g[2]+g[4]+g[5]+g[6]}).join("")}
function manchester(bits){return bits.split("").map(function(b){return b==="1"?"10":"01"}).join("")}
function unManchester(t){var o="";for(var i=0;i<t.length;i+=2){if(t.slice(i,i+2)==="10")o+="1";else if(t.slice(i,i+2)==="01")o+="0";else throw new Error("invalid Manchester pair")}return o}
function nrzi(bits){var level=0,out="";bits.split("").forEach(function(b){if(b==="1")level^=1;out+=level});return out}
function unNrzi(t){var prev=0,o="";t.split("").forEach(function(c){var l=Number(c);o+=(l!==prev?"1":"0");prev=l});return o}
function braille(bits){var out="";for(var i=0;i<bits.length;i+=6){var g=bits.slice(i,i+6).padEnd(6,"0");
 /* dot order 1,2,3,4,5,6 -> bits 0..5 of U+2800 block (demo mapping, labeled) */
 var v=0;for(var j=0;j<6;j++)if(g[j]==="1")v|=1<<j;out+=String.fromCharCode(0x2800+v)}return out}
function unBraille(t){var o="";for(var i=0;i<t.length;i++){var v=t.charCodeAt(i)-0x2800;
 for(var j=0;j<6;j++)o+=((v>>j)&1)}return o}
function percent(bytes){return bytes.map(function(x){return "%"+x.toString(16).toUpperCase().padStart(2,"0")}).join("")}
function unPercent(t){var o=[];for(var i=0;i<t.length;i+=3){if(t[i]!=="%")throw new Error("percent form expected");o.push(parseInt(t.slice(i+1,i+3),16))}return o}
/* container forms over the 18 bytes */
function cborBytes(bytes){return hex([0x50+ (bytes.length<24?bytes.length:0)].concat(bytes.length<24?bytes:[]))}
function msgpackBytes(bytes){return hex([0xc4,bytes.length].concat(bytes))}
function derOctet(bytes){return hex([0x04,bytes.length].concat(bytes))}
function protobufBytes(bytes){return hex([0x0a,bytes.length].concat(bytes))} /* field 1, length-delimited */
function unContainer(hexText,prefixLen){var o=[];for(var i=prefixLen*2;i<hexText.length;i+=2)o.push(parseInt(hexText.slice(i,i+2),16));return o}
function pbm(bits){var rows=[];for(var i=0;i<144;i+=12)rows.push(bits.slice(i,i+12).split("").join(" "));
 return "P1\n# Signature canon 12x12, 1=ink\n12 12\n"+rows.join("\n")+"\n"}
function svgCells(bits){var r="";for(var i=0;i<bits.length;i++)if(bits[i]==="1")
 r+='<rect x="'+(i%12)+'" y="'+Math.floor(i/12)+'" width="1" height="1"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><rect width="12" height="12" fill="#fff"/><g fill="#000">'+r+"</g></svg>"}
function gcode(bits){var lines=["; Signature canon plot, demo G-code, mm, cell=10mm","G21 G90","M3 S0"];
 for(var i=0;i<bits.length;i++)if(bits[i]==="1"){lines.push("G0 X"+((i%12)*10)+" Y"+(Math.floor(i/12)*10)+" ; cell row "+(Math.floor(i/12)+1)+" col "+((i%12)+1))}
 lines.push("M5","M2");return lines.join("\n")}
function stlVoxel(bits){var s="solid signature_canon_voxel_demo\n";
 for(var i=0;i<bits.length;i++)if(bits[i]==="1"){var x=i%12,y=Math.floor(i/12);
  s+=" facet normal 0 0 1\n  outer loop\n   vertex "+x+" "+y+" 1\n   vertex "+(x+1)+" "+y+" 1\n   vertex "+(x+1)+" "+(y+1)+" 1\n  endloop\n endfacet\n"}
 return s+"endsolid signature_canon_voxel_demo\n"}
function wavBytes(bits){ /* 144 samples, 8000Hz 16-bit PCM, 1=+16000 0=-16000 */
 var n=bits.length,data=n*2,out=new Uint8Array(44+data),v=new DataView(out.buffer);
 function str(o,s){for(var i=0;i<s.length;i++)out[o+i]=s.charCodeAt(i)}
 str(0,"RIFF");v.setUint32(4,36+data,true);str(8,"WAVEfmt ");v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,data,true);
 for(var i=0;i<n;i++)v.setInt16(44+i*2,bits[i]==="1"?16000:-16000,true);return out}
function midiBytes(bits){ /* SMF format 0, one track, lit row->pitch encoder-v1 */
 var ev=[];for(var i=0;i<bits.length;i++)if(bits[i]==="1"){var note=72-Math.floor(i/12)*2;
  ev.push(0x00,0x90,note,0x64,0x60,0x80,note,0x00)}
 ev.push(0x00,0xff,0x2f,0x00);
 var head=[0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,0,96,0x4d,0x54,0x72,0x6b,
  (ev.length>>>24)&255,(ev.length>>>16)&255,(ev.length>>>8)&255,ev.length&255];
 return new Uint8Array(head.concat(ev))}
function uuidStyle(seedHex){var h=seedHex.slice(0,32).split("");h[12]="5";h[16]="8";
 var s=h.join("");return s.slice(0,8)+"-"+s.slice(8,12)+"-"+s.slice(12,16)+"-"+s.slice(16,20)+"-"+s.slice(20)}
function ulidStyle(seedHex){var crock=CROCK,v=BigInt("0x"+seedHex.slice(0,32)),out="";
 for(var i=0;i<26;i++){out=crock[Number(v%32n)]+out;v/=32n}return out}
var QUEUED=["SHA-3 / BLAKE2 / BLAKE3 (needs vetted implementation, not hand-rolled here)",
 "Reed-Solomon over 18 bytes","real scannable QR / DataMatrix / Aztec / PDF417 payload (needs symbology library + scan test)",
 "Code128 / EAN-UPC with check digit","Base85 / quoted-printable / HTML entities / punycode / UTF-16/32 / Baudot-ITA2 records",
 "geohash/plus-code-shaped demo (labeled demo only)","8b/10b, DTMF, FSK/PSK/QAM points, seven-segment frames",
 "signed manifest (external Ed25519 key) + RFC3161 timestamp — identity from key/custody, not pattern",
 "consented multi-signing dataset + ROC/false-accept/false-reject before any matching claim",
 "print-scan verification loop with ECC; cross-language vectors beyond Python/JS"];
var APPLICATIONS=[
 ["Archival fixity / dedupe fingerprint","seed + manifest hash identify and verify; they do not contain the archive."],
 ["Build / dataset / model-version manifest ID","deterministic ID for a manifest; content lives in the manifest."],
 ["Provenance manifest","external key signature + timestamp give provenance; pattern alone does not."],
 ["Accessibility forms","Braille cells, tactile/haptic pulse pattern (ones in row order), audio PCM/WAV."],
 ["Procedural generation seed","deterministic PRNG stream from seed, labeled NOT secure / not cryptographic."],
 ["Challenge-response","only with a secret key; public seed alone is not authentication."],
 ["Watermark demo","fragile/removable; labeled demo, not protection."],
 ["Registry lookup key","seed as lookup key; registry entry is the record, seed is the key."]];
function encodeAll(bits,seedHex){var b=String(bits||CANON),by=bytesOf(b);
 return [
  {name:"Base32 (RFC4648 alphabet, no padding shown)",label:"lossless with byte length",value:base32(by,B32)},
  {name:"Crockford Base32",label:"lossless with byte length",value:base32(by,CROCK)},
  {name:"Base58",label:"lossless (leading zero bytes preserved)",value:baseN(by,B58)},
  {name:"Percent-encoding of 18 bytes",label:"lossless",value:percent(by)},
  {name:"CRC-32 of 18 bytes",label:"check value, not reversible",value:"0x"+crc32(by).toString(16).padStart(8,"0")},
  {name:"Adler-32 of 18 bytes",label:"check value, not reversible",value:"0x"+adler32(by).toString(16).padStart(8,"0")},
  {name:"FNV-1a 64 of 18 bytes",label:"check value, labeled non-cryptographic",value:fnv1a64(by)},
  {name:"Hamming(7,4) per nibble",label:"error-correcting code, 36 codewords",value:hamming74(b)},
  {name:"Manchester line code",label:"lossless",value:manchester(b)},
  {name:"NRZI line code",label:"lossless given start level 0",value:nrzi(b)},
  {name:"Braille cells (6-bit groups)",label:"lossless demo mapping, 24 cells",value:braille(b)},
  {name:"CBOR byte string (hex)",label:"lossless container",value:cborBytes(by)},
  {name:"MessagePack bin (hex)",label:"lossless container",value:msgpackBytes(by)},
  {name:"ASN.1 DER OCTET STRING (hex)",label:"lossless container",value:derOctet(by)},
  {name:"Protobuf field 1 bytes (hex)",label:"lossless container",value:protobufBytes(by)},
  {name:"UUIDv5-style from Seed v1",label:"style only, not RFC UUIDv5 (SHA-256 based)",value:seedHex?uuidStyle(seedHex):"(needs seed)"},
  {name:"ULID-shaped from Seed v1",label:"shape only, no timestamp semantics",value:seedHex?ulidStyle(seedHex):"(needs seed)"},
  {name:"PBM raster (P1)",label:"lossless raster text",value:pbm(b)},
  {name:"SVG lit cells",label:"lossless vector cells",value:svgCells(b)},
  {name:"G-code plot",label:"demo toolpath, check machine before use",value:gcode(b)},
  {name:"STL voxel top faces",label:"demo mesh, top faces only",value:stlVoxel(b)},
  {name:"WAV PCM",label:"downloadable file, 144 samples 8kHz",value:wavBytes(b).length+" bytes (download button)"},
  {name:"MIDI file",label:"downloadable file, encoder-v1 row->pitch",value:midiBytes(b).length+" bytes (download button)"}]}
function selfTests(seedHex){var by=bytesOf(CANON),out=[];
 function ck(n,c){out.push({name:n,pass:!!c})}
 ck("base32-roundtrip",bitsOf(unBase32(base32(by,B32),B32))===CANON);
 ck("crockford-roundtrip",bitsOf(unBase32(base32(by,CROCK),CROCK))===CANON);
 ck("base58-roundtrip",bitsOf(unBaseN(baseN(by,B58),B58).slice(-18))===CANON);
 ck("percent-roundtrip",bitsOf(unPercent(percent(by)))===CANON);
 ck("hamming-roundtrip",unHamming74(hamming74(CANON))===CANON);
 ck("manchester-roundtrip",unManchester(manchester(CANON))===CANON);
 ck("nrzi-roundtrip",unNrzi(nrzi(CANON))===CANON);
 ck("braille-roundtrip",unBraille(braille(CANON))===CANON);
 ck("cbor-roundtrip",bitsOf(unContainer(cborBytes(by),1))===CANON);
 ck("msgpack-roundtrip",bitsOf(unContainer(msgpackBytes(by),2))===CANON);
 ck("der-roundtrip",bitsOf(unContainer(derOctet(by),2))===CANON);
 ck("protobuf-roundtrip",bitsOf(unContainer(protobufBytes(by),2))===CANON);
 ck("crc32-known",crc32([49,50,51,52,53,54,55,56,57])===0xCBF43926);
 ck("wav-header",String.fromCharCode.apply(null,Array.from(wavBytes(CANON).slice(0,4)))==="RIFF");
 ck("midi-header",String.fromCharCode.apply(null,Array.from(midiBytes(CANON).slice(0,4)))==="MThd");
 ck("pbm-ones",(pbm(CANON).match(/1/g)||[]).length>=13);
 if(seedHex){ck("uuid-style-shape",/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uuidStyle(seedHex)));
  ck("ulid-shaped-length",ulidStyle(seedHex).length===26)}
 return out}
var api={CANON:CANON,bytesOf:bytesOf,bitsOf:bitsOf,base32:base32,unBase32:unBase32,baseN:baseN,unBaseN:unBaseN,
 crc32:crc32,adler32:adler32,fnv1a64:fnv1a64,hamming74:hamming74,unHamming74:unHamming74,
 manchester:manchester,unManchester:unManchester,nrzi:nrzi,unNrzi:unNrzi,braille:braille,unBraille:unBraille,
 percent:percent,unPercent:unPercent,cborBytes:cborBytes,msgpackBytes:msgpackBytes,derOctet:derOctet,
 protobufBytes:protobufBytes,pbm:pbm,svgCells:svgCells,gcode:gcode,stlVoxel:stlVoxel,
 wavBytes:wavBytes,midiBytes:midiBytes,uuidStyle:uuidStyle,ulidStyle:ulidStyle,
 encodeAll:encodeAll,selfTests:selfTests,QUEUED:QUEUED,APPLICATIONS:APPLICATIONS,B58:B58};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.SignatureUniversal=api;
})(typeof window!=="undefined"?window:globalThis);
