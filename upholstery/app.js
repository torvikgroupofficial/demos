(()=>{const {$,$$,seg,ease,out,back,lerp,clamp,calm}=K,T=window.THREE,small=innerWidth<760,PI=Math.PI;
let sd=91;const R=(a=0,b=1)=>{sd=sd*16807%2147483647;return a+(b-a)*sd/2147483647};
/* ================= the fabric book: every fabric is drawn thread by thread, once as color, once as relief ================= */
const FAB=[
{n:'Deep teal velvet',k:'velvet',c:'#0f5450',s:'#6fc9bd',z:1.1,cats:'Good. Claws slide off the pile.',spill:'Blot it, never rub it.',sun:'Fades next to a bright window.'},
{n:'Oxblood leather',k:'leather',c:'#742130',z:.95,cats:'Risky. Scratches stay.',spill:'Wipes clean.',sun:'Dries out. Condition it twice a year.'},
{n:'Blush linen',k:'linen',c:'#dcb0a2',z:.62,cats:'Fair. It can snag.',spill:'Stains easily. That is the honest answer.',sun:'Fine. It softens with age.'},
{n:'Moss corduroy',k:'cord',c:'#5d6a35',s:'#a9b36c',z:.62,cats:'Fair. The ridges get pulled.',spill:'Blot fast, brush when dry.',sun:'Holds up well.'},
{n:'Oat bouclé',k:'boucle',c:'#e2d5bd',z:.8,cats:'No. They will unpick it, loop by loop.',spill:'Ask us about stain guard.',sun:'Fine.'},
{n:'Garden print',k:'floral',c:'#f1e6cf',z:1.35,cats:'Fair. It is a sturdy cotton.',spill:'The pattern hides small ones.',sun:'Fades. Turn the cushions.'},
{n:'Blue ticking',k:'tick',c:'#efe7d6',z:.7,cats:'Fair. It is a tight weave.',spill:'With zip covers you can wash it cold.',sun:'The stripes soften over the years.'},
{n:'Grey herringbone',k:'herring',c:'#8d8c87',z:.62,cats:'Good. Wool hides the odd pull.',spill:'Beads up at first, so be quick.',sun:'Keep it out of strong sun.'},
{n:'Mustard velvet',k:'velvet',c:'#b57a14',s:'#ffd98a',z:1.1,cats:'Good. Claws slide off the pile.',spill:'Blot it, never rub it.',sun:'Fades next to a bright window.'},
{n:'Red plaid wool',k:'plaid',c:'#8c2a2a',z:1.15,cats:'Good. Wool hides the odd pull.',spill:'Beads up at first, so be quick.',sun:'Keep it out of strong sun.'},
{n:'Slate basketweave',k:'basket',c:'#50687c',z:.6,cats:'Fair. Tight, but not claw proof.',spill:'Made for it. Water and a cloth.',sun:'Very good.'},
{n:'Saddle vinyl',k:'vinyl',c:'#a9683a',z:.7,cats:'Risky. A claw leaves a hole.',spill:'Wipes clean.',sun:'Good. Made for cars and boats.'}];
const OLD={n:'Old cover',k:'floral',old:1,c:'#b7a277',z:1.35};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const vn=(n,s)=>{const g=new Float32Array(n*n);let a=s*7919+13;for(let i=0;i<n*n;i++){a=a*16807%2147483647;g[i]=a/2147483647}
 return(u,v)=>{const x=u*n,y=v*n;let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);i=(i%n+n)%n;j=(j%n+n)%n;const k=(i+1)%n,l=(j+1)%n;return(g[j*n+i]*(1-a)+g[j*n+k]*a)*(1-b)+(g[l*n+i]*(1-a)+g[l*n+k]*a)*b}};
const cells=(n,s)=>{const g=new Float32Array(n*n*2);let a=s*7919+77;for(let i=0;i<g.length;i++){a=a*16807%2147483647;g[i]=a/2147483647}
 return(u,v)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);let f=9,h=9;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const a=((i+p)%n+n)%n,b=((j+q)%n+n)%n,dx=i+p+g[(b*n+a)*2]-x,dy=j+q+g[(b*n+a)*2+1]-y,d=dx*dx+dy*dy;if(d<f){h=f;f=d}else if(d<h)h=d}return Math.sqrt(h)-Math.sqrt(f)}};
const W={},wv=(u,v,n,over)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),t=over(i,j),a=Math.sin(PI*(x-i)),b=Math.sin(PI*(y-j));W.t=t;W.i=i;W.j=j;W.h=t?a*(.5+.5*b):b*(.5+.5*a);return W},plain=(i,j)=>(i+j)&1;
/* a drawing that repeats: f(ctx,S) is drawn 9 times so edges meet */
const rep=(S,bg,f)=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=bg;g.fillRect(0,0,S,S);const keep=sd;for(const x of[-S,0,S])for(const y of[-S,0,S]){sd=4711;g.save();g.translate(x,y);f(g,S);g.restore()}sd=keep;return g.getImageData(0,0,S,S).data};
const flowers=(old)=>(g,S)=>{const k=S/512,p=old?['#a5795f','#8d7f56','#97946b','#7d6a48','#c4b48c']:['#a8323f','#d98a86','#2f6d62','#7d9a5c','#e0ab45'];g.lineCap='round';
 const leaf=(x,y,a,l,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.32,l,0);g.quadraticCurveTo(l*.5,l*.32,0,0);g.fill();g.strokeStyle='rgba(255,250,235,.35)';g.lineWidth=1.2*k;g.beginPath();g.moveTo(l*.08,0);g.lineTo(l*.85,0);g.stroke();g.restore()};
 const stem=(P,c)=>{g.strokeStyle=c;g.lineWidth=3.4*k;g.beginPath();g.moveTo(P[0]*k,P[1]*k);g.bezierCurveTo(...P.slice(2).map(v=>v*k));g.stroke()};
 stem([60,500,110,380,40,300,130,190],p[2]);stem([130,190,190,120,260,110,300,40],p[2]);stem([330,470,300,380,420,330,390,230],p[2]);stem([390,230,370,160,440,120,470,60],p[2]);
 [[84,430,-.5],[70,350,-2.6],[80,290,.1],[110,235,-2.7],[180,128,.7],[232,104,-1.7],[285,70,.4],[322,420,-.2],[352,362,-2.6],[398,318,.2],[398,250,-2.5],[388,180,.1],[430,120,-2.4],[455,90,.5]].forEach((l,i)=>leaf(l[0]*k,l[1]*k,l[2],(46+i%3*10)*k,p[i%3===1?3:2]));
 const rose=(x,y,r,c,d)=>{x*=k;y*=k;r*=k;for(let ring=0;ring<4;ring++){const n=[8,7,5,3][ring],q=r*[.72,.5,.3,.12][ring],pr=r*[.42,.36,.27,.18][ring];for(let i=0;i<n;i++){const a=i/n*6.283+ring*.5;g.fillStyle=(i+ring)%2?c:d;g.beginPath();g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,pr,pr*.8,a,0,7);g.fill();g.strokeStyle='rgba(60,20,20,.22)';g.lineWidth=1.3*k;g.stroke()}}g.fillStyle=p[4];g.beginPath();g.arc(x,y,r*.09,0,7);g.fill()};
 rose(130,190,58,p[0],p[1]);rose(390,232,64,p[1],p[0]);rose(300,36,40,p[0],p[1]);rose(60,500,44,p[1],p[0]);rose(250,300,30,p[4],p[1]);
 [[210,400],[470,400],[210,210],[340,130],[30,110],[160,480],[480,290]].forEach(([x,y],i)=>{for(let j=0;j<5;j++){const a=j*1.257+i;g.fillStyle=p[i%2?4:1];g.beginPath();g.ellipse((x+Math.cos(a)*9)*k,(y+Math.sin(a)*9)*k,8*k,5.5*k,a,0,7);g.fill()}g.fillStyle=p[2];g.beginPath();g.arc(x*k,y*k,4*k,0,7);g.fill()})};
const loops=(g,S)=>{const k=S/512;for(let i=0;i<3400;i++){const x=R(0,S),y=R(0,S),r=R(5,11)*k,a=R(0,6.3),l=i/3400,v=(120+l*120+R(-18,18))|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=R(3.2,5.4)*k;g.beginPath();g.arc(x,y,r,a,a+R(2.6,5));g.stroke()}};
const SETT=(()=>{const a=[];const add=(n,c)=>{for(let i=0;i<n;i++)a.push(c)};add(14,0);add(3,1);add(4,2);add(3,1);add(10,0);add(2,3);add(10,1);add(4,2);add(10,1);add(4,3);return a})(),PL=['#8f2626','#1d2b26','#23433c','#dcb765'].map(hx);
const paint=(f,S,o)=>{const c=hx(f.c),n1=vn(5,3),n2=vn(S/2,5),n3=vn(24,9),mul=(m)=>{o[1]=c[0]*m;o[2]=c[1]*m;o[3]=c[2]*m};
 switch(f.k){
 case'velvet':return(u,v)=>{const a=n1(u,v),b=n2(u,v);o[0]=.5+b*.35+a*.8;mul(.84+a*.24+b*.12)};
 case'leather':case'vinyl':{const vi=f.k==='vinyl',C=cells(vi?70:44,4),D=cells(vi?70:19,8);return(u,v)=>{const e=clamp(C(u,v)*(vi?3.2:2.6)),d=clamp(D(u,v)*3),a=n1(u,v),b=n3(u,v);o[0]=vi?e*.6:e*.7+d*.7;mul((.8+.2*e)*(.86+a*.22+b*.08))}}
 case'cord':return(u,v)=>{const x=u*22,a=Math.abs(Math.sin(PI*x)),b=n2(u,v);o[0]=Math.pow(a,.6)*1.7+b*.25;mul(.55+.45*Math.pow(a,.5)+b*.1+n1(u,v)*.08)};
 case'boucle':{const d=rep(S,'#6e6e6e',loops);return(u,v,i)=>{const l=d[i*4]/255;o[0]=l*2.4;mul(.6+l*.48)}}
 case'linen':{const a=vn(72,21),t1=new Float32Array(72).map(()=>R(.86,1.1)),t2=new Float32Array(72).map(()=>R(.86,1.1));return(u,v)=>{wv(u,v,72,plain);const m=W.t?t1[W.i%72]:t2[W.j%72];o[0]=W.h*m*.8+a(u,v)*.2;mul(m*(.78+.24*W.h))}}
 case'tick':{const b=hx('#2f4a6b');return(u,v)=>{wv(u,v,64,(i,j)=>(i+j)%3>0);const s=u*4%1,k=(s>.1&&s<.34)||(s>.42&&s<.46)||(s>.0&&s<.04)?1:0,m=.8+.22*W.h;o[0]=W.h*.8;for(let i=0;i<3;i++)o[i+1]=(k?b[i]:c[i])*m}}
 case'herring':return(u,v)=>{wv(u,v,64,(i,j)=>((i>>3&1?i+j:i-j+128)&3)<2);const l=W.t?1.28:.62;o[0]=W.h*1.1;mul(l*(.8+.24*W.h)*(.93+n2(u,v)*.14))};
 case'plaid':return(u,v)=>{wv(u,v,64,(i,j)=>((i+j)&3)<2);const q=PL[SETT[(W.t?W.i:W.j)%64]],m=.78+.26*W.h+n2(u,v)*.06;o[0]=W.h*.9;o[1]=q[0]*m;o[2]=q[1]*m;o[3]=q[2]*m};
 case'basket':{const t=new Float32Array(1600).map(()=>R(.78,1.2));return(u,v)=>{wv(u,v,40,(i,j)=>((i>>1)+(j>>1))&1);const m=(W.t?t[W.i%40+(W.j>>1)%20*40]:t[W.j%40+(W.i>>1)%20*40])*(.74+.3*W.h);o[0]=W.h*1.5;mul(m)}}
 case'floral':{const d=rep(S,f.c,flowers(f.old));return(u,v,i)=>{wv(u,v,80,plain);const m=f.old?.9+.1*W.h:.87+.13*W.h;o[0]=W.h*.6;for(let k=0;k<3;k++)o[k+1]=d[i*4+k]*m}}}};
const cv=(S)=>{const c=document.createElement('canvas');c.width=c.height=S;return c};
const SZ=small?256:512;
const bake=f=>{if(f.map)return f;const S=SZ,o=[0,0,0,0],fn=paint(f,S,o),H=new Float32Array(S*S),A=cv(S),B=cv(S),D=cv(S),a=A.getContext('2d'),b=B.getContext('2d'),d=D.getContext('2d'),ia=a.createImageData(S,S),ib=b.createImageData(S,S),id=d.createImageData(S,S);
 for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i++){fn(x/S,y/S,i);H[i]=o[0];ia.data[i*4]=o[1];ia.data[i*4+1]=o[2];ia.data[i*4+2]=o[3];ia.data[i*4+3]=255}
 const k=S/512*1.5;for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i++){const l=H[y*S+(x+S-1)%S],r=H[y*S+(x+1)%S],t=H[(y+S-1)%S*S+x],w=H[(y+1)%S*S+x],nx=(l-r)*k,ny=(w-t)*k,q=1/Math.hypot(nx,ny,1);ib.data[i*4]=(nx*q*.5+.5)*255;ib.data[i*4+1]=(ny*q*.5+.5)*255;ib.data[i*4+2]=(q*.5+.5)*255;ib.data[i*4+3]=255;
  const L=.98+(-nx*.55+ny*.55)*q*.75;for(let c=0;c<3;c++)id.data[i*4+c]=ia.data[i*4+c]*L*1.06+3;id.data[i*4+3]=255}
 a.putImageData(ia,0,0);b.putImageData(ib,0,0);d.putImageData(id,0,0);f.col=A;f.lit=D;
 if(T){const t=(c,s)=>{const x=new T.CanvasTexture(c);if(s)x.colorSpace=T.SRGBColorSpace;x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(1/f.z,1/f.z);x.anisotropy=8;return x};f.map=t(A,1);f.nor=t(B)}else f.map=1;return f};
const url=f=>f.url||(f.url='url('+bake(f).lit.toDataURL('image/jpeg',.82)+')');
/* the back of a cloth is paler than its face */
const pale=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.54,.42),.62);')};return m};
const wear=(m,f)=>{bake(f);const v=f.k==='velvet',l=f.k==='leather',vi=f.k==='vinyl',c=f.k==='cord';m.map=f.map;m.normalMap=f.nor;m.normalScale.setScalar(v?.35:l?.55:vi?.45:c?.9:.75);m.roughness=l?.44:vi?.38:v?.82:.94;m.sheen=v?1:c?.7:l||vi?0:.25;m.sheenRoughness=v?.38:.6;m.sheenColor.set(f.s||f.c);m.clearcoat=l?.18:vi?.22:0;m.clearcoatRoughness=.45;m.envMapIntensity=l||vi?.75:.42;return m};
const cloth=f=>pale(wear(new T.MeshPhysicalMaterial({side:T.DoubleSide,sheen:.01,clearcoat:.01}),f));

/* ================= soft shapes ================= */
/* a cloth is a grid: fn(u,v) gives [x,y,z, s,t] and, when it is tufted, the smooth place too */
const panel=(nu,nv,fn,mid)=>{const n=(nu+1)*(nv+1),P=new Float32Array(n*3),Q=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];let k=0;
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++,k++){const r=fn(i/nu,j/nv);for(let c=0;c<3;c++){P[k*3+c]=r[c];Q[k*3+c]=r.length>5?r[5+c]:r[c]}uv[k*2]=r[3];uv[k*2+1]=r[4]}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(Q),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=(nu>>1)*(nv+1)+(nv>>1),N=g.attributes.normal.array;if(mid&&N[m*3]*(Q[m*3]-mid[0])+N[m*3+1]*(Q[m*3+1]-mid[1])+N[m*3+2]*(Q[m*3+2]-mid[2])<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}
 let L=0;const jm=nv>>1;for(let i=0;i<nu;i++){const a=(i*(nv+1)+jm)*3,b=a+(nv+1)*3;L+=Math.hypot(Q[b]-Q[a],Q[b+1]-Q[a+1],Q[b+2]-Q[a+2])}
 g.userData={P,Q,NQ:new Float32Array(g.attributes.normal.array),nu,nv,L,key:''};flat(g,1);return g};
/* f = how much of the cloth is lying down (0..1), the rest is rolled up; tuft = how deep the buttons are pulled */
const flat=(g,f,tuft=1,R0=.2)=>{const d=g.userData,key=f.toFixed(4)+tuft.toFixed(3);if(d.key===key)return;d.key=key;const {P,Q,NQ,nu,nv,L}=d,a=g.attributes.position.array,w=(nv+1)*3;
 const fr=clamp(f)*nu,k=Math.min(nu-1,Math.floor(fr)),q=fr-k;
 for(let i=0;i<=nu;i++){const o=i*w;if(i<=fr+1e-6){for(let c=0;c<w;c++)a[o+c]=Q[o+c]+(P[o+c]-Q[o+c])*tuft;continue}
  const s=(i-fr)/nu*L,th=s/R0,r=R0*Math.max(.34,1-.045*th),sn=Math.sin(th)*r,cs=Math.cos(th)*r;
  for(let j=0;j<=nv;j++){const A=k*w+j*3,B=A+w,C=o+j*3;let tx=Q[B]-Q[A],ty=Q[B+1]-Q[A+1],tz=Q[B+2]-Q[A+2];const tl=1/(Math.hypot(tx,ty,tz)||1);tx*=tl;ty*=tl;tz*=tl;const nx=NQ[A],ny=NQ[A+1],nz=NQ[A+2];
   a[C]=Q[A]+(Q[B]-Q[A])*q+nx*R0+tx*sn-nx*cs;a[C+1]=Q[A+1]+(Q[B+1]-Q[A+1])*q+ny*R0+ty*sn-ny*cs;a[C+2]=Q[A+2]+(Q[B+2]-Q[A+2])*q+nz*R0+tz*sn-nz*cs}}
 g.attributes.position.needsUpdate=true;g.computeVertexNormals()};
/* cloth pulled over the edge of a soft block */
const wrap=(X,Y,a,b,r,lo)=>{const cx=a-r,cy=b-r,ex=Math.max(0,Math.abs(X)-cx),ey=Math.max(0,(lo&&Y<0?0:Math.abs(Y))-cy),m=Math.max(ex,ey);if(m<1e-7)return[X,Y,0];const h=Math.hypot(ex,ey),dx=ex/h*Math.sign(X),dy=ey/h*Math.sign(Y),q=r*PI/2;let l,n;if(m<q){l=r*Math.sin(m/r);n=-r*(1-Math.cos(m/r))}else{l=r;n=-r-(m-q)}return[clamp(X,-cx,cx)+dx*l,(lo&&Y<0?Y:clamp(Y,-cy,cy))+dy*l,n]};
const v3=p=>new T.Vector3(...p);
const cord=(pts,r=.024,closed=false,seg2=0)=>{const c=new T.CatmullRomCurve3(pts.map(v3),closed,'centripetal'),l=c.getLength(),g=new T.TubeGeometry(c,seg2||Math.max(8,Math.round(l/.05)),r,small?6:8,closed),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*l,u.getY(i)*r*6.3);g.userData.n=g.index.count;return g};
const draw=(g,t)=>g.setDrawRange(0,Math.floor(g.userData.n*clamp(t)/6)*6);
/* closed cushion: two halves and a cord around each edge. place(x,y,n) puts it in the room */
const cush=(a,b,h,r,crown,place,res=26)=>{const E=r*PI/2+Math.max(0,h/2-r),X=a-r+E,Y=b-r+E,half=s=>panel(Math.round(res*b/Math.max(a,b))+6,Math.round(res*a/Math.max(a,b))+6,(u,v)=>{const x=lerp(-X,X,v),y=lerp(-Y,Y,u),w=wrap(x,y,a,b,r),c=crown*(1-Math.pow(Math.abs(w[0]/a),2.6))*(1-Math.pow(Math.abs(w[1]/b),2.6));return[...place(w[0],w[1],s*(h/2+w[2]+Math.max(0,c))),x,y+(s<0?.3:0)]},place(0,0,0));
 const ring=s=>{const P=[],th=.95,l=r*Math.sin(th)+.012,n=h/2-r*(1-Math.cos(th))+.008,cx=a-r,cy=b-r,Q=(x,y)=>P.push(place(x,y,s*n));for(const [sx,sy,a0] of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){for(let i=0;i<5;i++){const t=(a0+i/4)*PI/2;Q(sx*cx+Math.cos(t)*l,sy*cy+Math.sin(t)*l)}const nx=[-1,-1,1,1][a0],ny=[1,-1,-1,1][a0];for(let i=1;i<4;i++){const f=i/4;if(a0%2===0)Q(lerp(sx*cx,-sx*cx,f),sy*(cy+l));else Q(sx*(cx+l),lerp(sy*cy,-sy*cy,f))}}return cord(P,.02,true)};
 return{a:half(1),b:half(-1),c1:ring(1),c2:ring(-1)}};
/* ================= the armchair. One unit is about a foot ================= */
const FL=.62; /* underside of the frame, the legs start here */
/* arm seen from the front: up the inside, over the roll, down the outside */
const ARM=(()=>{const p=[];for(let i=0;i<9;i++)p.push([.965,lerp(1.2,1.86,i/8)]);for(let i=0;i<=26;i++){const a=lerp(196,-58,i/26)*PI/180;p.push([1.232+Math.cos(a)*.275,1.95+Math.sin(a)*.275])}p.push([1.335,1.62],[1.318,1.5]);for(let i=0;i<10;i++)p.push([1.31,lerp(1.4,FL,i/9)]);
 const s=[0];for(let i=1;i<p.length;i++)s[i]=s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const L=s[s.length-1];
 const at=t=>{const d=clamp(t)*L;let i=1;while(i<s.length-1&&s[i]<d)i++;const f=(d-s[i-1])/(s[i]-s[i-1]||1);return[lerp(p[i-1][0],p[i][0],f),lerp(p[i-1][1],p[i][1],f)]};
 return(t,off=0)=>{const a=at(t),b=at(t-.012),c=at(t+.012),dx=c[0]-b[0],dy=c[1]-b[1],l=Math.hypot(dx,dy)||1;return[a[0]+dy/l*off,a[1]-dx/l*off,t*L]}})();
const ARML=ARM(1)[2],Z0=-1.12,Z1=1.13;
/* outward is away from the wood, so a negative offset is the padding under the cloth */
const armF=(side,off=0,x0=0)=>(u,v)=>{const r=.075,E=Z1-Z0+r*1.2,d=v*E,z=Math.min(d,Z1-Z0),t=Math.max(0,d-z)/r,p=ARM(u,-(off-r*(1-Math.cos(t))));return[side*(x0+p[0]),p[1],Z0+z+r*Math.sin(t),p[2],side*d]};
const out2=(ins,x0=0)=>{const P=[[.965+ins,FL+ins*.4]];for(let i=0;i<=44;i++){const q=ARM(i/44,ins);P.push([q[0]+x0,q[1]])}P[0][0]+=x0;P[P.length-1][1]=FL+ins*.4;return P};
const face=(ins,dep,bev,x0=0)=>{const s=new T.Shape();out2(ins+bev,x0).forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:4});return g};
/* back: padded slab, leaning, wider above the arms, a soft hump on top */
const BK={y:1.26,z:-.7,c:Math.cos(.235),s:Math.sin(.235),H:2.1,r:.18},wide=Y=>lerp(.985,1.2,ease(seg(Y,.62,1.08)));
const backAt=(x,y,n)=>[x,BK.y+y*BK.c+n*BK.s,BK.z-y*BK.s+n*BK.c];
const TU={x:.46,y:.33,b:.44,r:5};
const tuft=(x,y,x0=0)=>{const a=x/TU.x,b=(y-TU.b)/(2*TU.y),p=Math.abs(Math.sin(PI*(a+b))),q=Math.abs(Math.sin(PI*(a-b))),m=(1-ease(seg(Math.abs(x)-x0,.7,.98)))*ease(seg(y,.12,.4))*(1-ease(seg(y,1.76,2.0)));return-m*.135*(1-Math.pow(p*q,.42))};
const backF=(off=0,deep=.2,old=0,x0=0)=>(u,v)=>{const r=BK.r,E=r*PI/2+deep,X=lerp(-(1+x0-r+E),1+x0-r+E,v),Y=lerp(0,BK.H-r+E,u),w=wrap(X,Y,1+x0,BK.H,r,1),k=wide(w[1]),aw=Math.abs(w[0]),x=aw>x0?Math.sign(w[0])*(x0+(aw-x0)*k):w[0],f=clamp(1+w[2]/r),nx=aw/(1+x0),hump=.15*Math.cos(clamp(nx)*PI/2)*ease(seg(w[1],.7,BK.H)),y=w[1]+hump;
 let n=w[2]+f*(.12*(1-Math.pow(nx,3))*Math.sin(PI*clamp(w[1]/BK.H*.92+.04))+.07*Math.pow(nx,3));if(old)n-=f*.05*Math.sin(w[0]*5+1)*Math.sin(w[1]*4);n+=off;const xx=x*(1+off*.8),t=f>0?tuft(x,w[1],x0)*f:0;return[...backAt(xx,y,n+t),X*1.08,Y,...backAt(xx,y,n)]};
const buttons=(x0=0)=>{const o=[],m=2+Math.round(x0/TU.x);for(let k=0;k<TU.r;k++)for(let i=-m;i<=m;i++){const x=(i+(k&1?.5:0))*TU.x;if(Math.abs(x)-x0>.76)continue;const y=TU.b+k*TU.y,nx=Math.abs(x)/(x0+wide(y)),f=.12*(1-Math.pow(nx,3))*Math.sin(PI*clamp(y/BK.H*.92+.04))+.07*Math.pow(nx,3);o.push(backAt(x,y+.15*Math.cos(nx*PI/2)*ease(seg(y,.7,BK.H)),f-.115))}return o};
const backCord=(x0=0)=>{const P=[],w=(x,y)=>{const k=wide(y),e=Math.sign(x)*x0,h=.15*Math.cos(clamp(Math.abs(x))*PI/2)*ease(seg(y,.7,BK.H));P.push(backAt((Math.abs(x)>.8?x*k*1.012+e:x/.82*(x0+.82*k)),y+h+(y>1.9?.012:0),-.2))},r=BK.r;for(let i=0;i<9;i++)w(1,lerp(.6,BK.H-r,i/8));for(let i=1;i<6;i++){const a=i/6*PI/2;w(1-r+Math.cos(a)*r,BK.H-r+Math.sin(a)*r)}for(let i=0;i<9;i++)w(lerp(1-r,-(1-r),i/8),BK.H);for(let i=1;i<6;i++){const a=PI/2+i/6*PI/2;w(-(1-r)+Math.cos(a)*r,BK.H-r+Math.sin(a)*r)}for(let i=0;i<9;i++)w(-1,lerp(BK.H-r,.6,i/8));return cord(P,.024)};
const rearF=(x0=0)=>(u,v)=>{const Y=lerp(-.62,BK.H-.02,u),x=lerp(-1,1,v),k=Y<.62?lerp(1.29,1.22,seg(Y,-.62,.62)):lerp(1.22,1.19,seg(Y,.62,1)),h=.15*Math.cos(Math.abs(x)*PI/2)*ease(seg(Y,.7,BK.H)),rr=1-Math.pow(clamp((Y-1.75)/.4),3)*Math.pow(Math.abs(x),6)*.12,p=backAt(x*(k*rr+x0),Y+h,-.37-.04*(1-x*x)*Math.sin(PI*u));return[p[0],Math.max(FL,p[1]),p[2],x*(k+x0),Y]};
/* seat: from the back, over a crown, round the front edge, down to the rail */
const SE={a:1.9,r:.17,w:.955},SEL=SE.a+SE.r*PI/2+.7;
const seatF=(off=0,old=0,x0=0)=>(u,v)=>{const s=u*SEL,x=lerp(-SE.w-x0,SE.w+x0,v),k=x/(SE.w+x0),k2=1-Math.pow(Math.abs(k),2.4);let y,z;const y1=1.5+off,z1=-.8+SE.a;if(s<SE.a){z=-.8+s;y=y1}else if(s<SE.a+SE.r*PI/2){const t=(s-SE.a)/SE.r;z=z1+Math.sin(t)*(SE.r+off);y=y1-SE.r-off+Math.cos(t)*(SE.r+off)}else{z=z1+SE.r+off;y=y1-SE.r-off-(s-SE.a-SE.r*PI/2)*(1+off*.2)}
 const top=1-ease(seg(s,SE.a-.05,SE.a+.27));y+=top*(.13*k2*Math.pow(Math.sin(PI*clamp(.08+s/SE.a*.8)),.8)-.1*Math.pow(Math.abs(k),12));z+=(1-top)*.035*k2*Math.sin(PI*clamp((s-SE.a)/.95));
 if(old){y-=top*(.2*Math.exp(-(x*x*2.2+(s-1.15)*(s-1.15)*2.6))-.02*Math.sin(x*7+s*3)*k2);z+=(1-top)*.02*Math.sin(x*9+s*8)}return[x,Math.max(FL,y),z,x,-s]};
const seatCord=()=>{const P=[];for(let i=0;i<=14;i++){const v=i/14,p=seatF()((SE.a+.17)/SEL,v);P.push([p[0],p[1]+.012,p[2]+.012])}return cord(P,.022)};
/* a square timber from a to b */
const beam=(a,b,w,h)=>{const A=v3(a),B=v3(b),l=A.distanceTo(B),g=new T.BoxGeometry(w,h,l),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(i>7&&i<16?u.getX(i)*w:u.getX(i)*l*.9)+a[0],u.getY(i)*(i>7&&i<16?l:h)*.9+a[1]);const o=new T.Object3D();o.position.copy(A).lerp(B,.5);o.lookAt(B);o.updateMatrix();g.applyMatrix4(o.matrix);return g};
const legF=()=>new T.LatheGeometry([[0,0],[.045,0],[.055,.03],[.05,.08],[.062,.1],[.07,.13],[.06,.16],[.075,.3],[.1,.42],[.105,.47],[.085,.5],[.115,.53],[.12,.57],[.12,.64]].map(p=>new T.Vector2(...p)),28);
/* spring: wide at both ends, narrow in the middle */
const springG=()=>{const P=[],n=small?70:120,tn=5.6;for(let i=0;i<=n;i++){const t=i/n,a=t*tn*6.283,r=.13+.13*Math.pow(Math.abs(2*t-1),1.4),fl=t<.07?t/.07*.02:t>.93?1-(1-t)/.07*.02:.02+(t-.07)/.86*.96;P.push([Math.cos(a)*r,fl*.66,Math.sin(a)*r])}return cord(P,.017,false,n)};
const woodT=()=>K.tex(512,512,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){const y=R(0,h),l=R(.03,.17);c.strokeStyle=`rgba(92,52,22,${l})`;c.lineWidth=R(.8,3.4);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+R(-9,9),w*.6,y+R(-9,9),w,y);c.stroke()}for(let i=0;i<900;i++){c.fillStyle='rgba(70,38,16,.16)';c.fillRect(R(0,w),R(0,h),R(6,26),1)}},[.7,1.6]);
const juteT=()=>{const f=(s)=>K.tex(128,128,(c,w,h)=>{const n=16,k=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=R(-16,16),st=(i===2||i===13);c.fillStyle=st?`rgb(${132+v},${52+v*.5},${44+v*.5})`:`rgb(${196+v},${168+v},${116+v})`;c.fillRect(i*k,j*k,k,k);c.fillStyle=(i+j)&1?'rgba(60,35,10,.32)':'rgba(255,240,205,.25)';c.fillRect(i*k,j*k,k,k*.45)}},[1,s]);return f};
const foamT=(a)=>K.tex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=R()<.5?'rgba(90,60,20,.10)':'rgba(255,255,255,.16)';c.beginPath();c.arc(R(0,w),R(0,h),R(.6,2.2),0,7);c.fill()}},[1.4,1.4]);
/* the worn cover: pattern plus sun, dirt, hands and a few holes. w and l are the size of the piece of cloth */
const wornT=(w,l,x0,y0,marks)=>{bake(OLD);const S=small?512:1024,t=K.tex(S,S,(c,W,H)=>{const pw=W/w*OLD.z,ph=H/l*OLD.z;const im=OLD.col;for(let x=((-x0/w)*W)%pw-pw;x<W+pw;x+=pw)for(let y=(y0/l*H)%ph-ph;y<H+ph;y+=ph)c.drawImage(im,x,y,pw,ph);
 const X=v=>(v-x0)/w*W,Y=v=>H-(v-y0)/l*H,kx=W/w,ky=H/l,blob=(x,y,r,col,a)=>{c.save();c.translate(X(x),Y(y));c.scale(kx,ky);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.6,`rgba(${col},${a*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
 for(let i=0;i<16;i++)blob(x0+R(0,w),y0+R(0,l),R(.12,.4),R()<.5?'74,54,30':'226,212,178',R(.1,.24));
 marks.forEach(m=>{if(m[0]==='dirt')blob(m[1],m[2],m[3],'58,42,24',m[4]);if(m[0]==='pale')blob(m[1],m[2],m[3],'235,224,198',m[4]);if(m[0]==='ring'){c.save();c.translate(X(m[1]),Y(m[2]));c.scale(kx,ky);c.strokeStyle='rgba(66,40,18,.42)';c.lineWidth=.022;c.beginPath();c.arc(0,0,m[3],0,5.6);c.stroke();c.restore()}
  if(m[0]==='tear'){c.save();c.translate(X(m[1]),Y(m[2]));c.scale(kx,ky);c.rotate(m[5]||0);const L=m[3],q=m[4],P=[];for(let i=0;i<=12;i++){const t=i/12;P.push([lerp(-L,L,t),Math.sin(t*PI)*q*(.7+R(0,.6))])}for(let i=11;i>0;i--){const t=i/12;P.push([lerp(-L,L,t),-Math.sin(t*PI)*q*(.6+R(0,.6))])}
   const go=k=>{c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]*k,p[1]*k));c.closePath()};c.fillStyle='rgba(60,40,20,.5)';go(1.16);c.fill();c.fillStyle='#4a3218';go(1);c.fill();c.fillStyle='#d9b46a';c.save();c.translate(0,-q*.16);go(.84);c.fill();c.restore();for(let i=0;i<34;i++){c.fillStyle='rgba(120,82,30,.35)';c.beginPath();c.arc(R(-L*.6,L*.6),R(-q*.6,q*.5),R(.006,.018),0,7);c.fill()}
   c.lineWidth=.007;for(let i=0;i<22;i++){const p=P[R(1,P.length-1)|0];c.strokeStyle=R()<.5?'#efe3c4':'#8f7a4e';c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]*.8+R(-.04,.04),p[1]*.4,p[0]*.7+R(-.07,.07),p[1]*R(-.3,.4));c.stroke()}c.restore()}})});
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/w,1/l);t.offset.set(-x0/w,-y0/l);t.anisotropy=8;const m=pale(new T.MeshPhysicalMaterial({map:t,normalMap:OLD.nor,roughness:.97,side:T.DoubleSide,sheen:.2,sheenColor:0xcbb88a}));m.envMapIntensity=.4;m.normalScale.setScalar(.7);return m};
/* floor shadow */
const floor=(st,s=1,op=.3)=>{const f=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:op,color:0x4a2a22}));f.rotation.x=-PI/2;f.receiveShadow=true;st.S.add(f);const t=K.tex(256,256,(c)=>{const g=c.createRadialGradient(128,128,10,128,128,126);g.addColorStop(0,'rgba(62,30,26,.62)');g.addColorStop(.45,'rgba(62,30,26,.34)');g.addColorStop(1,'rgba(62,30,26,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}),m=new T.Mesh(new T.PlaneGeometry(4.6*s,4.4),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.006;st.S.add(m);return m};

/* ================= hero: strip it, spring it, cover it ================= */
const hero=$('.hero');let P=0;
const HERO=(()=>{const st=K.stage('#stage',{fov:23,envBg:0xe9d8cf,envFloor:0xc9a99b,exposure:1});if(!st)return null;const sun=st.sun(0xfff0e0,2.5,[-4.5,8,6.5],4.2);sun.shadow.radius=5;st.sky(0xfff6f0,0xb08a7c,.95);floor(st);
 const G=st.group(),add=(g,m,p=G)=>{const o=st.mesh(g,m,[0,0,0],p);o.frustumCulled=false;return o},k=small?.62:1,rs=(a)=>Math.round(a*k);
 const wt=woodT(),wood=new T.MeshStandardMaterial({color:0xc99a63,map:wt,roughness:.72}),dark=new T.MeshPhysicalMaterial({color:0x5a3320,map:wt,roughness:.34,clearcoat:.5,clearcoatRoughness:.25}),brass=new T.MeshStandardMaterial({color:0xd8a84e,metalness:.95,roughness:.28}),steel=new T.MeshStandardMaterial({color:0xc08a5c,metalness:.92,roughness:.3});
 /* legs stay through everything */
 const lg=legF();[-1,1].forEach(s=>{const l=add(lg,dark);l.position.set(s*1.14,0,1.02);const cs=st.cyl(.062,.062,.05,brass,[s*1.14,.075,1.02],G,20);const b=add(beam([s*1.1,FL+.05,-1.05],[s*1.14,0,-1.28],.13,.13),dark)});
 /* frame */const F=st.group([0,0,0],G);const bm=(a,b,w,h)=>add(beam(a,b,w,h),wood,F);
 bm([-1.26,.85,1.05],[1.26,.85,1.05],.09,.42);[-1,1].forEach(s=>{bm([s*1.22,.85,1.02],[s*1.18,.85,-1.08],.09,.42);bm([s*1.02,.66,-.98],[s*1.08,3.14,-1.5],.12,.16);bm([s*1.225,1.98,1.02],[s*1.08,1.98,-1.2],.13,.1);bm([s*1.16,1.36,1.04],[s*1.06,1.36,-1.1],.07,.13);const sc=add(face(.075,.09,.006),wood,F);sc.position.z=.99;sc.scale.x=s;
  const cb=new T.Shape();cb.moveTo(0,0);cb.lineTo(.34,0);cb.lineTo(0,.34);const cg=new T.ExtrudeGeometry(cb,{depth:.12,bevelEnabled:false});cg.rotateX(PI/2);[1,-1].forEach(z=>{const o=add(cg,wood,F);o.position.set(s*1.17,1.0,z>0?1.0:-.98);o.scale.set(-s,1,-z)})});
 bm([-1.16,.85,-1.04],[1.16,.85,-1.04],.09,.42);bm([-1.04,1.56,-1.14],[1.04,1.56,-1.14],.08,.14);
 {const s=new T.Shape();s.moveTo(-1.16,-.12);for(let i=0;i<=20;i++){const x=lerp(-1.16,1.16,i/20);s.lineTo(x,.14+.14*Math.cos(x/1.2*PI/2))}s.lineTo(1.16,-.12);const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1}),o=add(g,wood,F);o.position.set(0,3.0,-1.52);o.rotation.x=-.235}
 /* webbing under the seat and on the back */const jt=juteT(),jm=s=>new T.MeshStandardMaterial({map:jt(s),roughness:1,side:T.DoubleSide}),jl=jm(9),js=jm(8);const strip=(a,b,w,m,p,bend=0)=>{const n=20,A=v3(a),B=v3(b),dir=B.clone().sub(A),sd2=new T.Vector3(p[0],p[1],p[2]).multiplyScalar(w/2),nr=dir.clone().cross(sd2).normalize(),pt=[],uv=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,c=A.clone().addScaledVector(dir,t).addScaledVector(nr,bend*Math.cos(t*PI*5));[-1,1].forEach((s,j)=>{const q=c.clone().addScaledVector(sd2,s);pt.push(q.x,q.y,q.z);uv.push(j,t)});if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pt,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.userData.n=ix.length;return add(g,m,F)};
 const webs=[];for(let i=0;i<5;i++)webs.push(strip([-.86+i*.43,.68,1.05],[-.86+i*.43,.68,-1.05],.3,jl,[1,0,0],i&1?.012:-.012));for(let i=0;i<5;i++)webs.push(strip([-1.2,.68,-.8+i*.4],[1.2,.68,-.8+i*.4],.28,js,[0,0,1],i&1?-.012:.012));
 const bp=(x,y)=>backAt(x,y,-.3);for(let i=0;i<4;i++)webs.push(strip(bp(-.66+i*.44,.32),bp(-.7+i*.467,1.9),.24,js,[1,0,0],i&1?.01:-.01));for(let i=0;i<3;i++)webs.push(strip(bp(-1.05,.68+i*.42),bp(1.05,.68+i*.42),.22,js,[0,BK.c,-BK.s],i&1?-.01:.01));
 /* springs and the twine that holds them */const sg=springG(),SP=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++){const s=add(sg,steel,F);s.position.set(-.6+i*.6,.69,-.62+j*.6);s.rotation.y=i*2+j;SP.push(s)}
 const tw=new T.MeshStandardMaterial({color:0xe9dcb8,roughness:.9}),TW=[];const tie=(a,b)=>{const pts=[];for(let i=0;i<=16;i++){const t=i/16,e=Math.min(1,Math.min(t,1-t)*6);pts.push([lerp(a[0],b[0],t),lerp(1.07,1.355,ease(e)),lerp(a[1],b[1],t)])}const g=cord(pts,.011,false,40);TW.push(g);add(g,tw,F).castShadow=false};
 [-.6,0,.6].forEach(x=>{tie([x,1.06],[x,-1.04])});[-.62,-.02,.58].forEach(z=>tie([-1.2,z],[1.2,z]));tie([-1.18,1.02],[1.14,-1.0]);tie([1.18,1.02],[-1.14,-1.0]);
 /* padding, first the old, later the new */const padG={s:panel(rs(34),rs(26),seatF(-.035),[0,1,0]),b:panel(rs(36),rs(34),backF(-.045,.16),[0,2,-1.6]),l:panel(rs(40),6,armF(-1,-.04),[-1.2,1.4,0]),r:panel(rs(40),6,armF(1,-.04),[1.2,1.4,0])};Object.values(padG).forEach(g=>flat(g,1,0));
 const oldF=new T.MeshStandardMaterial({map:foamT('#b98b45'),roughness:1,side:T.DoubleSide}),newF=new T.MeshStandardMaterial({map:foamT('#f0dfae'),roughness:1,side:T.DoubleSide}),bat=new T.MeshStandardMaterial({map:foamT('#f6f1e6'),roughness:1,side:T.DoubleSide});
 const oS=add(panel(rs(34),rs(26),seatF(-.035,1),[0,1,0]),oldF),oB=add(padG.b,oldF),oL=add(padG.l,oldF),oR=add(padG.r,oldF);
 const nS=add(padG.s,newF),nB=add(padG.b,bat),nL=add(padG.l,bat),nR=add(padG.r,bat);const blk=st.group([0,0,0],G);{const c=cush(.92,.97,.3,.07,.05,(x,y,n)=>[x,1.31+n,.16-y],small?14:22);add(c.a,newF,blk);add(c.b,newF,blk)}
 /* covers */bake(OLD);const N0=FAB[0],N1=FAB[5],mA=cloth(N0),mB=cloth(N1),cA=cloth(N0),cB=cloth(FAB[1]);[cA,cB].forEach(m=>m.normalScale.multiplyScalar(.6));
 const wS=wornT(2,SEL+.1,-1,-SEL-.05,[['dirt',0,-1.15,.75,.5],['tear',.3,-1.72,.27,.1,.25],['tear',-.5,-2.45,.16,.05,1.2],['pale',-.55,-1.9,.3,.5],['ring',-.4,-1.35,.13],['dirt',.5,-2.7,.5,.4]]),wB=wornT(2.8,2.5,-1.4,0,[['dirt',0,1.6,.6,.5],['dirt',-.1,.5,.7,.35],['pale',.75,1.9,.5,.5],['tear',-.72,1.75,.12,.045,-.6]]),wA=wornT(ARML,2.5,0,-1.25,[['pale',.98,-.2,.45,.6],['dirt',.95,.75,.4,.6],['tear',1.02,.55,.15,.055,.4]]),wA2=wornT(ARML,2.5,0,-.05,[['pale',.98,1.3,.45,.6],['dirt',.95,1.9,.4,.6],['tear',.9,1.75,.17,.06,1.1]]);
 const ov={s:add(panel(rs(48),rs(36),seatF(0,1),[0,1,0]),wS),b:add(panel(rs(70),rs(76),backF(0,.2,1),[0,2,-1.6]),wB),l:add(panel(rs(52),12,armF(-1),[-1.2,1.4,0]),wA),r:add(panel(rs(52),12,armF(1),[1.2,1.4,0]),wA2)};
 const nv={s:add(panel(rs(52),rs(36),seatF(),[0,1,0]),mA),b:add(panel(rs(92),rs(96),backF(),[0,2,-1.6]),mA),l:add(panel(rs(60),12,armF(-1),[-1.2,1.4,0]),mA),r:add(panel(rs(60),12,armF(1),[1.2,1.4,0]),mA)};
 const rear=panel(rs(20),rs(20),rearF(),[0,2,-.5]),oRe=add(rear,wB),nRe=add(rear,mA);const fg=face(0,.03,.022);const mir=g=>{const q=g.clone();q.scale(-1,1,1);const p=q.attributes;for(let i=0;i<p.position.count;i+=3)for(const n of['position','normal','uv']){const a=p[n],s=a.itemSize;for(let c=0;c<s;c++){const t=a.array[i*s+c];a.array[i*s+c]=a.array[(i+1)*s+c];a.array[(i+1)*s+c]=t}}return q};const fl=mir(fg);
 const Zf=1.165,mk=(g,m)=>{const o=add(g,m);o.position.z=Zf;return o};const oFr=mk(fg,wA2),oFl=mk(fl,wA2),nFr=mk(fg,mA),nFl=mk(fl,mA);
 const line=(ins,z)=>out2(ins).map(p=>[p[0],p[1],z]);const cg=[backCord(),seatCord(),cord(line(.012,Zf+.05),.022),cord(line(.012,Zf+.05).map(p=>[-p[0],p[1],p[2]]),.022)];const cOld=new T.MeshStandardMaterial({color:0x6d5a35,roughness:1}),oC=cg.map(g=>add(g,cOld)),nC=cg.map(g=>{const q=g.clone();q.userData=g.userData;return add(q,cA)});
 const under=add(new T.PlaneGeometry(2.5,2.3),new T.MeshStandardMaterial({color:0x2a211d,roughness:1,side:T.DoubleSide}));under.rotation.x=PI/2;under.position.set(0,FL+.012,0);
 /* buttons and brass tacks */const bt=buttons(),o=new T.Object3D(),bg=new T.SphereGeometry(.05,14,10);bg.scale(1,1,.55);const mkI=(g,m,n)=>{const i=new T.InstancedMesh(g,m,n);i.castShadow=true;i.frustumCulled=false;G.add(i);return i};const oBt=mkI(bg,cOld,bt.length),nBt=mkI(bg,mA,bt.length);
 const NL=[];[1,-1].forEach(s=>{const L=out2(.085),c=new T.CatmullRomCurve3(L.map(p=>new T.Vector3(p[0]*s,p[1],Zf+.052)),false,'centripetal'),n=Math.floor(c.getLength()/.082);for(let i=0;i<=n;i++)NL.push(c.getPointAt(i/n).toArray())});for(let i=0;i<=22;i++)NL.push([lerp(-.9,.9,i/22),.69,1.285]);
 const ng=new T.SphereGeometry(.03,12,8,0,6.3,0,PI/2);ng.rotateX(PI/2);const oldBr=new T.MeshStandardMaterial({color:0x7d6334,metalness:.7,roughness:.6}),oNl=mkI(ng,oldBr,NL.length),nNl=mkI(ng,brass,NL.length);const jit=NL.map(()=>[R(-1,1),R(0,1),R(.6,1.4)]),jb=bt.map(()=>[R(-1,1),R(0,1)]);
 /* second fabric slides over the first at the end */st.R.localClippingEnabled=true;const pA=new T.Plane(new T.Vector3(1,0,0),9),pB=new T.Plane(new T.Vector3(-1,0,0),-9),tws=[[nv.s,mB],[nv.b,mB],[nv.l,mB],[nv.r,mB],[nRe,mB],[nFr,mB],[nFl,mB],...nC.map(c=>[c,cB])].map(([m,q])=>{const t=add(m.geometry,q);t.position.copy(m.position);t.visible=false;return t});const tB=mkI(bg,cB,bt.length);tB.visible=false;[mB,cB].forEach(m=>m.clippingPlanes=[pB]);
 const set=(i,k,x,y,z,s,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.setScalar(Math.max(.0001,s));o.updateMatrix();i.setMatrixAt(k,o.matrix)};
 const S=(m,t,x,y,z,rx=0,rz=0)=>{m.position.set(x*t,y*t,z*t);m.rotation.set(rx*t,0,rz*t)};
 let last=-1;const upd=p=>{if(Math.abs(p-last)<.00005)return;last=p;
  /* off */const nailOut=seg(p,.09,.2);oNl.visible=nailOut<1;if(oNl.visible)NL.forEach((n,i)=>{const t=seg(nailOut,i/NL.length*.6,i/NL.length*.6+.4),j=jit[i];set(oNl,i,n[0]+j[0]*t*.8,n[1]+t*.9*j[2]-t*t*3.6,n[2]+t*(1+j[1]),t>=1||(i*7%23===0)?0:1,t*7,t*5)});oNl.instanceMatrix.needsUpdate=true;
  const fo=seg(p,.13,.2);[[oFr,1],[oFl,-1]].forEach(([m,s])=>{m.visible=fo<1;m.position.set(s*fo*.5,-fo*fo*3.4,Zf+fo*1.6);m.rotation.set(fo*1.2,s*fo*.5,0)});oC.forEach((c,i)=>{const t=seg(p,.12+i*.008,.19+i*.008);draw(c.geometry,1-t);c.visible=t<1});
  const go=(m,a,b,c,d,f)=>{const t=seg(p,a,b),q=seg(p,c,d);m.visible=q<1;if(!m.visible)return;flat(m.geometry,1-ease(t),1,.2);f(ease(q)*q)};
  go(ov.r,.15,.235,.225,.3,q=>S(ov.r,q,3.4,-1.6,1.6,0,-.7));go(ov.l,.165,.25,.24,.315,q=>S(ov.l,q,-3.8,-1.4,1.4,0,.7));go(ov.b,.19,.3,.285,.36,q=>S(ov.b,q,1.4,-2.6,4.2,.5,-.2));go(ov.s,.24,.33,.32,.385,q=>S(ov.s,q,-1,4.6,1.6,-.5,.25));
  const bo=seg(p,.185,.29);oBt.visible=bo<1;if(oBt.visible)bt.forEach((b,i)=>{const t=seg(bo,(1-i/bt.length)*.55,(1-i/bt.length)*.55+.45),j=jb[i];set(oBt,i,b[0]+j[0]*t,b[1]+t*.5-t*t*3.4,b[2]+t*2.2,t>=1||i===9?0:1,t*6)});oBt.instanceMatrix.needsUpdate=true;
  const re=ease(seg(p,.2,.29));oRe.visible=re<1;oRe.position.set(0,-re*2,-re*3);
  [[oR,.3,3.2,1.8],[oL,.31,-3.2,1.8],[oB,.325,1.2,4.4],[oS,.34,-.8,4.6]].forEach(([m,a,x,y])=>{const t=seg(p,a,a+.075);m.visible=t<1;S(m,t*t,x,y,.6,-.4,x<0?.6:-.6);if(m===oB)m.position.z-=.05*(1-t)});
  /* bones */const fr=p>.12&&p<.93;F.visible=fr;SP.forEach((s,i)=>{const t=seg(p,.39+i*.008,.45+i*.008),q=ease(seg(p,.57,.61)),b=t<=0?.74:.74+.26*(1-Math.cos(t*PI*5)*Math.exp(-t*4))*Math.min(1,t*4);s.scale.y=lerp(Math.min(1.12,b),.8,q);s.rotation.z=(1-Math.min(1,t*2))*((i*5%3)-1)*.16});
  TW.forEach((g,i)=>draw(g,ease(seg(p,.455+i*.007,.51+i*.007))));
  /* padding in */const dn=(m,a,b,x,y,z)=>{const t=seg(p,a,b);m.visible=t>0&&p<2;const q=1-out(t);S(m,q,x,y,z,0,0)};flat(padG.b,1,p<.4?1.5:ease(seg(p,.79,.845))*1.4);dn(blk,.54,.61,0,3.6,0);blk.scale.y=1-.1*Math.sin(PI*seg(p,.595,.625));dn(nS,.575,.635,0,3.4,.4);dn(nB,.585,.645,0,2.8,1.6);dn(nL,.6,.655,-2.6,1.6,0);dn(nR,.605,.66,2.6,1.6,0);
  /* new cover */const on=(m,a,b,x,y,z,tf=1)=>{const f=seg(p,a+.02,b),q=1-out(seg(p,a-.025,a+.025));m.visible=p>a-.025;if(!m.visible)return;S(m,q,x,y,z,0,0);flat(m.geometry,ease(f),tf,.17)};
  const tf=ease(seg(p,.79,.845));on(nv.s,.665,.72,0,3,2.4);on(nv.b,.695,.77,0,3.4,2.6,tf);on(nv.r,.72,.785,3,2,.6);on(nv.l,.73,.795,-3,2,.6);
  const nr=out(seg(p,.76,.81));nRe.visible=nr>0;nRe.position.set(0,0,-(1-nr)*3);
  const fi=out(seg(p,.79,.83));[[nFr,1],[nFl,-1]].forEach(([m,s])=>{m.visible=fi>0;m.position.set(s*(1-fi)*.5,(1-fi)*.6,Zf+(1-fi)*2.6)});nC.forEach((c,i)=>{const t=ease(seg(p,.815+i*.008,.86+i*.008));c.visible=t>0;draw(c.geometry,t)});
  const bi=seg(p,.785,.845);nBt.visible=bi>0;if(bi>0)bt.forEach((b,i)=>{const t=out(seg(bi,i/bt.length*.5,i/bt.length*.5+.4));set(nBt,i,b[0],b[1]+(1-t)*.3,b[2]+(1-t)*1.6+(1-tf)*.11,t>0?1:0)});nBt.instanceMatrix.needsUpdate=true;
  const ni=seg(p,.835,.9);nNl.visible=ni>0;if(ni>0)NL.forEach((n,i)=>{const t=seg(ni,i/NL.length*.75,i/NL.length*.75+.22);set(nNl,i,n[0],n[1],n[2]+(1-out(t))*.7,t>0?1:0)});nNl.instanceMatrix.needsUpdate=true;
  /* another fabric */const sw=seg(p,.93,.975),x=lerp(1.75,-1.75,ease(sw)),go2=sw>0;tws.forEach(t=>t.visible=go2);tB.visible=go2;if(go2)bt.forEach((b,i)=>set(tB,i,b[0],b[1],b[2],1.001));tB.instanceMatrix.needsUpdate=true;pA.constant=-0;pA.normal.set(-1,0,0);pA.constant=go2?x:9;pB.normal.set(1,0,0);pB.constant=go2?-x:-9;const cl=go2?[pA]:null;if(!!mA.clippingPlanes!==!!cl){mA.clippingPlanes=cA.clippingPlanes=cl;mA.needsUpdate=cA.needsUpdate=true}};
 const KEY=[[0,.5,.2,14.6,1.62],[.2,.36,.24,14.6,1.6],[.36,-.05,.42,13.6,1.55],[.47,-.42,.55,12.6,1.45],[.58,-.18,.42,13.2,1.55],[.7,.2,.3,14,1.62],[.84,.42,.22,13,1.62],[.92,.5,.2,14.4,1.62],[1,.34,.18,14.4,1.62]];
 const cam=p=>{let i=0;while(i<KEY.length-2&&p>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],t=ease(seg(p,a[0],b[0]));return a.map((v,j)=>lerp(v,b[j],t))};
 let s0=0;st.frame(t=>{const c=cam(P),w=st.w,h=st.h,ya=c[1]+(calm?0:Math.sin(t*.35)*.05),phone=w<760,d=c[3]*(phone?Math.max(1.5,1.72*.62/(w/h)*.62):Math.max(1,1.25/(w/h)));upd(P);st.C.position.set(Math.sin(ya)*Math.cos(c[2])*d,c[4]+Math.sin(c[2])*d,Math.cos(ya)*Math.cos(c[2])*d);st.C.lookAt(0,c[4],0);if(phone)st.C.setViewOffset(w,h,0,-h*.2,w,h);else st.C.setViewOffset(w,h,-w*.17,-h*.015,w,h)});
 return st})();
const tags=$$('#tags li'),TA=[0,.13,.345,.54,.66,.79,.92];
K.pin(hero,p=>{if(calm)p=.915;P=p;K.caps(hero,calm?0:p);let n=0;TA.forEach((a,i)=>{if(p>=a)n=i});tags.forEach((t,i)=>{t.classList.toggle('on',i===n);t.classList.toggle('past',i<n)});HERO&&HERO.poke()});
/* ================= what is on the book right now ================= */
const Q=K.get('pick',null)||{f:0,o:'chair',n:1,foam:0,own:0};if(!FAB[Q.f])Q.f=0;const keep=()=>K.put('pick',Q);
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:900}):f=>setTimeout(f,60);
const YD=f=>K.rate('f'+f);

/* ================= the second stage: chair, sofa, car seat ================= */
const SHOW=(()=>{const st=K.stage('#try',{fov:24,envBg:0xe9d8cf,envFloor:0xc9a99b,exposure:1});if(!st)return null;const sun=st.sun(0xfff0e0,2.5,[-4.5,8,6.5],5.6);sun.shadow.radius=5;st.sky(0xfff6f0,0xb08a7c,.95);const sh=floor(st,1,.26);st.R.localClippingEnabled=true;
 const wt=woodT(),dark=new T.MeshPhysicalMaterial({color:0x5a3320,map:wt,roughness:.34,clearcoat:.5,clearcoatRoughness:.25}),brass=new T.MeshStandardMaterial({color:0xd8a84e,metalness:.95,roughness:.28}),blk=new T.MeshStandardMaterial({color:0x23211f,roughness:.62}),steel=new T.MeshStandardMaterial({color:0xb9bbbd,metalness:.95,roughness:.28});
 const cordM=()=>new T.MeshStandardMaterial({color:0x222222,roughness:.6});
 const A=cloth(FAB[Q.f]),B=cloth(FAB[Q.f]),cA=cordM(),cB=cordM(),pa=new T.Plane(new T.Vector3(-1,0,0),0),pb=new T.Plane(new T.Vector3(1,0,0),0);[B,cB].forEach(m=>m.clippingPlanes=[pb]);
 /* the cord is cut from a darker or paler neighbour so the seams read */
 const trim=(m,f)=>{const c=new T.Color(f.c),h={};c.getHSL(h);m.color.setHSL(h.h,h.s*.9,h.l>.45?h.l*.62:Math.min(.5,h.l*1.7))};trim(cA,FAB[Q.f]);
 const k=small?.6:1,rs=a=>Math.round(a*k);
 const kit=()=>{const g=st.group(),tw=[];g.visible=false;const put=(ge,m,p)=>{const o=st.mesh(ge,m,p||[0,0,0],g);o.frustumCulled=false;return o},dup=(o,m)=>{const t=o.clone();t.material=m;t.visible=false;g.add(t);tw.push(t);return o};return{g,tw,hard:put,soft:(ge,p)=>dup(put(ge,A,p),B),cord:(ge,p)=>dup(put(ge,cA,p),cB),cu:(a,b,h,r,cr,pl,res)=>{const c=cush(a,b,h,r,cr,pl,rs(res||26));[c.a,c.b].forEach(x=>dup(put(x,A),B));[c.c1,c.c2].forEach(x=>dup(put(x,cA),cB))}}};
 const mir=g=>{const q=g.clone();q.scale(-1,1,1);const p=q.attributes;for(let i=0;i<p.position.count;i+=3)for(const n of['position','normal','uv']){const a=p[n],s=a.itemSize;for(let c=0;c<s;c++){const t=a.array[i*s+c];a.array[i*s+c]=a.array[(i+1)*s+c];a.array[(i+1)*s+c]=t}}return q};
 const nails=(kt,L)=>{const ge=new T.SphereGeometry(.03,10,7,0,6.3,0,PI/2);ge.rotateX(PI/2);const im=new T.InstancedMesh(ge,brass,L.length),o=new T.Object3D();L.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;kt.g.add(im)};
 const knobs=(kt,x0)=>{const L=buttons(x0),bg=new T.SphereGeometry(.05,12,9);bg.scale(1,1,.55);[A,B].forEach((m,j)=>{const im=new T.InstancedMesh(bg,m,L.length),o=new T.Object3D();L.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.visible=!j;kt.g.add(im);if(j)kt.tw.push(im)})};
 /* chair and sofa share a frame: x0 is how much wider it is on each side */
 const settee=(x0)=>{const kt=kit(),Zf=1.165,w=1+x0;
  kt.soft(panel(rs(92),rs(Math.round(96*(1+x0*.75))),backF(0,.2,0,x0),[0,2,-1.6]));kt.soft(panel(rs(20),rs(24),rearF(x0),[0,2,-.5]));[1,-1].forEach(s=>kt.soft(panel(rs(60),12,armF(s,0,x0),[s*(1.2+x0),1.4,0])));
  const fg=face(0,.03,.022,x0);[fg,mir(fg)].forEach(f=>kt.soft(f,[0,0,Zf]));
  const line=(ins,z,s)=>out2(ins,x0).map(p=>[p[0]*s,p[1],z]);kt.cord(backCord(x0));[1,-1].forEach(s=>kt.cord(cord(line(.012,Zf+.05,s),.022)));knobs(kt,x0);
  const NL=[];[1,-1].forEach(s=>{const c=new T.CatmullRomCurve3(line(.085,Zf+.052,s).map(v3),false,'centripetal'),n=Math.floor(c.getLength()/.082);for(let i=0;i<=n;i++)NL.push(c.getPointAt(i/n).toArray())});
  if(!x0){kt.soft(panel(rs(52),rs(36),seatF(),[0,1,0]));kt.cord(seatCord());for(let i=0;i<=22;i++)NL.push([lerp(-.9,.9,i/22),.69,1.285])}
  else{/* deck and three loose cushions */kt.soft(panel(rs(40),rs(60),seatF(-.33,0,x0),[0,1,0]));const n=3,a=(w-.04)/n;for(let i=0;i<n;i++)kt.cu(a-.012,1.01,.4,.1,.075,(x,y,q)=>[(i-1)*a*2+x,1.41+q,.2-y],30);const m=Math.round(w*2/.082);for(let i=0;i<=m;i++)NL.push([lerp(-w+.1,w-.1,i/m),.71,1.185]);kt.cu(w-.015,.29,.3,.05,0,(x,y,q)=>[x,.92+y,1.02+q],44)}
  nails(kt,NL);const u=kt.hard(new T.PlaneGeometry(2*w+.5,2.3),blk,[0,FL+.012,0]);u.rotation.x=PI/2;u.material.side=T.DoubleSide;
  const lg=legF();(x0?[-1,0,1]:[-1,1]).forEach(s=>{const l=kt.hard(lg,dark,[s*(1.14+x0),0,x0?.86:1.02]);kt.hard(new T.CylinderGeometry(.062,.062,.05,18),brass,[l.position.x,.075,l.position.z]);if(s||!x0)kt.hard(beam([s*(1.1+x0),FL+.05,-1.05],[s*(1.14+x0),0,-1.28],.13,.13),dark)});
  return kt};
 /* car seat: a back and a base with side bolsters and stitched channels */
 const car=()=>{const kt=kit(),g=x=>Math.exp(-x*x),an=.3,C=Math.cos(an),S=Math.sin(an),at=(x,y,n)=>[x,1.28+y*C+n*S,-.62-y*S+n*C];
  const wd=y=>.8+.07*g((y-1.45)/.5)-.1*g((y-.55)/.45)-.17*ease(seg(y,1.8,2.45)),IN=.56,H=2.42,r=.2;
  const bk=side=>(u,v)=>{const E=r*PI/2+(side>0?.12:.05),X=lerp(-(1-r+E),1-r+E,v),Y=lerp(-.05,H-r+E,u),w=wrap(X,Y,1,H,r,1),k=wd(w[1]),a=Math.abs(w[0]),f=clamp(1+w[2]/r),low=ease(seg(w[1],.1,.6))*(1-ease(seg(w[1],1.95,2.3)));let n=w[2]*.8;if(side>0){n+=f*(.25*low*g((a-.86)/.17)-.05*(1-a)*Math.sin(PI*clamp(w[1]/H)));if(a<IN&&w[1]<2.05)n-=.035*f*Math.pow(Math.abs(Math.cos(w[0]/IN*PI*2.5)),8)*ease(seg(w[1],.05,.3))*(1-ease(seg(w[1],1.95,2.05)));n-=.05*f*g((a-IN)/.035)*(1-ease(seg(w[1],2.0,2.1)))}else n+=f*.1*(1-a*a);return[...at(w[0]*k,w[1],side*(.17+n)),X*.9,side>0?Y:Y+.3]};
  kt.soft(panel(rs(80),rs(90),bk(1),at(0,1.2,0)));kt.soft(panel(rs(30),rs(30),bk(-1),at(0,1.2,0)));
  const seam=[];const q=(x,y)=>{const p=wd(y);seam.push(at(x*p,y,.17+.012))};for(let i=0;i<=14;i++)q(-IN,lerp(.12,1.95,i/14));for(let i=1;i<8;i++)q(-IN*Math.cos(i/8*PI),1.95+.11*Math.sin(i/8*PI));for(let i=14;i>=0;i--)q(IN,lerp(.12,1.95,i/14));kt.cord(cord(seam,.02));
  const D=1.12,sq=(x,z,n)=>[x,1.12+n+.07*z,.32+z],W=.86;
  const top=(u,v)=>{const rr=.2,E=rr*PI/2+.24,X=lerp(-(W-rr+E),W-rr+E,v),Y=lerp(-(D-rr+E),D-rr+E,u),w=wrap(X,Y,W,D,rr),a=Math.abs(w[0]/W),f=clamp(1+w[2]/rr),b=w[1]/D;let n=w[2]+f*(.17*g((a-.88)/.16)*(1-ease(seg(b,.5,1)))*ease(seg(b,-1,-.6))+.05*g((b-.75)/.25)-.05*(1-a)*g((b+.35)/.5));if(a<IN+.04&&b<.94)n-=.035*f*Math.pow(Math.abs(Math.cos((b+1)*PI*3.5)),8);n-=.05*f*g((a-IN-.06)/.035)*(1-ease(seg(b,.82,.95)));return[...sq(w[0],w[1],n),X,-Y]};
  kt.soft(panel(rs(70),rs(70),top,[0,1.0,.32]));const s2=[];const p2=(x,b)=>s2.push(sq(x*W,b*D,.008+.05*g((b-.75)/.25)));for(let i=0;i<=12;i++)p2(-.62,lerp(-.95,.8,i/12));for(let i=1;i<8;i++)p2(-.62*Math.cos(i/8*PI),.8+.12*Math.sin(i/8*PI));for(let i=12;i>=0;i--)p2(.62,lerp(-.95,.8,i/12));kt.cord(cord(s2,.02));
  /* headrest, base, rails, recliner covers */kt.cu(.47,.27,.3,.12,.03,(x,y,n)=>at(x,2.78+y,n+.02),22);[-.2,.2].forEach(x=>kt.hard(beam(at(x,2.2,0),at(x,2.7,0),.045,.045),steel));
  const base=st.rbox(1.62,.36,2.0,.16,blk,[0,.74,.3],kt.g);[-1,1].forEach(s=>{st.box(.1,.09,2.5,steel,[s*.6,.18,.25],kt.g);st.box(.14,.09,2.7,blk,[s*.6,.09,.25],kt.g);[-.55,1.05].forEach(z=>{const o=st.box(.07,.42,.16,blk,[s*.6,.4,z],kt.g)});const c=kt.hard(new T.CylinderGeometry(.33,.36,.09,30),blk,[s*.93,1.13,-.62]);c.rotation.z=PI/2;const h=kt.hard(new T.CylinderGeometry(.09,.09,.13,18),steel,[s*.96,1.13,-.62]);h.rotation.z=PI/2;const sk=st.rbox(.09,.3,1.5,.04,blk,[s*.87,.92,.2],kt.g)});
  return kt};
 const MK={chair:()=>settee(0),sofa:()=>settee(1.84),car},OB={},V={chair:{d:14.2,y:1.68,sx:1},sofa:{d:19.8,y:1.5,sx:2.1},car:{d:14.6,y:2.05,sx:.85}};
 const get=o=>OB[o]||(OB[o]=MK[o]());let cur=Q.o,yaw=.5,vy=0,drag=null,t0=-9,T0=0,sw=null,pop=1,want=.5;
 const show=o=>{get(o);cur=o;Object.keys(OB).forEach(i=>OB[i].g.visible=i===o);sh.scale.x=V[o].sx;pop=0;st.poke()};
 const wearIt=i=>{const f=FAB[i];if(sw!==null)done();if(calm){wear(A,f);trim(cA,f);st.poke();return}wear(B,f);trim(cB,f);sw=0;[A,cA].forEach(m=>{m.clippingPlanes=[pa];m.needsUpdate=true});pend=f};let pend=null;
 const done=()=>{wear(A,pend);trim(cA,pend);[A,cA].forEach(m=>{m.clippingPlanes=null;m.needsUpdate=true});Object.values(OB).forEach(k=>k.tw.forEach(t=>t.visible=false));sw=null};
 const cv=$('#try');cv.addEventListener('pointerdown',e=>{drag=[e.clientX,yaw];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;const n=drag[1]+(e.clientX-drag[0])*.008;vy=n-yaw;yaw=want=n;st.poke()});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>drag=null));
 get(cur).g.visible=true;
 st.frame((t,dt)=>{const v=V[cur],a=st.w/st.h;if(!drag){yaw+=vy;vy*=.93}if(sw!==null){sw=Math.min(1,sw+dt/1.05);const on=OB[cur];on.tw.forEach(x=>x.visible=true);/* the edge moves across the screen, whatever way the chair is turned */const R0=v.sx*1.6+1.1,x=lerp(-R0,R0,ease(sw)),c=Math.cos(yaw),s=Math.sin(yaw);pb.normal.set(-c,0,s);pb.constant=x;pa.normal.set(c,0,-s);pa.constant=-x;if(sw>=1)done()}
  pop=Math.min(1,pop+dt*1.8);if(calm)pop=1;OB[cur].g.position.y=(1-back(pop))*.5;const d=v.d*Math.max(1,(cur==='sofa'?1.12:.96)/a),ph=.2;st.C.position.set(Math.sin(yaw)*Math.cos(ph)*d,v.y+Math.sin(ph)*d,Math.cos(yaw)*Math.cos(ph)*d);st.C.lookAt(0,v.y,0);st.C.setViewOffset(st.w,st.h,0,-st.h*.035,st.w,st.h)});
 show(cur);return{show,wear:wearIt,st}})();

/* ================= the fan of samples ================= */
{const fan=$('#fan'),N=FAB.length;fan.innerHTML=FAB.map((f,i)=>`<button type="button" data-f="${i}" aria-label="${f.n}"><i style="background-color:${f.c}"></i></button>`).join('');const L=$$('button',fan);
 const info=()=>{const f=FAB[Q.f];$('#fi').innerHTML=`<h3>${f.n}<span>${K.money(YD(Q.f))} a yard, sample price</span></h3><dl><dt>Cats</dt><dd>${f.cats}</dd><dt>Spills</dt><dd>${f.spill}</dd><dt>Sun</dt><dd>${f.sun}</dd></dl>`;L.forEach((b,i)=>b.setAttribute('aria-pressed',i===Q.f))};
 const MX=small?60:66;K.pass(fan,p=>{const o=calm?1:out(seg(p,.1,.46));L.forEach((b,i)=>b.style.setProperty('--a',(-lerp(-MX,MX,i/(N-1))*o)+'deg'))});
 const paintAll=i=>{if(i>=N)return;const f=FAB[i];L[i].firstChild.style.backgroundImage=url(f);L[i].style.setProperty('--z',Math.round(f.z*(small?74:104))+'px');if(i===Q.f)dispatchEvent(new Event('cloth'));idle(()=>paintAll(i+1))};
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();idle(()=>paintAll(0))}},{rootMargin:'1600px'}).observe(fan);setTimeout(()=>idle(()=>paintAll(0)),3500);
 fan.onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.f=+b.dataset.f;Q.own=0;keep();info();SHOW&&SHOW.wear(Q.f);dispatchEvent(new Event('pick'))};info();
 const pb=$$('.piece button'),pm=()=>pb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===Q.o));let ob=['chair','sofa','car'].includes(Q.o)?Q.o:'chair';pb.forEach(b=>b.onclick=()=>{Q.o=b.dataset.o;Q.n=1;keep();pm();SHOW&&SHOW.show(Q.o);dispatchEvent(new Event('pick'))});pm();addEventListener('pick',pm)}

/* ================= laying the pieces out on 54 inches of cloth ================= */
const IT={chair:['Armchair',[['Seat',32,44],['Outside back',35,40],['Inside back',34,38],['Inside arm',26,35,2],['Outside arm',25,26,2],['Arm front',9,25,2],['Front rail',34,12],['Cord',54,11]],2],
sofa:['Sofa',[['Inside back',52,30,2],['Outside back',52,33,2],['Inside arm',26,35,2],['Outside arm',25,28,2],['Arm front',9,25,2],['Seat cushion',26,28,6],['Cushion sides',52,16],['Seat deck',52,26,2],['Front rail',52,10,2],['Cord',54,18]],4],
love:['Loveseat',[['Inside back',52,32],['Outside back',52,35],['Inside arm',26,35,2],['Outside arm',25,28,2],['Arm front',9,25,2],['Seat cushion',26,28,4],['Cushion sides',52,11],['Seat deck',52,26],['Front rail',52,10],['Cord',54,14]],4],
wing:['Wing chair',[['Outside back',35,44],['Inside back',30,42],['Seat',32,40],['Inside wing',22,24,2],['Outside wing',22,22,2],['Inside arm',26,30,2],['Outside arm',25,26,2],['Arm front',8,22,2],['Front rail',34,12],['Cord',54,14]],2],
dining:['Dining chair seat',[['Seat',25,25]],12],ottoman:['Ottoman',[['Top',30,30],['Long side',30,16,2],['Short side',22,16,2],['Cord',54,6]],4],car:['Car seat',[['Back panel',25,36],['Back bolster',10,34,2],['Back insert',22,34],['Seat insert',22,26],['Seat bolster',10,28,2],['Headrest',18,22],['Front edge',30,12]],4],boat:['Boat bench',[['Seat',52,26],['Backrest',52,24],['Ends',14,16,4],['Cord',54,6]],4]};
/* pattern repeat in inches, 0 for plain cloth */const RP=f=>({floral:18,plaid:13.5,tick:0,herring:0}[f.k]||0);
const lay=(o,n,f)=>{const P=[];IT[o][1].forEach(([t,w,l,q=1])=>{for(let i=0;i<q*n;i++)P.push({t,w,l})});P.sort((a,b)=>b.l-a.l||b.w-a.w);const R=[];for(const p of P){let r=R.find(r=>r.w+p.w<=54.01&&p.l<=r.l);if(!r){r={w:0,l:p.l,p:[]};R.push(r)}p.x=r.w;r.w+=p.w;r.p.push(p)}const rep=RP(f);let x=1.5;R.forEach(r=>{const s=(54-r.w)/(r.p.length+1);let y=0;r.p.forEach(p=>{y+=s;p.y=y;y+=p.w;p.at=x});const st=r.l+1.5;x+=rep?Math.ceil(st/rep)*rep:st});return{P,len:x+1,yd:Math.ceil((x+1)/18)/2}};
{const run=$('#run'),roll=$('#roll'),rule=$('#rule'),cut=$('#cut'),wide=()=>$('.table').clientWidth-2*parseFloat(getComputedStyle($('.table')).paddingLeft)-60;
 $('#items').innerHTML=Object.keys(IT).map(k=>`<button type="button" data-o="${k}">${IT[k][0]}</button>`).join('');
 const lum=c=>{const h=hx(c);return(h[0]*.3+h[1]*.59+h[2]*.11)/255};
 const shape=(p)=>{const {w,l,t}=p,X=p.at,Y=p.y,r=t.includes('Arm front')?w*.48:/back|Seat|wing|Head|bol/i.test(t)?Math.min(w,l)*.16:1,k=/Inside arm|Outside arm/.test(t)?w*.09:/back|wing/i.test(t)&&!/Back/.test(t)?w*.07:0;/* l runs along the cloth */return`M${X+r} ${Y+k}L${X+l-r} ${Y}Q${X+l} ${Y} ${X+l} ${Y+r}L${X+l} ${Y+w-r}Q${X+l} ${Y+w} ${X+l-r} ${Y+w}L${X+r} ${Y+w-k}Q${X} ${Y+w-k} ${X} ${Y+w-k-r}L${X} ${Y+k+r}Q${X} ${Y+k} ${X+r} ${Y+k}Z`};
 let first=1;const say=()=>{const f=FAB[Q.f],L=lay(Q.o,Q.n,f),W=wide(),s=Math.max(small?2.7:1.75,Math.min(W/(L.yd*36),small?4:5.6)),w=L.yd*36*s,h=54*s,pale=lum(f.c)>.5;
  run.style.width=w+'px';run.style.height=h+'px';roll.style.height=(h+18)+'px';run.style.setProperty('--k',pale?'#1c3f7a':'#fff');run.style.setProperty('--h',f.c+'cc');
  const bi=f.url||'';[run,roll].forEach(e=>{e.style.backgroundColor=f.c;e.style.backgroundImage=bi;e.style.backgroundSize=f.z*12*s+'px'});
  cut.setAttribute('width',w);cut.setAttribute('height',h);cut.setAttribute('viewBox',`0 0 ${L.yd*36} 54`);const px=small?12.5:14;
  cut.innerHTML=L.P.map((p,i)=>{const lp=p.l*s,wp=p.w*s,tw=p.t.length*px*.56,hor=tw<lp-10&&wp>px*1.2,ver=!hor&&tw<wp-8&&lp>px*1.3,fs=px/s,cx=p.at+p.l/2,cy=p.y+p.w/2;return`<path class="pc1" style="animation-delay:${Math.min(1.1,i*.05)}s" d="${shape(p)}"/>`+(hor||ver?`<text x="${cx}" y="${cy}" font-size="${fs}" stroke-width="${3.4/s}"${ver?` transform="rotate(-90 ${cx} ${cy})"`:''}>${p.t}</text>`:'')}).join('');
  rule.style.width=w+'px';rule.style.setProperty('--q',9*s+'px');const every=L.yd>30?5:L.yd>12?2:1;rule.innerHTML=Array.from({length:Math.floor(L.yd/every)+1},(_,i)=>i*every).filter(y=>y&&(L.yd-y)*36*s>-1).map(y=>`<b style="left:${y*36*s-2}px">${y} yd</b>`).join('');
  $('#cloth').setAttribute('aria-label',`${L.P.length} pieces on ${L.yd} yards of ${f.n.toLowerCase()}, 54 inches wide`);
  /* the ticket */const it=IT[Q.o],lab=K.rate(Q.o)*Q.n,fb=Q.own?0:L.yd*YD(Q.f),fo=Q.foam?K.rate('foam')*(Q.o==='sofa'?3:Q.o==='love'?2:1)*Q.n:0,tot=lab+fb+fo,extra=RP(f)?L.yd-lay(Q.o,Q.n,FAB[0]).yd:0;
  $('#lines').innerHTML=`<dt>${Q.own?`Your own fabric, ${L.yd} yards`:`${f.n}, ${L.yd} yards`}</dt><dd>${Q.own?'$0':K.money(fb)}</dd><dt>Labor</dt><dd>${K.money(lab)}</dd>${fo?`<dt>New foam</dt><dd>${K.money(fo)}</dd>`:''}`;$('#pr').textContent=K.money(tot);
  $('#why').textContent=extra>0?`The pattern has to line up across the seams. That takes ${extra===.5?'half a yard':extra+' yards'} more than a plain cloth.`:Q.o==='dining'&&Q.n<4?'Do all of them at once. Two seats fit side by side, so the second one costs almost no fabric.':'We buy the cloth to the half yard. Offcuts come home with you, for the arm that wears out first.';
  $('#fn').textContent=Q.own?'Your own':f.n;$('#cn').textContent=Q.n;$('#less').disabled=Q.n<2;$('#more').disabled=Q.n>=it[2];$('#foam').checked=!!Q.foam;$('#own').checked=!!Q.own;$$('#items button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===Q.o));
  Q.sum=`${Q.n>1?Q.n+' x ':''}${it[0]}, ${Q.own?'own fabric':f.n.toLowerCase()}, ${L.yd} yards${Q.foam?', new foam':''}`;Q.tot=tot;$('#ctx').innerHTML=`${Q.sum}. Sample price <b>${K.money(tot)}</b>. <a href="#yards">Change it</a>`;keep()};
 $('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.o=b.dataset.o;Q.n=Q.o==='dining'?6:1;say();if(['chair','sofa','car'].includes(Q.o)){SHOW&&SHOW.show(Q.o)}$$('.piece button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===Q.o))};
 $('#less').onclick=()=>{Q.n=Math.max(1,Q.n-1);say()};$('#more').onclick=()=>{Q.n=Math.min(IT[Q.o][2],Q.n+1);say()};$('#foam').onchange=e=>{Q.foam=e.target.checked?1:0;say()};$('#own').onchange=e=>{Q.own=e.target.checked?1:0;say()};
 addEventListener('pick',say);addEventListener('cloth',say);let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(say,200)});say()}

/* ================= worth it? ================= */
{const A=[['Lift one corner. Is it heavy?','Heavy means a hardwood frame. That is the part worth keeping.',2,-2],['Push the arm sideways. Does it move?','A little is fine, we can glue it. If it folds, that is different.',-1.4,1.4],['Reach under. Can you feel springs?','Springs can be tied again. A flat board with foam on it can’t.',1.4,-1],['Would you buy that shape again today?','Fabric changes. The shape doesn’t.',1.6,-1.8],['Would you miss it?','This one counts double. We don’t argue with it.',2.6,-1.4]],R=[];
 $('#qs').innerHTML=A.map((q,i)=>`<li><div><h3>${q[0]}</h3><p>${q[1]}</p></div><span class="an" role="group" aria-label="${q[0]}"><button type="button" data-q="${i}" data-v="2" aria-pressed="false">Yes</button><button type="button" data-q="${i}" data-v="3" aria-pressed="false">No</button></span></li>`).join('');
 const out3=()=>{const n=R.filter(x=>x).length,s=R.reduce((a,v,i)=>a+(v?A[i][v]:0),0),t=clamp((s+7.6)/16.6);$('#mk').style.left=(n?6+t*88:50)+'%';$('#say').innerHTML=!n?'Five answers and we tell you straight.':n<5?`${['','Four','Three','Two','One'][n]} more.`:t>.66?`Keep it.<p>A chair like that is hard to buy new at any price. Pick a fabric you will still like in ten years.</p>`:t>.4?`Could go either way.<p>Send a photo and we will tell you what we would do if it was ours. Sometimes a new cushion and one patch is enough.</p>`:`Honestly? Let it go.<p>You would pay more for our work than the chair can give back. Spend it on a better frame, then come and see us in fifteen years.</p>`};
 $('#qs').onclick=e=>{const b=e.target.closest('button');if(!b)return;R[+b.dataset.q]=+b.dataset.v;$$('button',b.parentNode).forEach(x=>x.setAttribute('aria-pressed',x===b));out3()};out3()}

/* ================= the thread ================= */
{const sec=$('#weeks'),sv=$('#thread'),gp=$('.g',sv),sp=$('.s',sv),nd=$('#needle');let L=0;const cl=document.createElementNS('http://www.w3.org/2000/svg','mask');
 const route=()=>{const b=sec.getBoundingClientRect(),W=b.width,H=b.height,pt=[];if(!b.height)return;const mob=innerWidth<=760;if(mob){let y=-10,i=0;pt.push([26,y]);while(y<H-60){y+=130;i++;pt.push([26+(i&1?9:-9),y])}}
  else{pt.push([parseFloat(getComputedStyle(sec).paddingLeft)*.46,-20]);$$('.st:not(.h)',sec).forEach(e=>{const r=e.getBoundingClientRect(),x=r.left-b.left,y=r.top-b.top,l=x+r.width/2<W/2;if(e.tagName==='FIGURE')pt.push([l?x+r.width+34:x-34,y+r.height*.5]);else pt.push([x-34,y-22],[x-34,y+r.height*.7])});pt.push([W*.93,H-40]);}
  let d='M'+pt[0];for(let i=0;i<pt.length-1;i++){const p0=pt[i-1]||pt[i],p1=pt[i],p2=pt[i+1],p3=pt[i+2]||p2,t=.17;d+=`C${p1[0]+(p2[0]-p0[0])*t} ${p1[1]+(p2[1]-p0[1])*t} ${p2[0]-(p3[0]-p1[0])*t} ${p2[1]-(p3[1]-p1[1])*t} ${p2[0]} ${p2[1]}`}
  gp.setAttribute('d',d);sp.setAttribute('d',d);L=sp.getTotalLength();
  /* stitches: a dashed line that grows, so the dash list is cut at the needle */st(P2)};
 let P2=0;const D=13,Gp=8,st=p=>{P2=p;if(!L)return;const n=L*p,k=Math.floor(n/(D+Gp)),re=n-k*(D+Gp);if(calm){sp.setAttribute('stroke-dasharray',`${D} ${Gp}`);return}sp.setAttribute('stroke-dasharray',(k?`${D} ${Gp} `.repeat(k):'')+`${Math.min(D,re).toFixed(1)} ${L+50}`);const a=sp.getPointAtLength(n),b=sp.getPointAtLength(Math.min(L,n+6)),an=Math.atan2(b.y-a.y,b.x-a.x)||0;nd.style.transform=`translate(${a.x+120*Math.cos(an)}px,${a.y+120*Math.sin(an)}px) rotate(${an}rad)`;nd.style.opacity=p>.995||p<.004?0:1};
 K.pass(sec,p=>st(clamp((p-.14)/.66)));new ResizeObserver(route).observe(sec);addEventListener('load',route)}

/* ================= photo with spots ================= */
{const pic=$('#pic'),box=$('#pins'),im=$('#im');const S0=[[.47,.6],[.72,.55]];let S=[...S0],mine=0;const say=()=>{box.innerHTML=S.map((p,i)=>`<b style="left:${p[0]*100}%;top:${p[1]*100}%">${i+1}</b>`).join('');$('#pn').textContent=`${S.length?S.length+(S.length===1?' spot':' spots')+' marked':'Tap the photo to mark a spot'}. ${mine?'Your photo stays in this browser.':'This is a sample photo.'}`;$('#undo').disabled=!S.length;Q.spots=S.length;Q.mine=mine};
 pic.onclick=e=>{const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x<0||y<0||x>1||y>1||S.length>8)return;S.push([x,y]);say()};$('#undo').onclick=()=>{S.pop();say()};
 $('#up').onchange=e=>{const f=e.target.files[0];if(!f||!/^image\//.test(f.type))return;const u=URL.createObjectURL(f);im.onload=()=>URL.revokeObjectURL(u);im.onerror=()=>{mine=0;im.onerror=null;im.src='img/chair.webp';im.className='smp';S=[...S0];say();$('#pn').textContent='That file would not open as a photo. Try a JPG.'};im.removeAttribute('width');im.removeAttribute('height');im.className='';im.alt='Your photo';im.src=u;mine=1;S=[];say()};say();
 K.form('#f',()=>({job:Q.sum,price:K.money(Q.tot),photo:`${Q.mine?'Own photo':'Sample photo'}, ${Q.spots} marked`}))}
})();
