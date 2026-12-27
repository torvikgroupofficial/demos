/* The yard: one list of boats, read by the website and by the yard board. Lives in this browser only. */
(function(){const DAY=864e5,mid=(n=0)=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()+n*DAY};
const COLS=[['due','Due in'],['arrived','Arrived'],['parts','Waiting for parts'],['work','In work'],['ready','Ready']];
const SPOTS=['Slip','Stand 1','Stand 2','Stand 3','Stand 4','Stand 5','Stand 6','Shed A','Shed B','Dock 1','Dock 2','Dock 3'];
const TECH=['Ana','Marcus','Joe'];
/* t = days from today */
const B=(id,name,type,len,engine,hours,owner,col,spot,tech,promise,jobs,parts,hist,log)=>({id,name,type,len,engine,hours,owner:'Sample: '+owner,phone:'(000) 000-0000',col,spot,tech,promise:mid(promise),jobs:jobs.map(j=>({t:j[0],h:j[1],p:j[2],done:!!j[3]})),parts:parts.map(p=>({t:p[0],s:p[1],eta:p[2]==null?null:mid(p[2])})),hist:Object.fromEntries(Object.entries(hist).map(([k,v])=>[k,mid(v[0])+v[1]*36e5])),log:log.map(l=>({at:mid(l[0])+l[1]*36e5,t:l[2]})),sample:1});
const seed=()=>[
B('B-104','Patience','Center console',25,'200 hp outboard',612,'R. Hale','work','Slip','Ana',1,[['Yearly service',3,420,1],['Water pump and impeller',2,310,0],['Bottom paint',8,950,0]],[['Impeller kit','here',null],['Bottom paint, 2 gal','here',null]],{due:[-6,10],arrived:[-3,8.5],work:[-1,9]},[[-3,8.7,'Out of the water. Heavy growth, no damage.'],[-1,9.2,'Plugs were tired. New ones in, runs clean.']]),
B('B-101','Low Tide','Bowrider',19,'150 hp outboard',340,'the Ortiz family','parts','Stand 2','Marcus',4,[['New prop, fitted',1,540,0],['Gear oil and prop seal',2,260,0]],[['Prop, 14 x 19','ordered',2],['Prop shaft seal','here',null]],{due:[-9,9],arrived:[-5,9.5],parts:[-4,11]},[[-5,9.8,'Prop is bent, seal is leaking. Fishing line behind it.'],[-4,11.1,'Owner said yes to the new prop. Ordered.']]),
B('B-106','Second Shift','Express cruiser',31,'Twin 300 hp',890,'Dana W.','arrived','Stand 5','Joe',6,[['Buff and wax',7,680,0],['Bottom paint',10,1180,0]],[],{due:[-8,12],arrived:[0,8]},[[0,8.1,'On stands. Port side has two chips, sent photos.']]),
B('B-107','Skip Class','Skiff',17,'60 hp outboard',205,'T. Nguyen','arrived','Dock 2','Ana',2,[['Won’t start, look-over',1.5,160,0]],[],{due:[-2,15],arrived:[0,9.5]},[[0,9.6,'Starts, dies after five minutes. Fuel smells old.']]),
B('B-098','Marlene','Trawler',36,'Diesel inboard',2410,'G. Falk','parts','Shed A','Joe',9,[['Steering bled and fixed',4,340,0],['Bilge pump and float switch',1.5,190,1]],[['Steering ram','ordered',5],['Hydraulic fluid','here',null]],{due:[-14,9],arrived:[-11,8],work:[-9,10],parts:[-7,14]},[[-9,10.5,'Ram is pitted. Not worth resealing.'],[-7,14,'New ram on order, five to seven days.']]),
B('B-103','Good Enough','Center console',22,'150 hp outboard',478,'P. Lindqvist','ready','Dock 1','Marcus',0,[['Batteries and charging',2,220,1],['Plotter fitted',2.5,380,1]],[],{due:[-7,10],arrived:[-4,9],work:[-3,9],ready:[-1,16]},[[-3,9.4,'One dead cell. Both batteries replaced.'],[-1,16.1,'Ran it an hour at the dock. All good.']]),
B('B-109','Aunt Bea','Pontoon',24,'90 hp outboard',156,'the Barnes family','due','','Ana',7,[['Yearly service',3,420,0]],[],{due:[-1,11]},[]),
B('B-110','No Wake','Bay boat',21,'175 hp outboard',300,'L. Okafor','due','','Marcus',8,[['Crack repair',6,650,0]],[],{due:[0,7.5]},[])];
const Y=window.YARD={COLS,SPOTS,TECH,DAY,mid,
load(){let d=K.get('yard',null);const t=mid();if(!d||!d.b||(!d.touched&&d.day!==t)){d={day:t,touched:0,b:seed()};d.b.find(b=>b.id==='B-109').in={day:mid(1),slot:'9:00'};d.b.find(b=>b.id==='B-110').in={day:mid(2),slot:'10:30'};K.put('yard',d)}return d.b},
save(b){K.put('yard',{day:mid(),touched:1,b})},reset(){K.put('yard',null);return Y.load()},
next(b){return'B-'+(Math.max(110,...b.map(x=>+x.id.slice(2)||0))+1)},
label:k=>(COLS.find(c=>c[0]===k)||[,k])[1],
day:t=>new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}),
time:t=>new Date(t).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'}),
esc:s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}})();
