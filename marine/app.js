/* Your Boat Repair Company: a boat, a travel lift and an outboard, all drawn in code */
(()=>{const {$,$$,seg,ease,out,back,lerp,rnd,clamp,small,calm}=K,T=window.THREE;
const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

/* ---------- hull lines (1 unit = 1 metre, bow at +x, waterline near y=.47) ---------- */
const X0=-3.7,LK=6.35,LC=6.95,LS=7.6,WL=.5;
const bs=t=>1.3*Math.pow(Math.max(0,1-t*t*t),.6)*(.92+.08*Math.sin(Math.min(t/.45,1)*Math.PI/2));
const bc=t=>1.1*Math.pow(Math.max(0,1-Math.pow(t,2.3)),.9);
const yk=t=>.42*Math.pow(t,6),yc=t=>.36+.6*Math.pow(t,2.4),ys=t=>1.06+.42*Math.pow(t,1.7);
/* s 0..1 keel to chine, 1..2 chine to sheer */
const hull=(t,s,o=0)=>{if(s<=1){const z=bc(t)*s,y=lerp(yk(t),yc(t),s)+.05*Math.sin(Math.PI*s)*t;return[X0+t*lerp(LK,LC,s),y-o,z]}
 const v=s-1,c=bc(t)+.055*(1-Math.pow(t,5)),z=lerp(c,bs(t),Math.pow(v,1+1.2*t*t));return[X0+t*lerp(LC,LS,v),lerp(yc(t),ys(t),v),z+o]};
/* plan of the gunwale, pushed in by w */
const plan=(w,n=60)=>{const P=[];for(let i=0;i<=n;i++){const t=1-Math.pow(1-i/n,2);P.push([X0+t*LS,bs(t),ys(t)])}
 return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;let x=p[0]+dz/l*w,z=p[1]-dx/l*w;if(z<0||(i>n-6&&z<.02)){z=0;x=Math.min(x,X0+LS-w)}return[x,z,p[2]]})};

/* half width of the hull at a given x and height, so nothing inside pokes through the flare */
const beam=(x,y)=>{let v=.5,t=.5;for(let i=0;i<9;i++){t=clamp((x-X0)/lerp(LC,LS,clamp(v)),0,.999);v=(y-yc(t))/(ys(t)-yc(t))}return v>=0?hull(t,1+Math.min(1,v))[2]:bc(t)*Math.max(0,(y-yk(t))/(yc(t)-yk(t)))};
const grid=(nu,nv,f,flip)=>{const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;flip?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
const join=L=>{const p=[],n=[],u=[],x=[];let o=0;for(let g of L){const q=g.index?g:g,P=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv;for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));u.push(U?U.getX(i):0,U?U.getY(i):0)}if(q.index)for(let i=0;i<q.index.count;i++)x.push(q.index.getX(i)+o);else for(let i=0;i<P.count;i++)x.push(i+o);o+=P.count}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(x);return g};
const put=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));m.setPosition(x,y,z);return g.applyMatrix4(m)};
const V=p=>new T.Vector3(...p),tube=(P,r,n=40,s=8,c=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(V),c,'catmullrom',.4),n,r,s,c);
const rod=(a,b,r,s=8)=>{const A=V(a),B=V(b),g=new T.CylinderGeometry(r,r,A.distanceTo(B),s);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const c=A.add(B).multiplyScalar(.5);return g.translate(c.x,c.y,c.z)};
/* flat outline in plan (x,z), given thickness, soft edge */
const slab=(pts,h,y,b=.03)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,y+b,0);return g};
const rrect=(w,d,r,cx=0,cz=0,n=6)=>{const P=[];[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([a,b,k])=>{for(let i=0;i<=n;i++){const q=(k+i/n)*Math.PI/2;P.push([cx+a*(w/2-r)+Math.cos(q)*r,cz+b*(d/2-r)+Math.sin(q)*r])}});return P};
/* side outline (x,y) pulled across z */
const prof=(pts,d,b=.02)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2});g.translate(0,0,-d/2+b);return g};
/* stacked rounded slices: [y,cx,a,b,exp] */
const slices=(L,n=44,sm=5)=>{const S=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<L.length-1;i++)for(let k=0;k<sm;k++){const g=j=>L[clamp(j,0,L.length-1)];S.push(g(i).map((_,q)=>cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],k/sm)))}S.push(L[L.length-1]);
 const pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);const pt=(l,u)=>{const a=u*Math.PI*2,e=2/l[4];return[l[1]+pw(Math.cos(a),e)*l[2],l[0],pw(Math.sin(a),e)*l[3]]};
 const m=S.length-1,body=grid(n,m,(u,v)=>pt(S[Math.round(v*m)],u),false);const cap=(l,up)=>{const p=[l[1],l[0],0],ix=[],nn=[0,up?1:-1,0],uv=[.5,.5];for(let i=0;i<=n;i++){p.push(...pt(l,i/n));nn.push(0,up?1:-1,0);uv.push(.5,.5)}for(let i=1;i<=n;i++)up?ix.push(0,i+1,i):ix.push(0,i,i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
 return join([body,cap(S[0],false),cap(S[m],true)])};

const NOISE=`float h3(vec3 p){p=fract(p*.3183+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.3+7.)*.3+ns(p*5.1+3.)*.15;}`;

/* ---------- the boat ---------- */
const INK='#17323f',MAG='#a3286f',NAVY='#1d4a60';
function makeBoat(st,par,o={}){const {mat}=st,B=st.group([0,0,0],par),R={g:B};
 const add=(g,m,p=B)=>{const q=st.mesh(g,m,[0,0,0],p);return q};
 const U=R.U={uF:{value:-9},uW:{value:0},cT:{value:new T.Color(NAVY)},cB:{value:new T.Color(MAG)},cS:{value:new T.Color('#f6efdc')}};
 const hm=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.2,clearcoat:.9,clearcoatRoughness:.12,side:T.DoubleSide});
 hm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader='varying vec3 vP;uniform float uF,uW;uniform vec3 cT,cB,cS;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float wl=${WL.toFixed(2)}+.07*smoothstep(.5,3.6,vP.x),aw=fwidth(vP.y)+.001;float n1=fb(vP*vec3(2.6,3.4,2.6)),n2=fb(vP*11.);
  float sB=smoothstep(wl-aw,wl+aw,vP.y),sT=smoothstep(wl+.075-aw,wl+.075+aw,vP.y);
  float ed=uF+(n1-.5)*.55,dirt=smoothstep(ed+.05,ed-.05,vP.x);
  vec3 clean=mix(mix(cB,cS,sB),cT,sT);
  vec3 slime=mix(vec3(.055,.062,.02),vec3(.2,.18,.075),n2);float gr=clamp(smoothstep(.3,.56,n1)+.45*smoothstep(.15,.48,vP.y),0.,1.);
  vec3 dB=mix(cB*.5+vec3(.1,.075,.05),slime,gr);dB=mix(dB,vec3(.52,.5,.42),smoothstep(.74,.8,ns(vP*24.))*.8);
  float st=fb(vec3(vP.x*8.,vP.y*.7,1.)),low=1.-smoothstep(wl,wl+.42,vP.y);
  vec3 dT=mix(cT,vec3(.36,.42,.43),.5+.2*n1);dT=mix(dT,vec3(.3,.23,.1),smoothstep(.42,.7,st)*.75*low+low*.25);
  vec3 dS=mix(cS*.7,vec3(.2,.17,.07),.55);
  vec3 dirty=mix(mix(dB,dS,sB),dT,sT);diffuseColor.rgb=mix(clean,dirty,dirt);
  float foam=uW*smoothstep(.34,0.,abs(vP.x-ed-.06))*(.35+.75*n2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.97,.98),clamp(foam,0.,.92));`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.42,roughnessFactor,sB),.96,max(dirt,foam*.6));')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-dirt)*mix(.25,1.,sB);')};
 const nt=small?64:96,tt=u=>1-Math.pow(1-u,1.8),H=[];
 for(const s of[1,-1]){const m=(q)=>[q[0],q[1],q[2]*s];
  H.push(grid(nt,14,(u,v)=>m(hull(tt(u),v)),s<0));
  H.push(grid(nt,1,(u,v)=>{const t=tt(u),a=hull(t,1),b=hull(t,1.0001);return m(v?b:a)},s<0));
  H.push(grid(nt,14,(u,v)=>m(hull(tt(u),1.0001+v*.9999)),s<0));
  /* lifting strakes */
  for(const k of[.36,.7]){const e=k<.5?.7:.8,w=.075;H.push(grid(50,2,(u,v)=>{const t=.01+u*e,f=Math.min(1,(1-u)*7),a=hull(t,k),b=hull(t,k+w);return m(v===0?a:v===.5?[b[0],lerp(b[1],a[1]-.012,f),b[2]]:b)},s<0))}}
 /* transom */
 const ts=new T.Shape();const TP=[];for(let i=0;i<=10;i++)TP.push(hull(0,i/10));for(let i=0;i<=8;i++)TP.push(hull(0,1.0001+i/8*.9999));TP.forEach((p,i)=>i?ts.lineTo(p[2],p[1]):ts.moveTo(p[2],p[1]));[...TP].reverse().forEach(p=>ts.lineTo(-p[2],p[1]));
 const tg=new T.ShapeGeometry(ts);tg.rotateY(-Math.PI/2);tg.translate(X0,0,0);H.push(tg);
 R.hull=add(join(H),hm);
 /* gunwale cap, liner, decks */
 const gel=mat('#f7f3e8',.32),dk=mat('#e6decb',.75),steel=mat('#dfe5e8',.18,.95),blk=mat('#1c2226',.55),cush=mat('#eadfc6',.7),nav=mat(INK,.6);
 const P0=plan(-.012),P1=plan(.2),n=60,C=[],at=(P,u)=>{const f=clamp(u)*n,i=Math.min(n-1,Math.floor(f));return mix3(P[i],P[i+1],f-i)};
 for(const s of[1,-1]){C.push(grid(80,4,(u,v)=>{const a=at(P0,u),b=at(P1,u);return[lerp(a[0],b[0],v),lerp(a[2],b[2],v)+.035*Math.sin(Math.PI*Math.min(1,v*1.05+.0)),lerp(a[1],b[1],v)*s]},s<0));
  C.push(grid(80,4,(u,v)=>{const b=at(P1,u),y=lerp(b[2],b[0]>1.15?.95:.6,v),q=Math.max(0,Math.min(b[1]-.05*v,beam(b[0]+.05,y)-.07));return[b[0]-(b[1]<.01?.05*v:0),y,q*s]},s<0))}
 C.push(st.boxG?0:put(new T.BoxGeometry(.42,.09,2.32),X0+.24,1.035,0));C.push(put(new T.BoxGeometry(.4,.5,2.2),X0+.25,.8,0));
 const gm=new T.MeshStandardMaterial({color:'#f7f3e8',roughness:.32,side:T.DoubleSide});add(join(C),gm);
 const teak=K.tex(512,512,(c,w,h)=>{c.fillStyle='#c2a47c';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=['#c4a780','#bd9f76','#c8ac86','#b99a70'][i%4];c.fillRect(0,i*64,w,60);c.fillStyle='rgba(90,60,30,.10)';for(let k=0;k<9;k++)c.fillRect(rnd(0,w),i*64+rnd(0,58),rnd(60,300),1.4)}c.fillStyle='#4a3a2a';for(let i=0;i<8;i++)c.fillRect(0,i*64+59,w,5)},[1,1]);
 const deckG=(x0,x1,y,w=.06)=>{const e=[];const I=P1.filter(p=>p[0]>=x0&&p[0]<=x1);const nn=I.length-1;return grid(nn,2,(u,v)=>{const p=I[Math.round(u*nn)],z=Math.max(0,Math.min(p[1]-w,beam(p[0]+.03,y)-.05));return[p[0],y,lerp(z,-z,v)]},true)};
 const tm=new T.MeshStandardMaterial({map:teak,roughness:.8,side:T.DoubleSide});const sole=deckG(X0+.3,1.3,.62),bowd=deckG(1.25,3.7,.98);for(const g of[sole,bowd]){const P=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i)*.8,P.getZ(i)*1.7)}add(join([sole,bowd]),tm);
 add(put(new T.BoxGeometry(.05,.36,2*beam(1.3,.62)-.1),1.27,.8,0),gel);
 /* rub rail and bow rail */
 const all=(w,y,a=0,b=1,k=26)=>{const Q=plan(w),L=[],R2=[];for(let i=0;i<=k;i++){const p=at(Q,lerp(a,b,i/k));L.push([p[0],p[2]+y,p[1]]);R2.push([p[0],p[2]+y,-p[1]])}return[...L,...R2.reverse().slice(1)]};
 add(tube(all(-.018,-.045),.034,160,7),blk);add(tube(all(-.05,-.045),.011,160,5),steel);
 const br=all(.13,.3,.62,1,12);add(tube([[br[0][0]-.16,br[0][1]-.27,br[0][2]],...br,[br[br.length-1][0]-.16,br[br.length-1][1]-.27,br[br.length-1][2]]],.017,90,7),steel);
 const stn=[];[2,5,8,11].forEach(i=>{for(const q of[br[i],br[br.length-1-i]])stn.push(rod(q,[q[0],q[1]-.28,q[2]],.012,6))});add(join(stn),steel);
 /* cleats */
 const cl=[];for(const [u,w] of[[.03,.1],[.45,.1],[.72,.1]]){const p=at(plan(w),u);for(const s of[1,-1]){cl.push(put(new T.CapsuleGeometry(.014,.15,3,8),p[0],p[2]+.085,p[1]*s,0,0,Math.PI/2));for(const d of[-.035,.035])cl.push(put(new T.CylinderGeometry(.012,.016,.06,8),p[0]+d,p[2]+.055,p[1]*s))}}add(join(cl),steel);
 /* bow cushions */
 const I2=plan(.27),I3=plan(.68),cu=[];for(const s of[1,-1]){const a=I2.filter(p=>p[0]>1.45&&p[0]<3.55),b=I3.filter(p=>p[0]>1.45&&p[0]<3.2);const pts=[...a.map(p=>[p[0],Math.max(.03,p[1])*s]),...b.reverse().map(p=>[p[0],Math.max(.03,p[1])*s])];cu.push(slab(s>0?pts:pts.reverse(),.11,.99,.028))}add(join(cu),cush);
 /* console, seat in front, windshield */
 add(prof([[-.42,.62],[-.42,1.36],[-.3,1.52],[.06,1.62],[.34,1.58],[.52,1.02],[.56,.62]],.92,.035),gel);
 add(slab(rrect(.42,.74,.09,.8,0),.36,.62,.03),gel);add(slab(rrect(.44,.76,.1,.8,0),.1,.98,.035),cush);const bk=add(slab(rrect(.09,.68,.04),.42,0,.03),cush);bk.position.set(.565,1.06,0);bk.rotation.z=.2;
 const ws=new T.MeshPhysicalMaterial({color:'#2a4652',roughness:.05,transparent:true,opacity:.5,side:T.DoubleSide,clearcoat:1});
 const w1=grid(26,5,(u,v)=>{const a=lerp(-1.22,1.22,u),k=lerp(1,.9,v);return[-.1+Math.cos(a)*.48*k-.12*v+(.03),1.56+v*.52-.05*Math.abs(a)*v,Math.sin(a)*.47*k]});const wsm=add(w1,ws);wsm.castShadow=false;
 const dash=K.tex(512,256,(c,w,h)=>{c.fillStyle='#14191c';c.fillRect(0,0,w,h);const scr=(x,W)=>{c.fillStyle='#bfdce6';c.fillRect(x,30,W,170);c.fillStyle='#f2e9cc';c.beginPath();c.moveTo(x,30);c.lineTo(x+W*.5,30);c.quadraticCurveTo(x+W*.28,100,x+W*.36,200);c.lineTo(x,200);c.fill();c.strokeStyle='#5f93a8';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+W*(.5+i*.13),30);c.quadraticCurveTo(x+W*(.28+i*.15),100,x+W*(.36+i*.14),200);c.stroke()}c.strokeStyle='#a3286f';c.lineWidth=4;c.setLineDash([10,7]);c.beginPath();c.moveTo(x+W*.45,190);c.lineTo(x+W*.75,50);c.stroke();c.setLineDash([])};scr(24,216);scr(262,150);c.fillStyle='#2f383d';for(let i=0;i<10;i++){c.beginPath();c.arc(440+(i%2)*36,48+(i>>1)*36,11,0,7);c.fill()}},null);
 const ds=add(new T.PlaneGeometry(.78,.36),new T.MeshStandardMaterial({map:dash,roughness:.3,emissive:0xffffff,emissiveMap:dash,emissiveIntensity:.25}));ds.position.set(-.375,1.475,0);ds.rotation.set(0,-Math.PI/2,0);ds.rotateX(-.72);
 const wh=st.group([-.5,1.32,-.12],B);wh.rotation.z=.5;add(put(new T.TorusGeometry(.17,.016,8,30),0,0,0,0,Math.PI/2),blk,wh);add(join([0,1,2].map(i=>rod([0,0,0],[0,Math.cos(i*2.1)*.165,Math.sin(i*2.1)*.165],.01,6)).concat([put(new T.CylinderGeometry(.035,.035,.03,14),0,0,0,0,0,Math.PI/2),rod([0,0,0],[.1,0,0],.018,8)])),steel,wh);
 add(join([rod([-.44,1.36,.26],[-.54,1.5,.26],.012),put(new T.SphereGeometry(.026,12,8),-.545,1.51,.26),put(new T.BoxGeometry(.05,.12,.09),-.43,1.34,.26)]),blk);
 /* leaning post */
 add(slab(rrect(.46,.98,.12,-1.12,0),.17,1.2,.05),cush);add(slab(rrect(.1,.94,.05,-1.42,0),.3,1.4,.04),cush);add(slab(rrect(.42,.86,.05,-1.12,0),.36,.63,.03),nav);
 add(join([[-.94,.42],[-1.3,.42],[-.94,-.42],[-1.3,-.42]].map(p=>rod([p[0],.62,p[1]],[p[0],1.22,p[1]],.022)).concat([rod([-1.42,1.25,.42],[-1.44,1.5,.42],.018),rod([-1.42,1.25,-.42],[-1.44,1.5,-.42],.018)])),steel);
 add(slab(rrect(.36,1.5,.1,X0+.62,0),.1,.98,.035),cush);add(slab(rrect(.32,1.44,.05,X0+.62,0),.36,.62,.02),gel);
 /* T-top */
 const top=R.top=st.group([0,0,0],B),leg=[];for(const s of[1,-1]){leg.push(tube([[-.62,.62,.56*s],[-.6,1.5,.57*s],[-.66,2.2,.62*s],[-.95,2.68,.68*s]],.024,24),tube([[.2,.62,.52*s],[.16,1.5,.54*s],[.2,2.2,.6*s],[.5,2.68,.68*s]],.024,24),rod([-.61,1.62,.575*s],[.17,1.62,.545*s],.017),rod([-.66,2.2,.62*s],[.2,2.2,.6*s],.017),rod([-1.2,2.69,.68*s],[.95,2.69,.68*s],.02))}leg.push(rod([-.95,2.69,-.68],[-.95,2.69,.68],.018),rod([.5,2.69,-.68],[.5,2.69,.68],.018));add(join(leg),steel,top);
 add(slab(rrect(2.35,1.72,.24,-.12,0,9),.085,2.71,.036),gel,top);add(slab(rrect(2.15,1.52,.18,-.12,0,9),.02,2.695,0),nav,top);
 const rh=[];for(let i=0;i<5;i++)rh.push(put(new T.CylinderGeometry(.026,.022,.3,10),-1.33,2.83,-.6+i*.3,0,0,.42));add(join(rh),steel,top);
 add(join([put(new T.CylinderGeometry(.2,.22,.13,28),.3,2.86,0),put(new T.SphereGeometry(.2,28,10,0,7,0,1.57).scale(1,.35,1),.3,2.925,0)]),gel,top);
 add(join([rod([-.5,2.79,.62],[-.95,4.35,.66],.009,5),rod([-.5,2.79,-.62],[-.95,4.0,-.66],.009,5)]),mat('#f4f4f0',.5),top);add(join([rod([-.2,2.79,0],[-.2,3.02,0],.012),put(new T.SphereGeometry(.03,10,8),-.2,3.04,0)]),steel,top);
 /* name on the side */
 const nm=K.tex(1024,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f6efdc';c.font='italic 600 178px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Patience',w/2,h/2)},null),nmat=new T.MeshStandardMaterial({map:nm,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
 for(const s of[1,-1]){const g=grid(24,4,(u,v)=>{const q=hull(lerp(.07,.3,s>0?u:1-u),lerp(1.36,1.92,v),.006);return[q[0],q[1],q[2]*s]},s<0),uv=g.attributes.uv;add(g,nmat).castShadow=false}
 /* growth under the waterline: falls off as the water jet passes */
 if(o.dirt){const N=small?260:620,bg=new T.ConeGeometry(.03,.034,6,1,true);bg.translate(0,.014,0);const bm=new T.InstancedMesh(bg,mat('#cfc7ae',.95),N),wd=new T.InstancedMesh(new T.ConeGeometry(.022,.34,4).translate(0,-.17,0),mat('#4d5a2a',.95),small?70:150);B.add(bm,wd);bm.frustumCulled=wd.frustumCulled=false;bm.castShadow=wd.castShadow=true;
  const mk=(k)=>{const t=Math.pow(rnd(0,1),1.1)*.9,s=rnd()<.5?1:-1,v=k?rnd(0,.1):rnd(.04,1.02),p=hull(t,Math.min(1,v)),q=hull(t+.01,Math.min(1,v)),r=hull(t,Math.min(1,v)-.03);const a=V(q).sub(V(p)),b=V(r).sub(V(p)),nn=a.cross(b).normalize();if(nn.y>0)nn.negate();nn.z*=s;return{p:[p[0],p[1],p[2]*s],n:nn,s:rnd(.45,1.35),r:rnd(0,6),x:p[0]+rnd(-.2,.2)}};
  const A=[...Array(N)].map(()=>mk(0)),W=[...Array(wd.count)].map(()=>mk(1)),ob=new T.Object3D(),up=new T.Vector3(0,1,0);
  R.grow=f=>{const go=(L,m,w)=>{L.forEach((a,i)=>{const k=clamp((a.x-f)/.9);ob.position.set(a.p[0],a.p[1]-k*k*2.2,a.p[2]*(1+k*.3));if(w){ob.rotation.set(Math.sin(a.r)*.3,a.r,.35+Math.cos(a.r)*.2+k*2)}else{ob.quaternion.setFromUnitVectors(up,a.n);ob.rotateY(a.r)}ob.scale.setScalar(k>=1?.0001:a.s*(1-k*.6));ob.updateMatrix();m.setMatrixAt(i,ob.matrix)});m.instanceMatrix.needsUpdate=true};go(A,bm);go(W,wd,1)};R.grow(9)}
 R.eng=makeEngine(st,B);return R}

/* ---------- the outboard, in pieces ---------- */
function makeEngine(st,par){const {mat}=st,E=st.group([X0-.46,1.12,0],par),P={},pc=(k,y,m)=>P[k]=st.group([0,0,0],E);
 const add=(g,m,p)=>st.mesh(g,m,[0,0,0],p),dark=new T.MeshPhysicalMaterial({color:'#232b30',roughness:.28,clearcoat:.8,clearcoatRoughness:.15}),leg=mat('#2b353b',.42,.2),alu=mat('#c3cacd',.36,.85),al2=mat('#9ba5aa',.45,.8),steel=mat('#e3e8ea',.14,1),blk=mat('#15191b',.6),mag=mat(MAG,.5),cu=mat('#c98a4a',.35,.9),crm=mat('#efe6cf',.55);
 /* cowling */
 const CL=[[.06,0,.37,.255,3.4],[.16,0,.385,.268,3.2],[.4,-.005,.385,.268,3],[.6,.0,.365,.252,2.8],[.72,.025,.318,.215,2.6],[.79,.05,.24,.16,2.4],[.82,.065,.13,.085,2.2]];
 const skin=K.tex(2048,1024,(c,w,h)=>{c.fillStyle='#263036';c.fillRect(0,0,w,h);for(const x of[.25,.75]){const X=x*w,f=x<.5?1:1;c.save();c.translate(X,0);if(x>.5)c.scale(1,1);c.fillStyle='#a3286f';c.beginPath();c.moveTo(-300,h*.70);c.lineTo(300,h*.60);c.lineTo(300,h*.665);c.lineTo(-300,h*.765);c.fill();c.fillStyle='#f2e9cc';c.beginPath();c.moveTo(-300,h*.785);c.lineTo(300,h*.685);c.lineTo(300,h*.70);c.lineTo(-300,h*.80);c.fill();c.fillStyle='#f2e9cc';c.font='800 150px Chivo,Arial,sans-serif';c.textAlign='center';c.save();c.scale(1,1);c.fillText('200',0,h*.52);c.restore();c.restore()}},null);
 const cow=pc('cowl');const cg=slices(CL,64,6),cuv=cg.attributes.uv;for(let i=0;i<cuv.count;i++)cuv.setXY(i,1-cuv.getX(i),cuv.getY(i));
 add(cg,new T.MeshPhysicalMaterial({map:skin,roughness:.26,clearcoat:.8,clearcoatRoughness:.14}),cow);add(prof([[-.3,.66],[-.16,.755],[-.1,.755],[-.33,.62]],.24,.01),blk,cow);
 /* apron and tray */
 const tray=pc('tray');add(slices([[-.16,.02,.24,.17,2.6],[-.08,.01,.33,.225,3],[.0,0,.37,.255,3.4],[.055,0,.372,.257,3.4]],64,4),dark,tray);
 /* powerhead */
 const ph=pc('head');add(slab(rrect(.3,.32,.05,.1,0),.44,.07,.025),alu,ph);
 for(const s of[1,-1]){const b=st.group([.0,.28,.07*s],ph);b.rotation.y=s*.5;add(put(new T.BoxGeometry(.24,.4,.17),-.1,0,0),al2,b);for(let i=0;i<6;i++)add(put(new T.BoxGeometry(.02,.4,.185),-.02-i*.034,0,0),alu,b);
  /* runners */for(let i=0;i<3;i++)add(tube([[.18,.14+i*.13,.13*s],[.1,.15+i*.13,.235*s],[-.05,.15+i*.13,.235*s],[-.13,.15+i*.13,.17*s]],.026,14,8),blk,ph)}
 add(slab(rrect(.14,.3,.05,.27,0),.4,.09,.03),blk,ph);add(put(new T.CylinderGeometry(.055,.055,.14,20),.2,.2,-.21),crm,ph);add(put(new T.CylinderGeometry(.05,.05,.11,18),.2,.42,.2,0,0,0),cu,ph);add(put(new T.BoxGeometry(.05,.16,.12),.12,.34,-.23),blk,ph);
 /* flywheel */
 const fw=pc('fly');add(put(new T.CylinderGeometry(.165,.165,.05,48),.03,.57,0),steel,fw);add(put(new T.CylinderGeometry(.075,.09,.05,24),.03,.61,0),al2,fw);add(put(new T.CylinderGeometry(.02,.02,.14,12),.03,.58,0),steel,fw);const tth=[];for(let i=0;i<48;i++)tth.push(put(new T.BoxGeometry(.012,.028,.012),.03+Math.cos(i*Math.PI/24)*.17,.557,Math.sin(i*Math.PI/24)*.17,0,-i*Math.PI/24));add(join(tth),al2,fw);
 /* heads with plugs */
 const hd=pc('plugs');R0(hd);function R0(g){for(const s of[1,-1]){const b=st.group([.0,.28,.07*s],g);b.rotation.y=s*.5;add(slab(rrect(.06,.17,.02,-.265,0),.4,-.2,.015),mag,b);for(let i=0;i<3;i++){const y=-.13+i*.13;add(join([rod([-.3,y,0],[-.35,y,0],.017,10),rod([-.35,y,0],[-.37,y,0],.026,6)]),steel,b);add(rod([-.37,y,0],[-.42,y,0],.015,10),crm,b);add(rod([-.42,y,0],[-.44,y,0],.011,8),steel,b)}}}
 /* bracket and midsection */
 const mid=pc('mid');add(slices([[-.78,.0,.17,.07,2.3],[-.6,.0,.165,.075,2.3],[-.35,.02,.18,.1,2.4],[-.14,.02,.2,.15,2.6]],48,4),leg,mid);add(prof([[.18,-.1],[.44,-.02],[.46,-.02],[.46,-.52],[.4,-.58],[.2,-.46]],.24,.02),leg,mid);add(prof([[.36,.0],[.5,.0],[.5,-.05],[.46,-.05],[.46,-.5],[.36,-.5]],.34,.015),leg,mid);add(rod([.24,-.06,-.19],[.24,-.06,.19],.03,14),steel,mid);
 const bolts=[];for(const z of[.12,-.12])for(const y of[-.12,-.4])bolts.push(put(new T.CylinderGeometry(.02,.02,.02,6),.35,y,z,0,0,Math.PI/2));add(join(bolts),steel,mid);
 /* driveshaft and impeller */
 const sh=pc('shaft');add(rod([.0,-1.2,0],[.0,-.3,0],.018,12),steel,sh);
 const im=pc('imp');add(put(new T.CylinderGeometry(.04,.04,.07,18),0,-.79,0),cu,im);const vn=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;vn.push(tube([[Math.cos(a)*.035,-.79,Math.sin(a)*.035],[Math.cos(a+.12)*.09,-.79,Math.sin(a+.12)*.09],[Math.cos(a+.42)*.125,-.79,Math.sin(a+.42)*.125]],.013,8,6).scale(1,1,1));const g=grid(8,1,(u,v)=>{const r=.035+u*.095,b=a+u*u*.5;return[Math.cos(b)*r,-.825+v*.07,Math.sin(b)*r]});vn.push(g)}add(join(vn),new T.MeshStandardMaterial({color:MAG,roughness:.55,side:T.DoubleSide}),im);
 /* gearcase */
 const gc=pc('gear');const strut=slices([[-1.28,-.02,.2,.05,2.1],[-1.12,-.0,.2,.052,2.1],[-.98,.0,.18,.058,2.2],[-.8,.0,.172,.072,2.3]],44,4);add(strut,leg,gc);
 add(slab([[-.34,.0],[-.3,.12],[-.12,.15],[.16,.1],[.25,0],[.16,-.1],[-.12,-.15],[-.3,-.12]],.03,-1.075,.012),leg,gc);
 const bl=[[-.0,.0],[.035,.02],[.062,.07],[.082,.16],[.088,.28],[.084,.4],[.075,.5],[.07,.54]].map(p=>new T.Vector2(p[0],p[1]));add(put(new T.LatheGeometry(bl,36),.27,-1.32,0,0,0,Math.PI/2),leg,gc);
 add(prof([[.08,-1.37],[-.16,-1.37],[-.24,-1.66],[-.1,-1.66]],.028,.01),leg,gc);const gl=[];for(let i=0;i<4;i++)for(const s of[1,-1])gl.push(put(new T.BoxGeometry(.05,.008,.012),.08-i*.0,-1.16-i*.024,.052*s));add(join(gl),blk,gc);
 add(put(new T.BoxGeometry(.12,.035,.05),-.2,-1.105,0),mat('#b9bec0',.75,.5),gc);
 /* prop */
 const pr=pc('prop'),pg=st.group([-.36,-1.32,0],pr);P.spin=pg;add(put(new T.CylinderGeometry(.066,.074,.2,30),0,0,0,0,0,Math.PI/2),steel,pg);const bd=[];for(let k=0;k<3;k++){const a0=k*Math.PI*2/3;bd.push(grid(14,12,(u,v)=>{const r=.06+u*.165,ch=.98*Math.sqrt(Math.max(.0,1-Math.pow(u*1.0,5)))*(.62+.5*u),q=(v-.5)*ch*1.15,a=a0+q+u*u*.28,x=-q*.13+.015*u;return[x,Math.cos(a)*r,Math.sin(a)*r]}))}add(join(bd),new T.MeshStandardMaterial({color:'#e3e8ea',roughness:.16,metalness:1,side:T.DoubleSide}),pg);
 const nt=pc('nut');add(put(new T.CylinderGeometry(.04,.04,.014,20),-.485,-1.32,0,0,0,Math.PI/2),steel,nt);add(put(new T.CylinderGeometry(.028,.028,.035,6),-.515,-1.32,0,0,0,Math.PI/2),cu,nt);add(rod([-.24,-1.32,0],[-.53,-1.32,0],.014,10),steel,nt);
 /* e 0..1: apart. each: dx,dy,dz,delay */
 const M={cowl:[.0,.98,0,0],fly:[0,.24,0,.18],head:[0,.08,0,.05],plugs:[-.42,.06,0,.25],tray:[0,-.03,0,.1],mid:[0,-.03,0,.1],shaft:[0,-.2,0,.2],imp:[0,-.22,0,.24],gear:[0,-.48,0,.1],prop:[-.36,-.48,0,.28],nut:[-.68,-.48,0,.34]};
 P.at={cowl:[-.1,.62,.27],fly:[.03,.57,.15],plugs:[-.36,.3,.14],imp:[.1,-.79,.05],prop:[-.36,-1.18,.14],gear:[.1,-1.32,.09]};P.off={};
 P.set=e=>{for(const k in M){const m=M[k],t=ease(clamp((e*(1+.4)-m[3])/1));P[k].position.set(m[0]*t,m[1]*t,m[2]*t);P.off[k]=P[k].position}};P.g=E;P.set(0);
 const v=new T.Vector3();P.where=k=>{const a=P.at[k];v.set(...a).add(P[k].position);E.localToWorld(v);return v};return P}

/* ---------- the chart: depth is worked out the same way here and in the shader ---------- */
const S=Math.sin,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const fld=(x,z)=>{const k=sst(4.5,9,Math.abs(z));return x+5.7+k*(1.5*S(z*.28+.9)+.8*S(z*.63+2.1)+.22*S(z*1.7))-.42*Math.max(0,z-5)-.1*Math.max(0,-z-7)};
const dep=(x,z)=>{const f=fld(x,z),q=Math.min(1,Math.max(0,f)*.16);return 1.05*f+q*(2.3*S(x*.23+z*.19+1)+1.9*S(z*.31-x*.13)+.7*S(x*.6+z*.5))};
const way=x=>x>6?-.014*(x-6)*(x-6):0;
const CH=`float fld(vec2 p){float x=p.x,z=p.y,k=smoothstep(4.5,9.,abs(z));return x+5.7+k*(1.5*sin(z*.28+.9)+.8*sin(z*.63+2.1)+.22*sin(z*1.7))-.42*max(0.,z-5.)-.1*max(0.,-z-7.);}
float dep(vec2 p){float x=p.x,z=p.y,f=fld(p),q=min(1.,max(0.,f)*.16);return 1.05*f+q*(2.3*sin(x*.23+z*.19+1.)+1.9*sin(z*.31-x*.13)+.7*sin(x*.6+z*.5));}
float way(float x){return x>6.?-.014*(x-6.)*(x-6.):0.;}
float ln(float v,float w){float a=fwidth(v);return smoothstep(w+a,w-a*.2,abs(v));}`;
const ftex=(w,h,f)=>{const t=K.tex(w,h,f,null);document.fonts&&document.fonts.load('700 60px Chivo').then(()=>document.fonts.load('500 60px "Chivo Mono"')).then(()=>{const c=t.image.getContext('2d');c.clearRect(0,0,w,h);f(c,w,h);t.needsUpdate=true});return t};
/* compass rose, one drawing for the 3D water and for the page */
const rose=(c=MAG)=>{let s='';const L=(a,r1,r2,w)=>{const q=a*Math.PI/180;return`<path d="M${(400+Math.sin(q)*r1).toFixed(1)} ${(400-Math.cos(q)*r1).toFixed(1)}L${(400+Math.sin(q)*r2).toFixed(1)} ${(400-Math.cos(q)*r2).toFixed(1)}" stroke-width="${w}"/>`};
 for(let a=0;a<360;a+=2)s+=L(a,372,a%10?360:350,a%10?1.4:2.6);for(let a=0;a<360;a+=5)s+=L(a+11,268,a%15?258:248,a%15?1.2:2.2);
 for(let a=0;a<360;a+=30)s+=`<text x="400" y="42" transform="rotate(${a} 400 400)" dy="36" text-anchor="middle" stroke="none" fill="${c}" font-family="Chivo,Arial" font-weight="600" font-size="25">${a||'0'}</text>`;
 for(let a=0;a<360;a+=90)s+=`<text x="400" y="188" transform="rotate(${a+11} 400 400)" text-anchor="middle" stroke="none" fill="${c}" font-family="Chivo,Arial" font-weight="600" font-size="22">${a}</text>`;
 return`<g fill="none" stroke="${c}"><circle cx="400" cy="400" r="372" stroke-width="2.4"/><circle cx="400" cy="400" r="268" stroke-width="2"/>${s}<path d="M400 660V150M140 400H660" stroke-width="2"/><g transform="rotate(11 400 400)"><path d="M400 610V212M376 236l24-42 24 42" stroke-width="3"/></g><path d="M400 100l13 34 36 2-28 23 9 35-30-19-30 19 9-35-28-23 36-2z" fill="${c}" stroke="none"/></g>`};
const roseURL='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 800 800">${rose()}</svg>`);

function makeWater(st){const U={uT:{value:0},uB:{value:0},uR:{value:0},uW:{value:0},c0:{value:new T.Color('#f2e9cc')},c1:{value:new T.Color('#a6cfdd')},c2:{value:new T.Color('#bfdce6')},c3:{value:new T.Color('#d3e7eb')},c4:{value:new T.Color('#e6f0ec')},cI:{value:new T.Color(INK)},cM:{value:new T.Color(MAG)},cG:{value:new T.Color('#c3cf9f')}};
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,transparent:true});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 wP;uniform float uT,uB,uR,uW;uniform vec3 c0,c1,c2,c3,c4,cI,cM,cG;\n'+NOISE+'\n'+CH+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=wP.xz;float f=fld(p),d=dep(p),af=fwidth(f)+.0005,wet=smoothstep(-af,af,f);
  float w1=smoothstep(6.-.02,6.+.02,d),w2=smoothstep(12.-.02,12.+.02,d),w3=smoothstep(20.-.02,20.+.02,d);
  vec3 sea=mix(mix(mix(c1,c2,w1),c3,w2),c4,w3);
  float cl=ln(d-6.,.03)+ln(d-12.,.03)+ln(d-20.,.04)+ln(d-30.,.05);sea=mix(sea,mix(cI,c1,.35),clamp(cl,0.,1.)*.62);
  sea=mix(sea,cG,smoothstep(1.1,.9,d)*.8*smoothstep(4.6,5.6,abs(p.y)));
  float zz=p.y-way(p.x),dash=step(fract(p.x*.42),.62);sea=mix(sea,cM,smoothstep(.075,.05,abs(zz))*dash*step(6.4,p.x)*step(p.x,46.));
  float hl=-f+.9*sin(p.x*.5+p.y*.3)+.7*sin(p.y*.7-p.x*.2);vec3 land=c0;land=mix(land,vec3(.52,.42,.2),(ln(hl-3.,.035)+ln(hl-6.,.035)+ln(hl-9.,.035)+ln(hl-12.,.035)+ln(hl-15.,.035))*.32);
  float dst=length(cameraPosition-wP),nr=smoothstep(60.,14.,dst);
  vec3 col=mix(land,sea,wet);col=mix(col,cI,ln(f,.045)*.9);
  /* wake along the course */
  float dx=uB-3.3-p.x,on=step(0.,dx)*uW,hw=.55+dx*.2,nz=ns(vec3(p*3.2,uT*.6)),nf=ns(vec3(p*9.,uT));
  float wk=smoothstep(.3+dx*.02,0.,abs(abs(zz)-hw))*exp(-dx*.055)*(.45+.8*nf)+smoothstep(.62+dx*.05,.1,abs(zz))*exp(-dx*.1)*smoothstep(.2,.75,nz*.6+nf*.55)*1.2;
  float sp=smoothstep(.5,.0,abs(length(vec2((p.x-uB+.4)*.36,zz*1.0))-1.02))*step(uB-3.4,p.x)*step(p.x,uB+2.2)*nf*1.3*uW;
  float foam=clamp(wk*on+sp,0.,1.)*wet;col=mix(col,vec3(.97,.99,1.),foam);
  diffuseColor.rgb=pow(col,vec3(mix(1.35,2.,wet*(1.-foam))))*mix(.96,.94,wet);diffuseColor.a=mix(1.,mix(.84,1.,smoothstep(3.,9.,dst*.12+foam*9.)),wet);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.96,.24,wet*(1.-foam));')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 g=vec2(0.);float t=uT;
  g+=vec2(1.,.35)*cos(dot(p,vec2(1.,.35))*2.1+t*1.1)*.022;g+=vec2(-.4,1.)*cos(dot(p,vec2(-.4,1.))*2.9-t*1.3)*.02;g+=vec2(.7,-.8)*cos(dot(p,vec2(.7,-.8))*5.3+t*1.9+sin(p.x))*.018;
  g+=(vec2(ns(vec3(p*4.+vec2(.1,0.),t*.5)),ns(vec3(p*4.+vec2(0.,.1),t*.5)))-ns(vec3(p*4.,t*.5)))*.5;
  vec2 q=vec2((p.x-uB)/3.9,zz/1.35);float r=length(q)+.0001;g+=(q/r)*sin(r*15.-t*5.)*exp(-max(0.,r-.9)*1.7)*uR*.16*step(.86,r);
  g+=vec2(-.2,sign(zz))*sin((abs(zz)-hw)*7.)*exp(-dx*.05)*on*.1;
  vec3 nw=normalize(vec3(-g.x*nr*wet,1.,-g.y*nr*wet));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`)};
 const g=new T.PlaneGeometry(150,120);g.rotateX(-Math.PI/2);const q=st.mesh(g,m,[22,0,-14]);q.castShadow=false;q.renderOrder=1;
 /* soundings */
 const at=ftex(1024,1024,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle=INK;c.font='500 70px Chivo,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<64;i++)c.fillText(i,(i%8)*128+64,(i>>3)*128+68)});
 const p=[],uv=[],ix=[];let k=0;const step=small?3.1:2.6;for(let x=-7;x<44;x+=step)for(let z=-34;z<20;z+=step){const a=x+rnd(-.8,.8),b=z+rnd(-.8,.8),d=Math.round(dep(a,b));if(d<2||d>63||(Math.abs(b)<4.6&&a<8)||(Math.abs(b-way(a))<1.2)||(Math.hypot(a-9.5,b+11.5)<5.4))continue;const s=.62,u=(d%8)/8,v=1-(d>>3)/8;p.push(a-s,0,b-s,a+s,0,b-s,a+s,0,b+s,a-s,0,b+s);uv.push(u,v,u+.125,v,u+.125,v-.125,u,v-.125);ix.push(k,k+2,k+1,k,k+3,k+2);k+=4}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(p,3));sg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sg.setIndex(ix);const sm=new T.Mesh(sg,new T.MeshBasicMaterial({map:at,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));sm.position.y=.012;sm.renderOrder=2;st.S.add(sm);
 const rt=new T.Texture();rt.colorSpace=T.SRGBColorSpace;rt.anisotropy=8;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0,1024,1024);rt.image=c;rt.needsUpdate=true;st.poke()};im.src=roseURL;
 const rg=new T.PlaneGeometry(10,10);rg.rotateX(-Math.PI/2);const rm=new T.Mesh(rg,new T.MeshBasicMaterial({map:rt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));rm.position.set(9.5,.014,-11.5);rm.renderOrder=2;st.S.add(rm);
 return{U,m:q}}

/* ---------- the yard: quay, two piers, travel lift ---------- */
function makeYard(st){const {mat}=st,S0=st.S,add=(g,m,p=S0)=>st.mesh(g,m,[0,0,0],p);
 const wood=K.tex(512,512,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=['#cbbb96','#c2b18a','#d2c39f','#bfae88'][(i*3)%4];c.fillRect(i*64,0,64,h);c.fillStyle='rgba(70,50,25,.12)';for(let k=0;k<12;k++)c.fillRect(i*64+rnd(2,60),rnd(0,h),1.5,rnd(40,220));c.fillStyle='#5d4d33';c.fillRect(i*64,0,3.5,h);c.fillStyle='#6d5c40';for(const y of[60,316])for(const x of[16,46]){c.beginPath();c.arc(i*64+x,y,3,0,7);c.fill()}}},[1,1]);
 const pw=wood.clone();pw.needsUpdate=true;pw.repeat.set(4.4,.6);const wm=new T.MeshStandardMaterial({map:pw,roughness:.85}),side=mat('#a8966e',.9),pile=mat('#8a7753',.9),capm=mat('#f2e9cc',.8),rub=mat('#20272b',.85),con=mat('#e2d6b4',.9),cnd=mat('#cbbd95',.95);
 for(const s of[1,-1]){const b=st.mesh(new T.BoxGeometry(9.6,.2,1.25),[side,side,wm,side,side,side],[-1.0,.34,2.62*s]);const pl=[],pc=[],ty=[];for(let i=0;i<5;i++){const x=-5+i*2.12;pl.push(put(new T.CylinderGeometry(.13,.13,2.2,14),x,-.35,3.3*s));pc.push(put(new T.ConeGeometry(.16,.12,14),x,.81,3.3*s));if(i>0)ty.push(put(new T.TorusGeometry(.17,.07,8,18),x-.6,.2,1.96*s))}add(join(pl),pile);add(join(pc),capm);add(join(ty),rub);const bt=[];for(const x of[-3.4,.6,3.3])bt.push(rod([x,.44,3.05*s],[x,.6,3.05*s],.035,10),put(new T.CapsuleGeometry(.03,.26,3,8),x,.6,3.05*s,0,0,Math.PI/2));add(join(bt),rub)}
 add(slab([[-5.75,-4.2],[-5.75,4.2],[-13,4.2],[-13,-4.2]],.46,-.02,.02),con);add(put(new T.BoxGeometry(.1,.3,8.4),-5.72,.2,0),cnd);
 for(const s of[1,-1])add(put(new T.BoxGeometry(6.6,.012,.05),-9.1,.445,2.62*s),mat(MAG,.8));
 /* lift */
 const L=st.group(),bl=new T.MeshPhysicalMaterial({color:'#2f7f9f',roughness:.36,clearcoat:.5,clearcoatRoughness:.3}),bd=mat('#246680',.45),drk=mat('#252d31',.7),stl=mat('#cfd6d8',.3,.9),yel=mat('#e9b93a',.5);const X=2.35,Z=2.62,H=6.25,fr=[],tr=[],hb=[];
 const bar=(a,b,w=.3,d=.3)=>{const A=V(a),B=V(b),g=new T.BoxGeometry(w,A.distanceTo(B),d);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const c=A.add(B).multiplyScalar(.5);return g.translate(c.x,c.y,c.z)};
 for(const s of[1,-1]){for(const x of[X,-X]){fr.push(bar([x,.98,Z*s],[x,H,Z*s],.34,.34));fr.push(bar([x-Math.sign(x)*.1,H-1.25,Z*s],[x-Math.sign(x)*1.15,H-.12,Z*s],.16,.18));fr.push(put(new T.BoxGeometry(.62,.2,.42),x,.98,Z*s));
   for(const w of[.17,-.17]){tr.push(put(new T.CylinderGeometry(.44,.44,.24,32),x,.88,(Z+w)*s,Math.PI/2));hb.push(put(new T.CylinderGeometry(.2,.2,.26,20),x,.88,(Z+w)*s,Math.PI/2));for(let i=0;i<16;i++)tr.push(put(new T.BoxGeometry(.05,.05,.25),x+Math.cos(i*Math.PI/8)*.435,.88+Math.sin(i*Math.PI/8)*.435,(Z+w)*s,0,0,i*Math.PI/8))}}
  fr.push(bar([-X-.35,H,Z*s],[X+.35,H,Z*s],.42,.36))}
 fr.push(bar([-X,H+.1,-Z],[-X,H+.1,Z],.4,.36));for(const s of[1,-1])fr.push(bar([-X,H-1.0,Z*s],[-X,H-.05,(Z-1.0)*s],.16,.16));
 add(join(fr),bl,L);add(join(tr),drk,L);add(join(hb),yel,L);
 add(put(new T.BoxGeometry(.95,.8,.5),-X+.75,1.62,Z+.02),bd,L);add(join([0,1,2,3,4].map(i=>put(new T.BoxGeometry(.6,.03,.02),-X+.75,1.4+i*.1,Z+.28))),drk,L);add(put(new T.BoxGeometry(.5,.05,.3),-X+.75,1.2,Z),bd,L);
 const ld=[];for(let i=0;i<13;i++)ld.push(rod([X+.24,1.3+i*.34,Z-.15],[X+.24,1.3+i*.34,Z+.15],.013,6));for(const q of[-.15,.15])ld.push(rod([X+.24,1.2,Z+q],[X+.24,5.6,Z+q],.016,6));add(join(ld),stl,L);
 const pl=ftex(512,128,(c,w,h)=>{c.fillStyle='#f2e9cc';c.fillRect(0,0,w,h);c.fillStyle=INK;c.font='800 74px Chivo,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('15 TON LIFT',w/2,h/2+4)});const pq=add(new T.PlaneGeometry(1.5,.34),new T.MeshStandardMaterial({map:pl,roughness:.6}),L);pq.position.set(0,H,Z+.187);
 /* winches and slings */
 const wn=[];for(const x of[1.5,-1.5])for(const s of[1,-1])wn.push(put(new T.CylinderGeometry(.15,.15,.42,22),x,H-.36,(Z-.02)*s,0,0,Math.PI/2));add(join(wn),drk,L);
 const web=mat('#e9d9a8',.85),cab=mat('#3a4449',.4,.7),blk=mat('#e9b93a',.5),SL=[];
 for(const x of[1.5,-1.5]){const t=(x-X0)/LC,cy=[],top=[],hk=[];const low=st.group([0,0,0],L);const pts=[];for(let i=0;i<=8;i++)pts.push(hull(t,i/8,.022));for(let i=1;i<=6;i++)pts.push(hull(t,1.0001+i/6*.9999,.03));const all=[...pts.slice(1).reverse().map(p=>[x,p[1],-p[2]]),...pts.map(p=>[x,p[1],p[2]])];
  const g=grid(all.length-1,1,(u,v)=>{const p=all[Math.round(u*(all.length-1))];return[x-.13+v*.26,p[1],p[2]]});add(g,new T.MeshStandardMaterial({color:'#e9d9a8',roughness:.85,side:T.DoubleSide}),low);const e=pts[pts.length-1];
  for(const s of[1,-1]){const up=add(new T.BoxGeometry(.26,1,.02),web,L),c1=add(new T.CylinderGeometry(.016,.016,1,6),cab,L),c2=add(new T.CylinderGeometry(.016,.016,1,6),cab,L),b=add(new T.BoxGeometry(.3,.3,.13),blk,L);top.push({s,up,c1,c2,b})}SL.push({x,low,top,e})}
 const a=new T.Vector3(),b=new T.Vector3(),u0=new T.Vector3(0,1,0),stretch=(m,p,q)=>{a.set(...p);b.set(...q);m.scale.y=Math.max(.01,a.distanceTo(b));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(u0,b.sub(a).normalize())};
 /* y: boat height, d: how far the slings hang below the hull */
 const sl=(y,d)=>{for(const q of SL){q.low.position.y=y-d;for(const k of q.top){const ey=q.e[1]+y-d,ez=q.e[2],hy=H-.42,hz=Z-.02,f=.42,my=lerp(ey,hy,f),mz=lerp(ez,hz,f);stretch(k.up,[q.x,ey-.02,ez*k.s],[q.x,my,mz*k.s]);k.b.position.set(q.x,my+.1,mz*k.s);stretch(k.c1,[q.x-.09,my+.2,(mz+.01)*k.s],[q.x-.09,hy,hz*k.s]);stretch(k.c2,[q.x+.09,my+.2,(mz+.01)*k.s],[q.x+.09,hy,hz*k.s])}}};sl(0,0);
 /* buoys on the way out */
 const buoys=[];const bu=(x,z,red)=>{const g=st.group([x,0,z]),m=mat(red?'#c93a3a':'#2f7d56',.5);if(red){add(put(new T.CylinderGeometry(.3,.42,.62,26),0,.3,0),m,g);add(put(new T.CylinderGeometry(.1,.3,.55,26),0,.88,0),m,g)}else{add(put(new T.CylinderGeometry(.4,.42,1.1,26),0,.55,0),m,g)}add(put(new T.TorusGeometry(.07,.018,6,14),0,red?1.2:1.14,0),stl,g);const nt=ftex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fff';c.font='800 96px Chivo,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(red?'2':'1',w/2,h/2+4)});const nb=add(new T.CylinderGeometry(red?.375:.418,red?.4:.424,.4,18,1,true,-.5,1),new T.MeshStandardMaterial({map:nt,transparent:true,roughness:.5}),g);nb.position.y=red?.32:.6;nb.castShadow=false;g.userData.a=x;buoys.push(g)};bu(12.5,2.7,false);bu(15.5,-4.4,true);bu(24,.1-1.2,false);bu(27,-10.6,true);
 return{L,sl,buoys}}

/* a boat in winter wrap, on stands */
function wrapped(st,R,x,z,ry,c){const g=st.group([x,.62,z]);g.rotation.y=ry;const h=new T.Mesh(R.hull.geometry,new T.MeshPhysicalMaterial({color:c,roughness:.45,clearcoat:.4,side:T.DoubleSide}));h.castShadow=h.receiveShadow=true;g.add(h);const Q=plan(-.02),n=60,cv=[];for(const s of[1,-1])cv.push(grid(40,6,(u,v)=>{const p=Q[Math.round(u*n)]||Q[n],rg=1.95+.12*Math.sin(u*9);return[p[0],lerp(p[2]-.12,rg-u*u*.25,Math.pow(v,.75)),p[1]*(1-v)*s]},s<0));st.mesh(join(cv),new T.MeshStandardMaterial({color:'#f6f3ea',roughness:.55,side:T.DoubleSide}),[0,0,0],g);stands(st,g,-.62);return g}
function stands(st,g,fl){const {mat}=st,m=mat(MAG,.55),d=mat('#8c6b43',.9),L=[],w=[];for(const x of[-2.4,-.4,1.7]){w.push(put(new T.BoxGeometry(.3,-fl-.02,.34),x+.35,fl/2+.0,0));for(const s of[1,-1]){const t=(x-X0)/LC,p=hull(t,.82);const y=p[1]-.05,z=(p[2]+.02)*s;L.push(rod([x,y-.03,z+.06*s],[x,fl+.35,z+.14*s],.03,8));for(const q of[[-.26,.05],[.26,.05],[0,.42]])L.push(rod([x,fl+.5,z+.12*s],[x+q[0],fl+.01,z+(.12+q[1])*s],.02,6));const pd=new T.BoxGeometry(.24,.035,.24);w.push(put(pd,x,y,z+.03*s,-.42*s))}}st.mesh(join(L),m,[0,0,0],g);st.mesh(join(w),d,[0,0,0],g)}

/* ================= hero ================= */
const hero=$('.haul'),st=K.stage('#stage',{fov:small?33:27,envBg:0xcfe0e4,envFloor:0xd8cfb4,exposure:.92});let P=0,upd=()=>{};
const LAB=[['cowl','Cowling','Off first. Most answers are under it.'],['fly','Flywheel','Checked for play and rust.'],['plugs','Spark plugs','They tell us how the engine has been running.'],['imp','Water pump impeller','Small rubber wheel. When it goes, the engine cooks.'],['prop','Prop and seal','Fishing line behind here ends a lot of trips.']];
if(st){const sky='#eef1e4';st.S.background=new T.Color(sky);st.S.fog=new T.Fog(sky,34,84);
 const sun=st.sun(0xfff1d8,2.7,[7,13,8],11);st.sky(0xf2fbff,0xd9cda8,1.05);
 const W=makeWater(st),Y=makeYard(st),b=makeBoat(st,st.S,{dirt:1});
 wrapped(st,b,-9.6,-8.2,.5,'#8fb6c2');wrapped(st,b,-13.2,-5.6-.8,.42,'#c9574f');
 /* pressure washer: lance, fan of water, mist */
 const wash=st.group(),lk=st.mat('#22292d',.5),lm=st.mat('#d9dfe1',.2,1);st.mesh(join([rod([0,0,0],[0,0,1.05],.014),rod([0,0,.02],[0,0,-.05],.022)]),lm,[0,0,0],wash);st.mesh(join([rod([0,0,1.0],[0,0,1.36],.034),rod([0,-.02,1.2],[0,-.19,1.27],.022),put(new T.TorusGeometry(.06,.012,6,14),0,-.09,1.15,0,Math.PI/2)]),lk,[0,0,0],wash);const hose=st.mesh(new T.BufferGeometry(),st.mat(MAG,.6));
 const ft=K.tex(128,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,.25)');c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out';for(let i=0;i<46;i++){c.fillStyle=`rgba(0,0,0,${rnd(.1,.6)})`;const x=rnd(0,w);c.beginPath();c.moveTo(w/2+(x-w/2)*.1,0);c.lineTo(x,h);c.lineTo(x+rnd(1,4),h);c.fill()}},null);
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([-.012,0,-.05,.012,0,-.05,-.1,-.34,-.62,.1,.34,-.62,0,-.34,-.62,0,.34,-.62],3));fg.setAttribute('uv',new T.Float32BufferAttribute([.45,1,.55,1,0,0,1,0,.2,0,.8,0],2));fg.setIndex([0,2,3,0,3,1,0,4,5,0,5,1]);const fan=new T.Mesh(fg,new T.MeshBasicMaterial({map:ft,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));fan.renderOrder=4;wash.add(fan);
 const NM=small?140:320,mp=new Float32Array(NM*3),mv=[...Array(NM)].map(()=>({t:rnd(0,1),a:rnd(-1,1),b:rnd(-1,1),c:rnd(0,1),s:rnd(.5,1)})),mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));const dot=K.tex(32,32,(c)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.5,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32)},null);const mist=new T.Points(mg,new T.PointsMaterial({map:dot,size:.085,transparent:true,opacity:.85,depthWrite:false}));mist.frustumCulled=false;mist.renderOrder=5;st.S.add(mist);
 /* drips from the keel */
 const ND=60,dp=new Float32Array(ND*3),dv=[...Array(ND)].map(()=>({x:rnd(-3.6,2.4),t:rnd(0,1),z:rnd(-.5,.5)*Math.pow(rnd(0,1),2)})),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const drip=new T.Points(dg,new T.PointsMaterial({map:dot,color:'#7fb3c6',size:.07,transparent:true,opacity:.9,depthWrite:false}));drip.frustumCulled=false;st.S.add(drip);
 const S1={y:0,bx:0,run:0,wash:0,w:0,e:0,rip:0,sl:0,F:9};
 upd=p=>{const up=ease(seg(p,.09,.26)),dn=ease(seg(p,.785,.875)),r=seg(p,.895,1);S1.y=2.75*(up-dn);S1.F=lerp(4.6,-4.9,seg(p,.29,.465));S1.wash=seg(p,.285,.3)*(1-seg(p,.455,.47));S1.e=ease(seg(p,.525,.62))-ease(seg(p,.70,.775));S1.rip=Math.max(Math.sin(Math.PI*seg(p,.1,.2)),Math.sin(Math.PI*seg(p,.83,.9)));S1.sl=ease(seg(p,.872,.9))*.75;S1.run=r;S1.bx=29*Math.pow(r,1.55);S1.w=sst(.12,.45,r);
  b.U.uF.value=S1.F;b.U.uW.value=S1.wash;b.grow(S1.F);b.eng.set(S1.e);Y.sl(S1.y-WL,S1.sl)};
 /* camera: p, position, target, side shift, up shift */
 const CK=small?[[0,[18,11,20.5],[.6,2.0,0],0,.27],[.09,[18,11,20.5],[.6,2.0,0],0,.27],[.26,[16,3.6,18.4],[.2,3.0,0],0,-.02],[.3,[12,2.4,15.4],[1.0,3.2,0],0,-.02],[.46,[-2,2.1,18],[-1.5,3.2,0],0,-.02],[.53,[-12.6,4.8,11.4],[-4.35,3.2,0],0,-.005],[.70,[-12,4,12.8],[-4.35,3.2,0],0,-.005],[.79,[6,7,25],[-.4,2.2,0],0,-.02],[.89,[15,8,22],[.8,1.4,0],0,-.02],[1,[11,7.4,18],[27,-.2,-7],0,.06]]
 :[[0,[8.4,7.9,17.2],[-.5,2.05,0],.15,0],[.09,[8.4,7.9,17.2],[-.5,2.05,0],.15,0],[.26,[10.5,2.9,14.2],[-.3,3.25,0],.15,0],[.3,[8.5,2.3,12.6],[.4,3.3,0],.14,0],[.46,[-3.2,2.0,13.2],[-1.2,3.3,0],.14,0],[.53,[-10.4,4.5,8.2],[-4.45,3.35,0],.12,0],[.70,[-9.4,3.6,9.4],[-4.45,3.35,0],.12,0],[.79,[4,6.2,18],[-.6,2.3,0],.14,0],[.89,[9,7.2,17],[.2,1.5,0],.14,0],[1,[14.5,5.2,9.6],[27,.1,-6.6],.2,0]];
 const cam=p=>{let i=0;while(i<CK.length-2&&p>CK[i+1][0])i++;const a=CK[i],c=CK[i+1],t=ease(seg(p,a[0],c[0]));return[mix3(a[1],c[1],t),mix3(a[2],c[2],t),lerp(a[3],c[3],t),lerp(a[4],c[4],t)]};
 const ov=$('#lead'),lb=$$('.lab'),va=new T.Vector3();
 st.frame((t)=>{const s=S1,af=1-clamp(s.y/.35),bob=af*(s.run>0?.4:1);W.U.uT.value=t;W.U.uR.value=s.rip*(calm?0:1);W.U.uW.value=s.w;W.U.uB.value=s.bx;
  const sp=s.w,x=s.bx,z=way(x),sl=x>6?-.028*(x-6):0;b.g.position.set(x,s.y-WL+Math.sin(t*1.25)*.028*bob+sp*.2,z);b.g.rotation.set(Math.sin(t*.95)*.018*bob+(x>6?.0:0)-sp*sst(6,16,x)*.13,-Math.atan(sl),Math.sin(t*1.1+1)*.011*bob+sp*.075+Math.sin(t*5)*.006*sp,'YZX');
  b.eng.spin.rotation.x=s.e>.02?s.e*2.2:t*(s.run>0?24:0);if(s.y>.4)b.g.rotation.x+=Math.sin(t*.8)*.006;
  Y.buoys.forEach((q,i)=>{q.position.y=-.12+Math.sin(t*1.3+i*2)*.04;q.rotation.set(Math.sin(t*1.1+i)*.05,0,Math.cos(t*.9+i*1.7)*.06)});
  sun.position.set(7+x,13,8+z);sun.target.position.set(x-.2,1,z);
  /* washing */const on=s.wash>.01;wash.visible=mist.visible=hose.visible=on;if(on){const k=.5+.5*Math.sin(t*3.1),tt=clamp((s.F-X0)/LS,.0,.985),h=hull(tt,lerp(.25,1.75,k)),hx=h[0],hy=h[1]+s.y-WL,hz=h[2];wash.position.set(hx+.12,hy-.18,hz+.66);wash.lookAt(hx+.42,hy-.75,hz+3);wash.scale.setScalar(1.0);fan.material.opacity=.8*s.wash;fan.scale.set(1,1,1+Math.sin(t*40)*.05);
   for(let i=0;i<NM;i++){const q=mv[i],u=(t*1.5*q.s+q.t)%1;mp[i*3]=hx+q.a*.5*u+.1*q.b;mp[i*3+1]=hy+q.b*.42+u*.35-u*u*2.6*q.c;mp[i*3+2]=hz+.06+u*(.25+.6*q.c)}mg.attributes.position.needsUpdate=true;mist.material.opacity=.8*s.wash;
   va.set(0,-.12,1.36);wash.updateMatrixWorld();wash.localToWorld(va);hose.geometry.dispose();hose.geometry=tube([[va.x,va.y,va.z],[va.x+.12,va.y-.45,va.z+.35],[va.x+.1,.7,va.z+.7],[va.x-.8,.47,va.z+.5],[-5.5,.47,3.0]],.022,30,6)}
  const dr=seg(s.y,.3,.8)*(1-seg(P,.34,.42))*(P<.5?1:0);drip.visible=dr>.01;if(drip.visible){for(let i=0;i<ND;i++){const q=dv[i],u=(t*.9+q.t)%1;dp[i*3]=q.x;dp[i*3+1]=Math.max(.02,s.y-WL-u*u*4.2);dp[i*3+2]=q.z}dg.attributes.position.needsUpdate=true;drip.material.opacity=dr}
  const [cp,tg,ox,oy]=cam(P),C=st.C;C.position.set(cp[0]+Math.sin(t*.22)*.12,cp[1]+Math.sin(t*.31)*.06,cp[2]);C.lookAt(...tg);C.setViewOffset(st.w,st.h,-ox*st.w,-oy*st.h,st.w,st.h);
  /* labels */const lk=s.e>.93;ov.classList.toggle('on',lk);if(lk){let d='';C.updateMatrixWorld();lb.forEach((q,i)=>{const v=b.eng.where(LAB[i][0]).project(C),X=(v.x+1)/2*st.w,Yy=(1-v.y)/2*st.h,n=$('i',q);if(small){n.style.transform=`translate(${X}px,${Yy}px)`}else{const r=q.firstElementChild.getBoundingClientRect(),h=st.cv.getBoundingClientRect(),side=q.dataset.s==='l',lx=side?r.right-h.left+10:r.left-h.left-10,ly=r.top-h.top+13;d+=`M${lx.toFixed(1)} ${ly.toFixed(1)}L${(side?lx+26:lx-26).toFixed(1)} ${ly.toFixed(1)}L${X.toFixed(1)} ${Yy.toFixed(1)}`;n.style.transform=`translate(${X}px,${Yy}px)`}});if(!small)$('path',ov).setAttribute('d',d)}});
 upd(0)}
/* scroll: scene, captions, depth staff */
{const sc=$('.staff .sc'),kv=$('#kv'),kt=$('#kt'),F=30;let s='';for(let i=-6;i<=14;i++)s+=`<path d="M0 ${(14-i)*F+.5}H${i%2?16:28}" stroke="#17323f" stroke-width="1.6"/>`+(i%2?'':`<text x="66" y="${(14-i)*F+5}" text-anchor="end" fill="#17323f">${i}</text>`);sc.innerHTML=`<svg viewBox="0 0 74 ${20*F}" height="${20*F}">${s}</svg>`;let lt='';
 K.pin(hero,p=>{P=p;K.caps(hero,p);upd(p);const up=ease(seg(p,.09,.26))-ease(seg(p,.785,.875)),ft=(2.75*up-WL)*3.281;sc.style.transform=`translateY(${(ft-14)*F}px)`;const a=Math.abs(ft),t=(a<.6?'0':Math.round(a))+' ft';if(t+(ft<0)!==lt){kv.textContent=t;kt.textContent=ft<-.6?'under':ft<.6?'at the line':'above';lt=t+(ft<0)}st&&st.poke()})}
const hd=$('.top');K.pin(document.documentElement,()=>hd.classList.toggle('paper',hero.getBoundingClientRect().bottom<70));

/* ================= press the part ================= */
const Y=window.YARD,esc=Y.esc,m$=n=>K.money(n);
/* key, label, words, hours, per foot?, needs the lift? */
const JB={svc:['Yearly service','Oil, plugs, filters, gear oil',3],look:['It won’t start','We find out why, then call you',1.5],imp:['Water pump and impeller','Every two or three years',2],bent:['Straighten a bent prop','Goes to the prop shop',3,0,1],prop:['New prop, fitted','Aluminum, your size',1,0,1],gear:['Gear oil and prop seal','Milky oil means water got in',2,0,1],wash:['Bottom wash and scrape','Slime and barnacles off',.12,1,1],paint:['Bottom paint','Two coats after the wash',.32,1,1],crack:['Crack or blister repair','Ground out, filled, faired',6,0,1],buff:['Buff and wax','Both sides, above the line',.22,1],chip:['Gelcoat chip or scratch','Color matched',1.5],batt:['Batteries and charging','Tested first, replaced if dead',2],plot:['Plotter or sounder fitted','Yours or ours',2.5],steer:['Steering bled and fixed','Stiff, loose or leaking',4],bilge:['Bilge pump and float switch','The cheapest insurance on board',1.5],top:['T-top or canvas repair','Bolts, seams, zippers',3],light:['Nav lights and antenna','So others can see and hear you',1.5]};
const PT={engine:['Engine',[-4.2,2.05,0],['svc','look','imp'],-2.3],prop:['Prop',[-4.75,-.2,0],['bent','prop','gear'],-2.05],bottom:['Bottom',[-.2,.25,1.0],['wash','paint','crack'],-.35],side:['Hull side',[1.7,.95,1.2],['buff','chip'],.3],helm:['Helm',[-.35,1.62,0],['batt','plot','steer'],-1.35],bilge:['Bilge',[-2.9,1.0,.75],['bilge'],-1.2],top:['Top',[.45,2.85,0],['top','light'],.25]};
const Q={part:'bottom',on:{wash:1},len:25,day:0,slot:null},$j=$('#jobs');
$('#spots').innerHTML=Object.entries(PT).map(([k,p])=>`<button type="button" data-p="${k}">${p[0]}</button>`).join('');
/* a made-up tide with the real rhythm: 12.42 hours between highs, about 50 minutes later each day */
const tide=(d,h)=>{const T0=(Y.mid(d)-Date.UTC(2026,0,1))/36e5+h;return 2.7+2.1*Math.cos(2*Math.PI*T0/12.42)+.35*Math.cos(2*Math.PI*T0/24.8+1)};
const need=()=>1.3+(Q.len-16)*.075,SL=[7.5,9,10.5,12,13.5,15],hh=h=>((Math.floor(h)+11)%12+1)+':'+(h%1?'30':'00'),DD=[];for(let i=1;DD.length<6;i++)if(new Date(Y.mid(i)).getDay())DD.push(i);Q.day=DD[0];
const taken=(d,h)=>Y.load().some(b=>b.in&&b.col==='due'&&b.in.day===Y.mid(d)&&b.in.slot===hh(h))||((d*7+h*2)|0)%5===0;
const lift=()=>Object.keys(Q.on).some(k=>JB[k][4]),okS=(d,h)=>!taken(d,h)&&(!lift()||tide(d,h)>=need());
const price=k=>K.rate(k)*(JB[k][3]?Q.len:1),hrs=k=>JB[k][2]*(JB[k][3]?Q.len:1);
let drag=null,yaw=-.35,yawT=-.35,dirt=3.2,dirtT=3.2,apart=0,apartT=0;
const drawQ=()=>{const p=PT[Q.part];$$('#spots button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.p===Q.part);b.classList.toggle('has',PT[b.dataset.p][2].some(k=>Q.on[k]))});$('#ol').textContent=Q.len+' ft';
 $j.innerHTML=`<h3>${p[0]}</h3>`+p[2].map(k=>`<label><input type="checkbox" data-k="${k}"${Q.on[k]?' checked':''}><span>${JB[k][0]}<small>${JB[k][1]}</small></span><b>${m$(price(k))}</b></label>`).join('');
 $('#days').innerHTML=DD.map(d=>{const t=new Date(Y.mid(d));return`<button type="button" data-d="${d}" aria-pressed="${d===Q.day}">${t.toLocaleDateString('en-US',{weekday:'short'})}<small>${t.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</small></button>`}).join('');
 if(Q.slot!==null&&!okS(Q.day,Q.slot))Q.slot=null;if(Q.slot===null){const f=SL.find(h=>okS(Q.day,h));Q.slot=f===undefined?null:f}
 $('#slots').innerHTML=SL.map(h=>`<button type="button" data-h="${h}" aria-pressed="${h===Q.slot}"${okS(Q.day,h)?'':' disabled'}>${hh(h)}</button>`).join('');
 /* tide curve 6 AM to 5 PM */const X=h=>(h-6)/11*600,Yy=v=>172-v/5.4*156;let d='';for(let h=6;h<=17.01;h+=.2)d+=(d?'L':'M')+X(h).toFixed(1)+' '+Yy(tide(Q.day,h)).toFixed(1);const L=lift(),ny=Yy(need());
 $('#tide').innerHTML=`<path d="${d}L600 190L0 190Z" fill="#bfdce6"/><path d="${d}" fill="none" stroke="#17323f" stroke-width="3" vector-effect="non-scaling-stroke"/>`+(L?`<path d="M0 ${ny}H600" stroke="#a3286f" stroke-width="2.5" stroke-dasharray="9 7" vector-effect="non-scaling-stroke"/>`:'')+(Q.slot===null?'':`<path d="M${X(Q.slot)} 0V190" stroke="#a3286f" stroke-width="5" vector-effect="non-scaling-stroke"/>`);$('#tl').innerHTML=['6 AM','9 AM','noon','3 PM'].map(t=>`<span>${t}</span>`).join('')+'<span></span>';
 $('.fine').textContent=L?`Dashed line: the water a ${Q.len} ft boat needs to reach the lift. Crossed-out times are too shallow or taken. Sample tide, not for navigation.`:'Nothing you picked is under water, so the tide does not matter. Crossed-out times are taken.';
 const ks=Object.keys(Q.on),tot=ks.reduce((n,k)=>n+price(k),0)+(L?K.rate('haul'):0),hr=ks.reduce((n,k)=>n+hrs(k),0);
 $('#lines').innerHTML=ks.map(k=>`<li><span>${JB[k][0]}</span><b>${m$(price(k))}</b></li>`).join('')+(L?`<li><span>Haul-out and launch</span><b>${m$(K.rate('haul'))}</b></li>`:'')||'<li>Nothing ticked yet.</li>';$('#pr').textContent=m$(tot);
 const wd=Math.max(1,Math.ceil(hr/7)),w=Q.slot===null?'':`${new Date(Y.mid(Q.day)).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}, ${hh(Q.slot)}`;Q.when=w;$('#dur').textContent=!ks.length?'Press a part, then tick what it needs.':(Q.slot===null?'No time left that day. Try another one.':`${L?'Lift':'Drop-off'} ${w}. About ${wd===1?'a day':wd+' days'} of work.`);
 Q.sum=ks.length?`${Q.len} ft boat. ${ks.map(k=>JB[k][0].toLowerCase()).join(', ')}.`:'';$('#ctx').textContent=ks.length&&w?`${Q.len} ft, ${ks.map(k=>JB[k][0]).join(', ').toLowerCase()}. ${w}. Sample price ${m$(tot)}.`:'Say what is wrong in your own words. We’ll sort out the rest.';
 dirtT=Q.on.wash||Q.on.paint?-4.6:3.2;apartT=Q.part==='engine'?.62:0;s2&&s2.poke()};
$('#spots').onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.part=b.dataset.p;yawT=PT[Q.part][3];drawQ()};$j.onchange=e=>{const k=e.target.dataset.k;e.target.checked?Q.on[k]=1:delete Q.on[k];if(k==='paint'&&Q.on.paint)Q.on.wash=1;drawQ();$(`[data-k=${k}]`,$j).focus({preventScroll:true})};$('#len').oninput=e=>{Q.len=+e.target.value;drawQ()};
$('#days').onclick=e=>{const b=e.target.closest('button');if(b){Q.day=+b.dataset.d;Q.slot=null;drawQ();$(`#days [data-d="${Q.day}"]`).focus({preventScroll:true})}};$('#slots').onclick=e=>{const b=e.target.closest('button');if(b){Q.slot=+b.dataset.h;drawQ();$(`#slots [data-h="${Q.slot}"]`).focus({preventScroll:true})}};
/* the boat you can turn */
let s2=null;{s2=K.stage('#yard3',{fov:small?36:30,envBg:0xcfe0e4,envFloor:0xd8cfb4,exposure:.95});if(s2){s2.sun(0xfff1d8,2.6,[6,12,8],8);s2.sky(0xf4fbff,0xd9cda8,1.05);const g=s2.group([0,.66,0]),b=makeBoat(s2,g,{dirt:1});stands(s2,g,-.66);
  const fl=new T.Mesh(new T.CircleGeometry(6.6,90),new T.MeshStandardMaterial({color:'#f6efd8',roughness:.95}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s2.S.add(fl);new T.TextureLoader().load(roseURL,t=>{t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;const r=new T.Mesh(new T.PlaneGeometry(12.6,12.6),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.75}));r.rotation.x=-Math.PI/2;r.position.y=.012;s2.S.add(r);s2.poke()});
  const v=new T.Vector3(),bt=$$('#spots button');s2.frame((t,dt)=>{const k=calm?1:Math.min(1,dt*4);if(!drag)yaw+=(yawT-yaw)*k;dirt+=(dirtT-dirt)*(calm?1:Math.min(1,dt*1.8));apart+=(apartT-apart)*k;b.U.uF.value=dirt;b.grow(dirt);b.U.uW.value=Math.abs(dirtT-dirt)>.25&&dirtT<0?1:0;b.eng.set(apart);g.rotation.y=yaw;const C=s2.C,asp=s2.w/s2.h,R=asp<1?17.6:asp<1.35?15.6:13.8;C.position.set(0,R*.3,R);C.lookAt(-.2,1.45,0);g.updateMatrixWorld();C.updateMatrixWorld();
   const put=[];bt.forEach(q=>{const p=PT[q.dataset.p][1];v.set(...p);if(p[2]){const s=Math.cos(yaw)>=0?1:-1;v.z*=s}g.localToWorld(v).project(C);const w=q.offsetWidth,h=q.offsetHeight;let x=clamp((v.x+1)/2*s2.w-14,6,s2.w-w-6),y=clamp((1-v.y)/2*s2.h-h/2,8,s2.h-h-36);for(const o of put)if(x<o.x+o.w+4&&o.x<x+w+4&&Math.abs(y-o.y)<h+3)y=o.y+(y<o.y?-1:1)*(h+4);put.push({x,y,w});q.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`})})}}
{const h=$('#yard3');h.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw};h.setPointerCapture(e.pointerId)});h.addEventListener('pointermove',e=>{if(drag){yaw=yawT=drag.y+(e.clientX-drag.x)*.008;s2&&s2.poke()}});['pointerup','pointercancel'].forEach(t=>h.addEventListener(t,()=>{if(drag){yaw=yawT=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;drag=null}}))}
drawQ();

/* ================= where is my boat ================= */
{const nar=innerWidth<760,VB=nar?[400,560]:[1000,500],WP=nar?[[60,64],[190,170],[66,290],[236,392],[330,500]]:[[84,384],[300,244],[470,366],[668,232],[900,110]],TX=nar?[[22,6],[24,6],[26,6],[-24,30],[-26,-14]]:[[0,46],[0,-32],[0,38],[0,-32],[0,-32]],names=Y.COLS;let cur=0,an=0;
 const pathD=(()=>{let d=`M${WP[0]}`;for(let i=1;i<5;i++){const a=WP[i-1],b=WP[i];d+=nar?`C${a[0]} ${(a[1]+b[1])/2} ${b[0]} ${(a[1]+b[1])/2} ${b}`:`C${(a[0]+b[0])/2} ${a[1]} ${(a[0]+b[0])/2} ${b[1]} ${b}`}return d})();
 const cont=(k)=>{let d='';const W=VB[0],H=VB[1];for(let x=-20;x<=W+20;x+=20)d+=(d?'L':'M')+x+' '+(H*(nar?.93:.99)-k*(nar?46:56)+Math.sin(x*.011+k*.8)*24+Math.sin(x*.027+k)*9-(x/W)*H*(.62-k*.03)*(x/W)).toFixed(1);return d};
 const R=$('#route');R.setAttribute('viewBox','0 0 '+VB.join(' '));let bg=`<rect width="${VB[0]}" height="${VB[1]}" fill="#bfdce6"/>`;['#cfe4ea','#deedef','#ecf4f1'].forEach((c,i)=>bg+=`<path d="${cont(3.4-i*1.5)}L${VB[0]+20} -20L-20 -20Z" fill="${c}" transform="rotate(180 ${VB[0]/2} ${VB[1]/2})"/>`);[0,1.1].forEach(k=>bg+=`<path d="${cont(k-1)}L${VB[0]+20} ${VB[1]+20}L-20 ${VB[1]+20}Z" fill="${k?'none':'#f2e9cc'}" stroke="#17323f" stroke-width="${k?1:2}" ${k?'opacity=".45"':''}/>`);
 let q=7;const dn=[],r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<(nar?13:34);i++){const x=20+r()*(VB[0]-60),y=24+r()*(VB[1]*.62);if(WP.some(w=>Math.abs(w[0]-x)<(nar?110:120)&&Math.abs(w[1]-y)<56)||dn.some(w=>Math.hypot(w[0]-x,w[1]-y)<54))continue;dn.push([x,y]);bg+=`<text class="dp" x="${x|0}" y="${y|0}">${4+(r()*22|0)}</text>`}
 R.innerHTML=bg+`<path class="c1" d="${pathD}"/><path class="c2" id="c2" d="${pathD}"/>`+WP.map((w,i)=>`<g data-i="${i}"><circle class="w" cx="${w[0]}" cy="${w[1]}" r="10"/><text class="n" x="${w[0]+TX[i][0]}" y="${w[1]+TX[i][1]}" text-anchor="${nar?(TX[i][0]<0?'end':'start'):'middle'}">${names[i][1]}</text></g>`).join('')+`<g id="bt"><path d="M-30 0C-30-13-12-16 8-14C24-12 36-5 42 0C36 5 24 12 8 14C-12 16-30 13-30 0Z" fill="#fff" stroke="#17323f" stroke-width="3"/><path d="M-14-7H6V7H-14Z" fill="#17323f"/><path d="M-30-5h-8v10h8z" fill="#a3286f"/></g>`;
 const c1=$('.c1',R),c2=$('#c2'),bt=$('#bt'),LEN=c1.getTotalLength(),stop=WP.map(w=>{let b=0,bd=1e9;for(let i=0;i<=300;i++){const p=c1.getPointAtLength(LEN*i/300),d=Math.hypot(p.x-w[0],p.y-w[1]);if(d<bd){bd=d;b=i/300}}return b});
 const place=u=>{const a=c1.getPointAtLength(LEN*Math.max(0,u-.004)),b=c1.getPointAtLength(LEN*Math.min(1,u+.004)),p=c1.getPointAtLength(LEN*u);bt.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3})${nar?' scale(.8)':''}`);c2.setAttribute('stroke-dasharray',`${LEN*u} ${LEN}`);cur=u};
 const goTo=u=>{cancelAnimationFrame(an);if(calm)return place(u);const a=cur,t0=performance.now(),D=500+Math.abs(u-a)*2200,f=t=>{const k=clamp((t-t0)/D);place(lerp(a,u,ease(k)));if(k<1)an=requestAnimationFrame(f)};an=requestAnimationFrame(f)};
 const SAY={due:'Not here yet',arrived:'Out of the water',parts:'Waiting for parts',work:'Being worked on',ready:'Ready to go'};
 const show=(id,quiet)=>{const L=Y.load(),b=L.find(x=>x.id===id),c=$('#card');if(!b){c.innerHTML=`<div><h3>No boat with that ticket</h3></div><p>Check the number on your paper ticket. It looks like B-104.</p>`;return}$('#tno').value=b.id;const i=Y.COLS.findIndex(k=>k[0]===b.col);$$('g[data-i]',R).forEach((g,j)=>{$('.w',g).classList.toggle('ok',j<=i&&(j===i||b.hist[Y.COLS[j][0]]));$('.n',g).classList.toggle('dim',j>i||(j<i&&!b.hist[Y.COLS[j][0]]))});goTo(stop[i]);
  const eta=b.parts.filter(p=>p.s==='ordered'),left=b.jobs.filter(j=>!j.done).length;c.innerHTML=`<div><h3>${esc(b.name)}</h3><p>${b.len} ft ${esc(b.type.toLowerCase())}, ticket ${b.id}</p><span class="st">${SAY[b.col]}</span><p>${b.col==='ready'?'Come and get it. The slip is clear until 4:30.':b.col==='due'&&b.in?`Booked for ${Y.day(b.in.day)}, ${b.in.slot}.`:`${b.col==='parts'&&eta.length?`${esc(eta[0].t)} due ${Y.day(eta[0].eta)}. `:''}${left?left+(left===1?' job':' jobs')+' to go. ':''}Promised for ${Y.day(b.promise)}.`}</p></div><ul>${[...b.log].reverse().slice(0,3).map(l=>`<li><small>${Y.time(l.at)}</small>${esc(l.t)}</li>`).join('')||'<li>No notes yet. They start when the boat is here.</li>'}</ul>`};
 $('#find').onsubmit=e=>{e.preventDefault();let v=$('#tno').value.trim().toUpperCase().replace(/^B?\s*-?\s*/,'');show('B-'+v.padStart(3,'0'))};const tr=()=>{$('#try').innerHTML=Y.load().filter(b=>['B-104','B-101','B-103'].includes(b.id)||!b.sample).slice(0,5).map(b=>`<button type="button">${b.id}</button>`).join(' ')};tr();$('#try').onclick=e=>{if(e.target.tagName==='BUTTON')show(e.target.textContent)};place(0);show('B-104');
 addEventListener('storage',e=>{if(e.key==='tv-marine-yard'){show($('#tno').value.toUpperCase());tr();mini()}});window.addEventListener('ticket',e=>{tr();show(e.detail);mini()})}

/* ================= the year ================= */
{const rs=$('#rose');rs.innerHTML=rose();$('#sea').innerHTML=[['000','Spring','Batteries, plugs, impeller, lights. A morning at the dock and you are first out.'],['090','Summer','Prop dings, dead plotters, overheating. We keep two lift slots a week for things that can’t wait.'],['180','Fall','Up, wash, look at the bottom. This is when small cracks are cheap.'],['270','Winter','Antifreeze, stabilizer, wrap. Bigger jobs go indoors, one at a time.']].map(([b,h,t])=>`<li><b>${b}°</b><div><h3>${h}</h3><p>${t}</p></div></li>`).join('');const L=$$('#sea li');K.pass('#year',p=>{const u=clamp((p-.22)/.5)*3;rs.style.transform=`rotate(${-90*u}deg)`;const i=Math.round(u);L.forEach((l,j)=>l.classList.toggle('on',j===i))})}

/* ================= the board, small and live ================= */
const mini=()=>{const B=Y.load(),C=['#dcecee','#cfe4ea','#f2e9cc','#bfdce6','#e3ecd2'];$('#mini').innerHTML=Y.COLS.map((c,i)=>`<span style="--c:${C[i]}"><b>${c[1]}</b>${B.filter(b=>b.col===c[0]).slice(0,4).map(b=>`<i><u>${b.id}</u><b>${esc(b.name)}</b><br>${b.len} ft, ${esc(b.tech)}</i>`).join('')}</span>`).join('')};mini();
/* ================= the form opens a ticket ================= */
K.form('#f',()=>{const el=$('#f').elements,v=k=>el[k].value.trim(),L=Y.load(),id=Y.next(L),ks=Object.keys(Q.on),lf=lift();const b={id,name:v('boat').split(',')[0].slice(0,34)||'New boat',type:'Boat',len:Q.len,engine:'',hours:null,owner:v('name'),phone:v('contact'),col:'due',spot:'',tech:Y.TECH[L.length%3],promise:Y.mid(Q.day+Math.max(1,Math.ceil(ks.reduce((n,k)=>n+hrs(k),0)/7))),jobs:ks.map(k=>({t:JB[k][0],h:Math.round(hrs(k)*10)/10,p:price(k),done:false})),parts:[],hist:{due:Date.now()},log:[{at:Date.now(),t:'From the website: '+v('problem')}],in:Q.slot===null?null:{day:Y.mid(Q.day),slot:hh(Q.slot)},lift:lf};L.push(b);Y.save(L);Q.tk=id;dispatchEvent(new CustomEvent('ticket',{detail:id}));return{ticket:id,jobs:Q.sum,visit:Q.when}});
$('#f').addEventListener('submit',()=>{$('#f .done').innerHTML=`<b>Saved in this demo as ticket ${Q.tk}.</b> Nothing was sent. <a href="#where">See it on “Where is my boat?”</a>, on the <a href="app.html">yard board</a>, or in the <a href="admin.html">owner’s admin page</a>.`});
})();
