/* one set of jobs for the website's order status and the staff job board. Kept in this browser only. */
(()=>{const H=8,EP=Date.UTC(2024,0,1),DAY=864e5,OPEN=7;
const M=[{id:'m1',n:'Mill 1',d:'3-axis, 40 x 20 x 20 in',k:'mill',e:[40,20,20]},{id:'m2',n:'Mill 2',d:'3-axis, 30 x 16 x 18 in',k:'mill',e:[30,16,18]},{id:'m5',n:'5-axis',d:'12 in table, 9 in tall',k:'mill',e:[12,12,9]},{id:'l1',n:'Lathe 1',d:'10 in chuck, 24 in long',k:'turn',r:[10,24]},{id:'l2',n:'Lathe 2',d:'Bar work to 2 in, 12 in long',k:'turn',r:[2,12]},{id:'g1',n:'Grinder',d:'Surface, 18 x 6 x 10 in',k:'grind',e:[18,6,10]}];
const KIND={mill:'Milling',turn:'Turning',grind:'Grinding'},STEP=['Material in','Saw','Machine','Deburr','Inspect','Ship'];
/* working days since Monday 1 Jan 2024. Weekends roll to Monday (up) or back to Friday (down) */
const utc=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
const wd=(d,down)=>{const n=Math.round((utc(d)-EP)/DAY),w=Math.floor(n/7),r=n-w*7;return w*5+(r>4?(down?4:5):r)};
const date=i=>{const w=Math.floor(i/5),t=new Date(EP+(w*7+i-w*5)*DAY);return new Date(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate())};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const today=()=>wd(new Date()),now=()=>{const d=new Date(),i=wd(d),wk=d.getDay()%6===0;return i*H+(wk?0:Math.max(0,Math.min(H,d.getHours()+d.getMinutes()/60-OPEN)))};
const dn=(i,o)=>date(i).toLocaleDateString('en-US',o||{weekday:'short',month:'short',day:'numeric'});
const hr=h=>{const t=OPEN+h,a=Math.floor(t),m=Math.round((t-a)*60);return(a%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(a<12?' AM':' PM')};
const S=window.SHOP={H,M,KIND,STEP,wd,date,iso,pd,today,now,dn,hr,
 end:j=>j.s+j.hrs,endDay:j=>Math.floor((j.s+j.hrs-.01)/H),dueDay:j=>wd(pd(j.due),1),
 late:j=>j.m==null?0:Math.max(0,S.endDay(j)-S.dueDay(j)),
 when:t=>{const i=Math.floor(t/H);return dn(i,{weekday:'short'})+' '+hr(t-i*H)},endTxt:j=>{const t=S.end(j),i=S.endDay(j);return dn(i,{weekday:'short',month:'short',day:'numeric'})+', '+hr(t-i*H)},
 /* put a job on a machine at hour s. Jobs already there make room, later ones slide right */
 place(L,j,m,s){j.m=m;j.s=Math.max(0,s);const q=L.filter(x=>x.m===m&&x!==j&&x.st!=='done').sort((a,b)=>a.s-b.s);let i=q.findIndex(x=>j.s<x.s+x.hrs/2);if(i<0)i=q.length;const p=q[i-1];if(p&&j.s<p.s+p.hrs)j.s=p.s+p.hrs;q.splice(i,0,j);for(let k=i+1;k<q.length;k++){const e=q[k-1].s+q[k-1].hrs;if(q[k].s<e)q[k].s=e}return j},
 /* earliest open gap on a machine */
 gap(L,m,hrs,from,skip){let t=from;for(const x of L.filter(x=>x.m===m&&x!==skip&&x.st!=='done').sort((a,b)=>a.s-b.s)){if(x.s+x.hrs<=t)continue;if(x.s-t>=hrs)break;t=x.s+x.hrs}return t},
 load:()=>{let L=K.get('jobs',null);if(!L||!L.length||L[0].v!==3){L=seed();S.save(L)}return L},save:L=>K.put('jobs',L),reset:()=>{const L=seed();S.save(L);return L},
 next:L=>String(Math.max(2600,...L.map(j=>+j.no||0))+1)};
function seed(){const b=Math.floor(today()/5)*5,due=(i)=>iso(date(b+i));let n=2609;
 const J=(cust,part,mat,qty,kind,m,s,hrs,d,st,done,note='')=>({v:3,no:String(++n),cust,part,mat,qty,kind,m,s:m?b*H+s:null,hrs,due:due(d),st,done,note});
 return[
 J('Farm equipment maker','Hitch pin bracket','1018 steel',40,'mill','m1',0,11,2,'run',2,'Customer sends his own pins to check fit.'),
 J('Bike frame builder','Dropout, left and right','6061 aluminum',60,'mill','m1',11,9,4,'set',1),
 J('Food packaging line','Guide rail block','304 stainless',12,'mill','m1',20,14,3,'set',1,'Passivate after machining.'),
 J('Pump repair shop','Bearing housing','6061 aluminum',8,'mill','m2',0,7,1,'run',2,'Bore is the critical size. Check every part.'),
 J('Robotics team','Gearbox side plate','7075 aluminum',6,'mill','m2',8,6,3,'set',2),
 J('Sign maker','Mounting plate','6061 aluminum',150,'mill','m2',24,12,9,'set',0),
 J('Drone startup','Motor mount, 5 sides','7075 aluminum',24,'mill','m5',2,16,4,'run',2),
 J('Dental lab supplier','Fixture body','17-4 stainless',4,'mill','m5',19,13,6,'set',1),
 J('Marina service yard','Prop shaft sleeve','660 bronze',10,'turn','l1',0,8,1,'run',2),
 J('Printing plant','Roller journal repair','4140 steel',2,'turn','l1',9,12,1,'set',1,'Old roller is on the rack by the lathe.'),
 J('Elevator service company','Bushing, flanged','660 bronze',30,'turn','l1',25,7,7,'set',0),
 J('Bike frame builder','Headset spacer','6061 aluminum',200,'turn','l2',0,13,3,'run',2),
 J('Brewery','Valve stem','316 stainless',50,'turn','l2',14,15,5,'set',1),
 J('Pump repair shop','Wear ring, grind both faces','4140 steel',8,'grind','g1',5,6,2,'set',2),
 J('Tool and die shop','Parallel set','A2 tool steel',2,'grind','g1',16,5,8,'set',1),
 J('School science lab','Optics post','6061 aluminum',20,'turn',null,0,5,8,'new',0),
 J('Trailer repair shop','Spring hanger','1018 steel',16,'mill',null,0,9,6,'new',0,'Needs two. The other 14 are for the shelf.'),
 J('Furniture maker','Leg bracket','A36 steel',80,'mill',null,0,18,12,'new',0)]}
})();
