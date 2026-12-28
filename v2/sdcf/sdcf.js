
(function(root){"use strict";
/* SDCF-1 software reference machine. Runs on conventional hardware today;
   physical substrate not selected/validated. By Anonymous of Peace. */
var OPS=["NOP","LOAD","STORE","MOV","ADD","SUB","MUL","DIV","MOD","AND","OR","XOR","NOT","SHL","SHR","CMP","JMP","JZ","JNZ","CALL","RET","PUSH","POP","IN","OUT","HALT","ERR"];
function Machine(memSize){this.regs=new Array(16).fill(0);this.mem=new Array(memSize||256).fill(0);
 this.stack=[];this.pc=0;this.z=0;this.n=0;this.out=[];this.trace=[];this.halted=false;this.error=null;this.steps=0}
Machine.prototype.flags=function(v){this.z=v===0?1:0;this.n=v<0?1:0;return v};
function assemble(src){var labels={},prog=[],lines=String(src).split(/\n/);
 lines.forEach(function(raw){var line=raw.split(";")[0].trim();if(!line)return;
  var m=line.match(/^([A-Za-z_][\w]*):\s*(.*)$/);if(m){labels[m[1]]=prog.length;line=m[2].trim();if(!line)return}
  var parts=line.split(/\s+/),op=parts[0].toUpperCase(),rest=parts.slice(1).join(" ");
  var args=rest?rest.split(",").map(function(s){return s.trim()}):[];
  prog.push({op:op,args:args,src:raw.trim()})});
 prog.forEach(function(ins){ins.args=ins.args.map(function(a){return labels.hasOwnProperty(a)?String(labels[a]):a})});
 return{prog:prog,labels:labels}}
Machine.prototype.val=function(a){if(/^R\d+$/i.test(a))return this.regs[parseInt(a.slice(1),10)];
 if(/^\[R\d+\]$/i.test(a))return this.mem[this.regs[parseInt(a.slice(2,-1),10)]];
 if(/^\[\d+\]$/.test(a))return this.mem[parseInt(a.slice(1,-1),10)];
 var n=Number(a);if(isNaN(n))throw new Error("bad operand "+a);return n};
Machine.prototype.set=function(a,v){if(/^R\d+$/i.test(a)){this.regs[parseInt(a.slice(1),10)]=v;return}
 if(/^\[R\d+\]$/i.test(a)){this.mem[this.regs[parseInt(a.slice(2,-1),10)]]=v;return}
 if(/^\[\d+\]$/.test(a)){this.mem[parseInt(a.slice(1,-1),10)]=v;return}throw new Error("bad destination "+a)};
Machine.prototype.run=function(prog,input,maxSteps){input=input||[];maxSteps=maxSteps||100000;var ip=0;
 while(!this.halted&&this.pc>=0&&this.pc<prog.length){if(++this.steps>maxSteps){this.error="step limit";break}
  var ins=prog[this.pc],a=ins.args,cur=this.pc;this.pc++;
  try{switch(ins.op){
   case "NOP":break;case "HALT":this.halted=true;break;
   case "LOAD":case "MOV":this.flags(this.val(a[1]));this.set(a[0],this.val(a[1]));break;
   case "STORE":this.set(a[0],this.val(a[1]));break;
   case "ADD":this.set(a[0],this.flags(this.val(a[0])+this.val(a[1])));break;
   case "SUB":this.set(a[0],this.flags(this.val(a[0])-this.val(a[1])));break;
   case "MUL":this.set(a[0],this.flags(this.val(a[0])*this.val(a[1])));break;
   case "DIV":if(this.val(a[1])===0)throw new Error("divide by zero");this.set(a[0],this.flags(Math.trunc(this.val(a[0])/this.val(a[1]))));break;
   case "MOD":if(this.val(a[1])===0)throw new Error("mod by zero");this.set(a[0],this.flags(this.val(a[0])%this.val(a[1])));break;
   case "AND":this.set(a[0],this.flags(this.val(a[0])&this.val(a[1])));break;
   case "OR":this.set(a[0],this.flags(this.val(a[0])|this.val(a[1])));break;
   case "XOR":this.set(a[0],this.flags(this.val(a[0])^this.val(a[1])));break;
   case "NOT":this.set(a[0],this.flags(~this.val(a[0])));break;
   case "SHL":this.set(a[0],this.flags(this.val(a[0])<<this.val(a[1])));break;
   case "SHR":this.set(a[0],this.flags(this.val(a[0])>>this.val(a[1])));break;
   case "CMP":this.flags(this.val(a[0])-this.val(a[1]));break;
   case "JMP":this.pc=this.val(a[0]);break;
   case "JZ":if(this.z)this.pc=this.val(a[0]);break;
   case "JNZ":if(!this.z)this.pc=this.val(a[0]);break;
   case "CALL":this.stack.push(this.pc);this.pc=this.val(a[0]);break;
   case "RET":if(!this.stack.length)throw new Error("return with empty stack");this.pc=this.stack.pop();break;
   case "PUSH":this.stack.push(this.val(a[0]));break;
   case "POP":if(!this.stack.length)throw new Error("pop empty stack");this.set(a[0],this.stack.pop());break;
   case "IN":this.set(a[0],ip<input.length?input[ip++]:0);break;
   case "OUT":this.out.push(this.val(a[0]));break;
   case "ERR":throw new Error("program error instruction");
   default:throw new Error("unknown instruction "+ins.op);
  }}catch(e){this.error=e.message;this.halted=true}
  this.trace.push(cur+": "+ins.src+"  R0="+this.regs[0]+" R1="+this.regs[1]+" R2="+this.regs[2]+" Z="+this.z+" out=["+this.out.join(",")+"]");
 }
 return{out:this.out,regs:this.regs.slice(),error:this.error,steps:this.steps,trace:this.trace}}
/* Tiny compiler: let x = expr ; print x ; expr = terms with + - * / and names/numbers.
   Variables live in memory cells 200+. Honest scope: straight-line programs. */
function compile(src){var vars={},next=200,asm=[];
 function cell(n){if(!(n in vars))vars[n]=next++;return vars[n]}
 String(src).split(/\n/).forEach(function(raw){var line=raw.trim().replace(/;$/,"");if(!line)return;
  var m=line.match(/^let\s+(\w+)\s*=\s*(.+)$/),p=line.match(/^print\s+(.+)$/);
  function expr(e){var toks=e.match(/\w+|[+\-*\/()]/g)||[],first=true,op="+";
   toks.forEach(function(t){if("+-*/".indexOf(t)>=0){op=t;return}
    var v=/^\d+$/.test(t)?t:"["+cell(t)+"]";
    if(first){asm.push("LOAD R0, "+v);first=false}
    else asm.push(({ "+":"ADD","-":"SUB","*":"MUL","/":"DIV"})[op]+" R0, "+v)})}
  if(m){expr(m[2]);asm.push("STORE ["+cell(m[1])+"], R0")}
  else if(p){expr(p[1]);asm.push("OUT R0")}
  else throw new Error("cannot compile: "+line)});
 asm.push("HALT");return asm.join("\n")}
function runSource(src,input){var a=assemble(src);var m=new Machine(256);return m.run(a.prog,input)}
var api={OPS:OPS,Machine:Machine,assemble:assemble,compile:compile,runSource:runSource};
if(typeof module!=="undefined"&&module.exports)module.exports=api;root.SDCF=api;
})(typeof window!=="undefined"?window:globalThis);
