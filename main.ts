import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(e=>({e}));
const[DV,VL,RF,NM,NA,NU,CI]=E,fl=Math.floor,mn=Math.min,mx=Math.max;
const e=v=>v?.e;
const fin=x=>isFinite(x)?x:NU;
const NT=/^\s*([+-]?(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>typeof v=='number'?v:v==null?0:e(v)?v:typeof v=='boolean'?+v:(m=>m?+m[1]/(m[3]?100:1):VL)(NT.exec(v));
const ts=v=>typeof v=='string'?v:v==null?'':e(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const tb=v=>typeof v=='boolean'?v:e(v)?v:v==null?false:typeof v=='number'?v!==0:{'TRUE':true,'FALSE':false}[v.toUpperCase()]??VL;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const cp=(a,b)=>{a=a??[0,'',false][rk(b)];b=b??[0,'',false][rk(a)];const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const dc=(y,m,d)=>{y-=m<=2;const e=fl(y/400),o=y-e*400;return e*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(m>2?m-3:m+9)+2)/5)+d-1-719468};
const RX=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z]+)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const ps=(src,rf)=>{
 const t=[];let m;RX.lastIndex=0;
 while(m=RX.exec(src))t.push(m);
 let i=0;
 const io=v=>t[i]&&t[i][5]==v;
 const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
 const ex=n=>{
  let l=un();
  for(;;){
   const k=t[i],q=k&&P[k[5]];
   if(!q||q<n)break;
   i++;
   l=[k[5],l,ex(q+1)];
  }
  return l;
 };
 const un=()=>{
  if(io('-')||io('+'))return['n',t[i++][5],un()];
  let a=pr();
  while(io('%')){i++;a=['p',a]}
  return a;
 };
 const pr=()=>{
  const k=t[i++];
  if(k[1])return['l',+k[1]];
  if(k[2])return['l',k[2].slice(1,-1).replaceAll('""','"')];
  if(k[3]){const z=k[3].replaceAll('$',''),[a,b]=z.split(':').map(at),n=b?['R',mn(a[0],b[0]),mn(a[1],b[1]),mx(a[0],b[0]),mx(a[1],b[1])]:['r',a[0],a[1]];rf.push(n);return n}
  if(k[4]){
   const w=k[4].toUpperCase();
   if(!io('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['w',w];
   i++;
   const a=[];
   if(!io(')')){for(;;){a.push(ex(1));if(!io(','))break;i++}}
   i++;
   return['f',w,a];
  }
  const y=ex(1);i++;return y;
 };
 return ex(1);
};
const run=tx=>{
 const cs=new Map();
 for(const ln of tx.split('\n')){
  if(!ln)continue;
  const[ref,s]=ln.split('\t'),[c,r]=at(ref),x={c,r,ref};
  if(s[0]=='='){const rf=[];x.a=ps(s.slice(1),rf);x.rf=rf}
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cs.set(r*32+c,x);
 }
 const Fs=[...cs.values()].filter(x=>x.a);
 const cc=new Set();
 for(const f of Fs){
  const sn=new Set([f]),st=[f];
  while(st.length&&!cc.has(f)){
   const x=st.pop();
   for(const n of x.rf){
    const gs=n[0]=='r'?[cs.get(32*n[2]+n[1])]:Fs.filter(g=>g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4]);
    for(const g of gs){
     if(g===f){cc.add(f);break}
     if(g&&g.a&&!sn.has(g)){sn.add(g);st.push(g)}
    }
   }
  }
 }
 const ce=(c,r)=>{
  const x=cs.get(r*32+c);
  if(!x)return null;
  if(!x.a)return x.v;
  if(cc.has(x))return CI;
  return x.v??(x.v=ev(x.a)??0);
 };
 const rc=n=>n[0]=='r'?['R',n[1],n[2],n[1],n[2]]:n[0]=='R'?n:null;
 const al=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(ce(c,r));return o};
 const ns=a=>{
  const o=[];
  for(const n of a){
   const q=rc(n);
   const vs=q?al(q):[ev(n)];
   for(const v of vs){const x=q?v:tn(v);if(e(x))return x;if(typeof x=='number')o.push(x)}
  }
  return o;
 };
 const lk=(v,l,t)=>{
  let f=-1;
  for(let k=0;k<l.length;k++){
   const x=l[k];
   if(x==null||e(x)||rk(x)!=rk(v))continue;
   const o=cp(x,v);
   if(!t){if(!o)return k}
   else if(o*t<=0)f=k;
   else break;
  }
  return f;
 };
 const wh=v=>(v=tn(v),e(v)?v:Math.trunc(v));
 const bn=(op,a,b)=>{
  if(op=='&'){const s=ts(a);if(e(s))return s;const t=ts(b);return e(t)?t:s+t}
  if(op[0]>='<'&&op[0]<='>'){if(e(a))return a;if(e(b))return b;const o=cp(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
  const x=tn(a);if(e(x))return x;const y=tn(b);if(e(y))return y;
  if(op=='/')return y==0?DV:fin(x/y);
  if(op=='^'){if(x==0)return y==0?NU:y<0?DV:0;const p=x**y;return p!=p?NU:fin(p)}
  return fin(op=='+'?x+y:op=='-'?x-y:x*y);
 };
 const EV={l:n=>n[1],r:n=>ce(n[1],n[2]),R:()=>VL,w:()=>NM,n:n=>{const v=ev(n[2]);if(n[1]=='+')return v;const x=tn(v);return e(x)?x:-x},p:n=>{const x=tn(ev(n[1]));return e(x)?x:x/100},f:n=>{const f=F[n[1]];return f?f(n[2]):NM}};
 const ev=n=>{const h=EV[n[0]];return h?h(n):bn(n[0],ev(n[1]),ev(n[2]))};
 const sd=(a,left)=>{
  if(!a[0]||a[2])return VL;
  const t=ts(ev(a[0]));if(e(t))return t;
  const n=a[1]?wh(ev(a[1])):1;if(e(n))return n;
  if(n<0)return VL;
  return left?t.slice(0,n):n==0?'':t.slice(-n);
 };
 const pt=(a,k)=>{
  if(a.length-1)return VL;
  let n=tn(ev(a[0]));if(e(n))return n;
  n=fl(n);
  if(n<61||n>2958465)return NU;
  const g=new Date(-22091616e5+n*864e5);
  return[g.getUTCFullYear(),g.getUTCMonth()+1,g.getUTCDate()][k];
 };
 const ag=(a,g)=>{const x=ns(a);return e(x)?x:g(x)};
 const sm=x=>x.reduce((s,y)=>s+y,0);
 const F={
  SUM:a=>ag(a,x=>fin(sm(x))),
  AVERAGE:a=>ag(a,x=>x.length?fin(sm(x)/x.length):DV),
  MIN:a=>ag(a,x=>x.length?mn(...x):0),
  MAX:a=>ag(a,x=>x.length?mx(...x):0),
  COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of al(q))if(typeof v=='number')n++}else{const v=ev(x);n+=v==null||e(v)?0:rk(v)!=1||NT.test(v)?1:0}}return n},
  IF:a=>{if(!a[1]||a[3])return VL;const c=tb(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
  VLOOKUP:a=>{if(!a[2]||a[4])return VL;const v=ev(a[0]);if(e(v))return v;if(v==null)return NA;const q=rc(a[1]);if(!q)return VL;const c=wh(ev(a[2]));if(e(c))return c;const ap=a[3]?tb(ev(a[3])):true;if(e(ap))return ap;if(c<1)return VL;if(c>q[3]-q[1]+1)return RF;const k=lk(v,al(['R',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:ce(q[1]+c-1,q[2]+k)},
  INDEX:a=>{if(!a[1]||a[3])return VL;const q=rc(a[0]);if(!q)return VL;let r=wh(ev(a[1]));if(e(r))return r;let c=1;if(a[2]){c=wh(ev(a[2]));if(e(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return VL;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return RF;return ce(q[1]+c-1,q[2]+r-1)},
  MATCH:a=>{if(!a[1]||a[3])return VL;const v=ev(a[0]);if(e(v))return v;if(v==null)return NA;const q=rc(a[1]);if(!q)return VL;let t=1;if(a[2]){t=wh(ev(a[2]));if(e(t))return t;t=Math.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return NA;const k=lk(v,al(q),t);return k<0?NA:k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?al(q):[ev(x)]){const t=ts(v);if(e(t))return t;s+=t}}return s},
  LEFT:a=>sd(a,true),RIGHT:a=>sd(a,false),
  LEN:a=>{if(a.length-1)return VL;const t=ts(ev(a[0]));return e(t)?t:t.length},
  DATE:a=>{if(a.length-3)return VL;const p=a.map(x=>wh(ev(x)));const w=p.find(e);if(w)return w;if(p[0]<1900||p[0]>9999)return NU;const mo=p[0]*12+p[1]-1,yy=fl(mo/12),s=dc(yy,mo-yy*12+1,1)+p[2]-1+25569;return s<61||s>2958465?NU:s},
  YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
 const fm=v=>e(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v);
 return Fs.map(x=>x.ref+'\t'+fm(ce(x.c,x.r))+'\n').join('');
};
for(const id of fs.readdirSync(I)){
 const d=O+'/'+id;fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(d+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
