/* One small pumping company, shared by the website and the office screen. Sample people, kept in this browser only. */
window.SD=(()=>{
/* years between pump-outs by tank size and people, the usual rule-of-thumb table. We never tell anyone to wait past five. */
const TB={750:[9.1,4.2,2.6,1.8,1.3,1,.7,.4],1000:[12.4,5.9,3.7,2.6,2,1.5,1.2,1],1250:[15.6,7.5,4.8,3.4,2.6,2,1.7,1.4],1500:[18.9,9.1,5.9,4.2,3.3,2.6,2.1,1.8]},SIZES=[750,1000,1250,1500];
const every=(size,people,disp)=>Math.max(6,Math.round(Math.min(5,(TB[size]||TB[1000])[Math.min(8,Math.max(1,people))-1]*(disp?.75:1))*12));/* months */
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)},day=(o=0,b)=>{const d=b?parse(b):new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+o);return iso(d)},addM=(s,n)=>{const d=parse(s),k=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(k,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const work=o=>{let d=day();while(o>0){d=day(1,d);if(parse(d).getDay())o--}return d};/* the nth working day from today */
const label=(s,o={weekday:'short',month:'short',day:'numeric'})=>parse(s).toLocaleDateString('en-US',o),my=s=>label(s,{month:'short',year:'numeric'}),clock=m=>{m=Math.round(m/5)*5;const h=Math.floor(m/60),k=m%60;return((h+11)%12+1)+(k?':'+pad(k):'')+(h%24<12?' AM':' PM')};
const months=(a,b)=>(parse(b)-parse(a))/864e5/30.44,due=c=>addM(c.last,c.every),left=c=>Math.round((parse(due(c))-parse(day()))/864e5),state=c=>{const n=left(c);return n<0?'over':n<=60?'soon':'ok'};
const fill=c=>Math.max(.02,months(c.last,day())/c.every);

/* ---- the map: straight roads bent a little so they look like a county, not a chessboard ---- */
const RX=[70,215,365,520,665],RY=[62,172,292,402],W=730,H=462,bend=([x,y])=>[x+13*Math.sin(y/72+x/210),y+12*Math.sin(x/105)];
const SHOP=[290,292],PLANT=[592,402],AT=[[70,110],[150,62],[215,120],[300,62],[365,110],[450,62],[520,100],[600,62],[665,130],[600,172],[665,230],[450,172],[365,235],[290,172],[215,230],[130,172],[70,240],[120,292],[70,350],[215,345],[150,402],[290,402],[365,350],[440,402],[520,235],[450,292],[600,292],[665,340],[520,345],[665,300],[400,172],[180,292],[480,402],[70,300],[560,172],[330,62]];
const nodes=[];RX.forEach(x=>RY.forEach(y=>nodes.push([x,y])));const nA=nodes.length;[SHOP,PLANT,...AT].forEach(p=>nodes.push(p));const N=nodes.length,D=[],X=[];for(let i=0;i<N;i++){D[i]=Array(N).fill(1e9);X[i]=Array(N).fill(-1);D[i][i]=0;X[i][i]=i}
const link=(L,k)=>{L.sort((a,b)=>nodes[a][k]-nodes[b][k]);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],d=Math.abs(nodes[a][k]-nodes[b][k]);D[a][b]=D[b][a]=d;X[a][b]=b;X[b][a]=a}};
RY.forEach(y=>link(nodes.map((_,i)=>i).filter(i=>nodes[i][1]===y),0));RX.forEach(x=>link(nodes.map((_,i)=>i).filter(i=>nodes[i][0]===x),1));for(let k=0;k<N;k++)for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(D[i][k]+D[k][j]<D[i][j]){D[i][j]=D[i][k]+D[k][j];X[i][j]=X[i][k]}
const S=nA,P=nA+1,node=c=>nA+2+c.at,MI=.021,miles=(a,b)=>D[a][b]*MI,road=(a,b)=>{const o=[nodes[a]];while(a!==b){const n=X[a][b],p=nodes[a],q=nodes[n],k=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/14));for(let i=1;i<=k;i++)o.push([p[0]+(q[0]-p[0])*i/k,p[1]+(q[1]-p[1])*i/k]);a=n}return o.map(bend)};
const line=pts=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),roads=()=>[...RY.map(y=>line([...Array(56)].map((_,i)=>bend([-20+i*14,y])))),...RX.map(x=>line([...Array(38)].map((_,i)=>bend([x,-20+i*14]))))].join(''),spot=n=>bend(nodes[n]);

/* ---- the day, worked out stop by stop. When the tank would overflow we slip in a run to the plant. ---- */
const plan=(DB,date)=>{const L=DB.stops.filter(s=>s.date===date).sort((a,b)=>a.ord-b.ord),out=[];let at=S,t=480,load=0,mi=0,seg=[];const go=n=>{const m=miles(at,n);mi+=m;t+=m*2.1+3;seg.push([at,n]);at=n};
 const dump=()=>{go(P);out.push({dump:1,t,load,seg});seg=[];t+=25;load=0};
 L.forEach(s=>{const c=who(DB,s.cid),g=s.gal||c.size;if(s.status!=='done'&&load+g>DB.cap)dump();go(node(c));out.push({s,c,t,seg,before:load});seg=[];load+=g;t+=25+g/50;out[out.length-1].after=load});
 if(load)dump();if(L.length)go(S);return{rows:out,home:seg,miles:mi,end:t,load,n:L.length,gal:L.reduce((n,s)=>n+(s.gal||who(DB,s.cid).size),0)}};
/* shortest order for what is still to do: try every order when there are few, swap neighbours when there are many */
const best=(DB,date)=>{const L=DB.stops.filter(s=>s.date===date).sort((a,b)=>a.ord-b.ord),done=L.filter(s=>s.status!=='todo'),todo=L.filter(s=>s.status==='todo'),was=plan(DB,date).miles,put=o=>[...done,...o].forEach((s,i)=>s.ord=i),cost=o=>{put(o);return plan(DB,date).miles};let win=todo,w=cost(todo);
 if(todo.length<=7){const rec=(a,r)=>{if(!r.length){const c=cost(a);if(c<w-.01){w=c;win=a}return}r.forEach((x,i)=>rec([...a,x],[...r.slice(0,i),...r.slice(i+1)]))};rec([],todo)}else for(let g=0;g<6;g++)for(let i=0;i<todo.length;i++)for(let j=i+1;j<todo.length;j++){const a=[...win.slice(0,i),...win.slice(i,j+1).reverse(),...win.slice(j+1)],c=cost(a);if(c<w-.01){w=c;win=a}}
 put(win);return Math.max(0,was-w)};
const who=(DB,id)=>DB.people.find(c=>c.id===id)||{name:'Customer',addr:'',size:1000,at:0,hist:[],last:day(),every:36};

const seed=()=>{let k=41;const r=()=>(k=(k*16807)%2147483647)/2147483647;
 const nm=['Dale H.','Marisol V.','The Petersons','June A.','Curtis W.','Beth & Tom R.','Hollis Farm','Ana P.','Greg S.','Wanda K.','Luis O.','The Brandts','Carol M.','Pine Lodge','Ed T.','Shauna B.','Mike D.','Rosa E.','Little Creek Church','Kim N.','Walt J.','Tess G.','Arjun S.','Pat C.','The Lowells','Nora F.','Vince L.','Ida Q.'],
 st=['Mill Rd','Old Post Rd','Quarry Ln','Barn Hill Rd','County Rd 9','Creek Bend','Orchard Rd','Fox Run'],lid=['Riser, you can see it','Under the birdbath','Buried, 4 ft off the back steps','Left of the deck, 1 ft down','Riser by the fence','Under the flower bed, ask first','Behind the propane tank'],nt=['Dog in the yard, call first.','Gate code is on the paper sheet.','Soft ground after rain. Stay on the gravel.','Filter was clogged last time.','','','Pays by check.','','Wants photos of the baffles.',''];
 const people=nm.map((name,i)=>{const size=SIZES[[1,1,2,0,1,3,3,1,2,1,0,1,2,3,1,1,0,2,3,1,1,2,1,1,3,0,1,2][i]],ppl=[4,3,5,2,2,6,5,4,3,1,2,4,5,8,2,3,2,4,4,5,2,3,4,1,6,2,3,4][i],ev=every(size,ppl,i%7===3),off=[-4,1,-1,-2,-2,1,-3,14,0,0,2,-7,-4,-1,1,1,16,-2,1,9,-5,24,2,1,-1,6,-1,1][i],last=addM(day((i*5)%23-11),off-ev),hist=[];let d=last;const n=1+i%4;for(let j=0;j<n;j++){const sl=Math.round(8+r()*8),sc=Math.round(3+r()*4);hist.push({date:d,gal:size,sl,sc,note:['Clean','Clean','Outlet filter rinsed','Inlet baffle cracked, told owner','Roots at the lid, cut back'][Math.floor(r()*5)]});d=addM(d,-(ev+Math.round(r()*8-3)))}
  return{id:'c'+i,name,addr:(110+i*37)+' '+st[i%8],phone:'(555) 013-'+pad(10+i)+pad((i*29)%100),size,people:ppl,every:ev,last,lid:lid[i%7],note:nt[i%10],at:i,hist,told:''}});
 const stops=[],put=(o,L)=>L.forEach(([c,status,type],i)=>stops.push({id:'s'+stops.length,cid:'c'+c,date:work(o),ord:i,status:status||'todo',type:type||'Pump-out'}));
 put(0,[[15,'done'],[2,'here'],[11],[24],[0,0,'Pump-out, slow drains'],[4],[20]]);put(1,[[8],[13],[17],[6]]);put(2,[[5],[18],[27]]);put(4,[[10],[22]]);
 const a=people[15];a.hist.unshift({date:day(),gal:a.size,sl:12,sc:4,note:'Clean'});a.last=day();
 return{v:5,day:day(),cap:3000,people,stops,asks:[{id:'q1',name:'Denise K.',addr:'12 Orchard Rd',phone:'(555) 013-4471',size:1000,lid:'No idea',time:'Morning, 8 to 12',date:work(1),note:'We just bought the house',at:29},{id:'q2',name:'R. Whitcomb',addr:'880 County Rd 9',phone:'(555) 013-9026',size:1500,lid:'Buried, I know where',time:'Any time',date:work(2),note:'Would like a riser fitted',at:32}]}};
const load=()=>{let d=K.get('office',null);if(d&&d.v===5&&d.day===day())return d;const mine=d&&d.v===5?d:null;d=seed();if(mine){d.people.push(...mine.people.filter(c=>c.mine));d.asks.unshift(...mine.asks.filter(a=>a.mine));d.stops.push(...mine.stops.filter(s=>s.mine&&s.date>=day()))}save(d);return d};
const save=d=>K.put('office',d),uid=p=>p+Date.now().toString(36)+Math.floor(Math.random()*999),free=d=>{const used=new Set([...d.people,...d.asks].map(c=>c.at));const f=AT.map((_,i)=>i).filter(i=>!used.has(i));return f.length?f[Math.floor(Math.random()*f.length)]:Math.floor(Math.random()*AT.length)};
const ask=o=>{const d=load();d.asks.unshift({id:uid('q'),mine:1,at:free(d),...o});d.asks=d.asks.slice(0,20);save(d)};
return{SIZES,every,day,work,addM,parse,iso,label,my,clock,months,due,left,state,fill,W,H,S,P,node,miles,road,line,roads,spot,plan,best,who,load,save,uid,free,ask,reset:()=>{const d=seed();save(d);return d}}})();
