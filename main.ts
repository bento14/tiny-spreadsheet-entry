// Tiny spreadsheet evaluator (SPEC.md); re-authored 2026-12-02, DATE year fix.
import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const isE=v=>v?.e;
const[D,V,R,N,NA,U,CC]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(e=>({e}));
const E0=-2209161600000,fin=x=>isFinite(x)?x:U;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const num=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?+v:(m=>m?+m[1]/(m[2]?100:1):V)(NT.exec(v));
const txt=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const bol=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:{'TRUE':true,'FALSE':false}[v.toUpperCase()]??V;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const zb=(v,o)=>v===null?[0,'',false][rk(o)]:v;
const ord=(a,b)=>{
 a=zb(a,b);b=zb(b,a);
 const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;
 if(x===1){a=a.toLowerCase();b=b.toLowerCase();return a<b?-1:a>b?1:0}
 return a<b?-1:a>b?1:0};
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z]+)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(s,rf){
 const t=[];let m,i=0;TOK.lastIndex=0;
 while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
 const op=v=>t[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=[t[i++][5],a,n()];return a};
 const prim=()=>{
  const x=t[i++];
  if(x[1])return['l',+x[1]];
  if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
  if(x[3]){const z=x[3].replaceAll('$',''),[p,q]=z.split(':').map(at),n=q?['R',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]:['r',p[0],p[1]];rf.push(n);return n}
  if(x[4]){const w=x[4].toUpperCase();
   if(!op('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['w',w];
   const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
  const e=cmp();i++;return e};
 const un=()=>(op('-')||op('+')?['n',t[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<><><=>=');
 return cmp();
}
function wb(text){
 const cells=new Map();
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
  if(s[0]=='='){const rf=[];x.a=parse(s.slice(1),rf);x.rf=rf}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells.set(r*32+c,x)}
 const Fs=[...cells.values()].filter(x=>x.a);
 for(const f of Fs){const seen=new Set([f]);(function dfs(x){for(const n of x.rf){const gs=n[0]=='r'?[cells.get(n[2]*32+n[1])]:Fs.filter(g=>g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4]);for(const g of gs){if(g===f)f.k=1;else if(g&&g.a&&!seen.has(g)){seen.add(g);dfs(g)}}}})(f)}
 const val=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.k)return CC;return x.v??(x.v=ev(x.a)??0)};
 const rect=n=>n[0]=='R'?n:n[0]=='r'?['R',n[1],n[2],n[1],n[2]]:null;
 const all=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(val(c,r));return o};
 const nums=a=>{const o=[];for(const n of a){const q=rect(n);const vs=q?all(q):[ev(n)];for(const v of vs){const x=q?v:num(v);if(isE(x))return x;if(typeof x=='number')o.push(x)}}return o};
 const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(o*t<=0)f=k;else break}return f};
 const whole=v=>(v=num(v),isE(v)?v:Math.trunc(v));
 const sum=x=>x.reduce((s,y)=>s+y,0);
 const agg=(a,g)=>{const x=nums(a);return isE(x)?x:g(x)};
 const bn=(op,a,b)=>{
  if(op=='&'){const s=txt(a);if(isE(s))return s;const t=txt(b);return isE(t)?t:s+t}
  if(op[0]>='<'&&op[0]<='>'){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
  const x=num(a);if(isE(x))return x;const y=num(b);if(isE(y))return y;
  if(op=='/')return y==0?D:fin(x/y);
  if(op=='^'){if(x==0)return y==0?U:y<0?D:0;const p=x**y;return p!=p?U:fin(p)}
  return fin(op=='+'?x+y:op=='-'?x-y:x*y);};
 const EV={l:n=>n[1],r:n=>val(n[1],n[2]),R:()=>V,w:()=>N,n:n=>{const v=ev(n[2]);if(n[1]=='+')return v;const x=num(v);return isE(x)?x:-x},p:n=>{const x=num(ev(n[1]));return isE(x)?x:x/100},f:n=>{const f=F[n[1]];return f?f(n[2]):N}};
 function ev(n){const e=EV[n[0]];return e?e(n):bn(n[0],ev(n[1]),ev(n[2]))}
 function side(a,l){if(!a[0]||a[2])return V;const t=txt(ev(a[0]));if(isE(t))return t;const n=a[1]?whole(ev(a[1])):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n?t.slice(-n):''}
 function part(a,k){if(a.length-1)return V;let n=num(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const g=new Date(E0+n*864e5);return[g.getUTCFullYear(),g.getUTCMonth()+1,g.getUTCDate()][k]}
 const F={
  SUM:a=>agg(a,x=>fin(sum(x))),
  AVERAGE:a=>agg(a,x=>x.length?fin(sum(x)/x.length):D),
  MIN:a=>agg(a,x=>x.length?Math.min(...x):0),
  MAX:a=>agg(a,x=>x.length?Math.max(...x):0),
  COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v=='number')n++}else{const v=ev(x);n+=v===null||isE(v)?0:rk(v)!==1||NT.test(v)?1:0}}return n},
  IF:a=>{if(!a[1]||a[3])return V;const c=bol(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
  VLOOKUP:a=>{if(!a[2]||a[4])return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rect(a[1]);if(!q)return V;const c=whole(ev(a[2]));if(isE(c))return c;const p=a[3]?bol(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q[3]-q[1]+1)return R;const k=look(v,all(['R',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?NA:val(q[1]+c-1,q[2]+k)},
  INDEX:a=>{if(!a[1]||a[3])return V;const q=rect(a[0]);if(!q)return V;let r=whole(ev(a[1]));if(isE(r))return r;let c=1;if(a[2]){c=whole(ev(a[2]));if(isE(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R;return val(q[1]+c-1,q[2]+r-1)},
  MATCH:a=>{if(!a[1]||a[3])return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rect(a[1]);if(!q)return V;let t=1;if(a[2]){t=whole(ev(a[2]));if(isE(t))return t;t=Math.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return NA;const k=look(v,all(q),t);return k<0?NA:k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=txt(v);if(isE(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(a.length-1)return V;const t=txt(ev(a[0]));return isE(t)?t:t.length},
  DATE:a=>{if(a.length-3)return V;const p=a.map(x=>whole(ev(x)));const e=p.find(isE);if(e)return e;if(p[0]<1900||p[0]>9999)return U;const mo=p[0]*12+p[1]-1,yy=Math.floor(mo/12),g=new Date(0);g.setUTCFullYear(yy,mo-yy*12,p[2]);const s=(g-E0)/864e5;return s<61||s>2958465?U:s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
 const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v);
 return Fs.map(x=>x.ref+'\t'+fmt(val(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
 const d=O+'/'+id;fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(d+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
