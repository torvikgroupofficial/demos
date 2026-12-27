/* The dogs: builds each one from dogs.js (half a dog, mirrored here) with a skeleton, and poses it. */
(function(root){
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),PI=Math.PI,G={},MIR={};
const LOOK={golden:{eye:'#3a1f10',lid:0xc48a4a,col:0x1c2a4a},corgi:{eye:'#2e1a10',lid:0xcf7a35,col:0x2f7fd0},dalmatian:{eye:'#2f1c12',lid:0xd8d4cc,col:0xd8342c},dachshund:{eye:'#2a160c',lid:0x33292a,col:0x3e8e4e},husky:{eye:'#7db8e0',lid:0xd9d6d0,col:0xef7d2b},beagle:{eye:'#3a2010',lid:0xb56a34,col:0x7a4bb0}};
/* geometry */
function geo(T,name){if(G[name])return G[name];const D=root.DOGS,d=D.dogs[name],s=atob(d.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const v=new DataView(u.buffer),n=d.n,b=d.b;
 if(!MIR.m)MIR.m=D.names.map(k=>D.names.indexOf(/^ear/.test(k)?(k.endsWith('L')?'earR':'earL'):/^[fr][lr]\d/.test(k)?k[0]+(k[1]==='l'?'r':'l')+k[2]:k));
 const P=[],C=[],I=[],W=[],Q=[],mp=[],lin=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};let o=0;for(let i=0;i<n;i++){for(let a=0;a<3;a++){P.push(b[a]+v.getUint16(o,true)/65535*(b[a+3]-b[a]));o+=2}}
 for(let i=0;i<n*3;i++)C.push(lin(u[o++]));for(let i=0;i<n;i++){const w0=u[o+3],w1=u[o+4];I.push(u[o],u[o+1],u[o+2],0);W.push(w0/255,w1/255,(255-w0-w1)/255,0);o+=5}for(let i=0;i<d.t;i++){Q.push(v.getUint16(o,true));o+=2}
 let m=n;for(let i=0;i<n;i++){if(P[i*3+2]<1e-4){P[i*3+2]=0;mp[i]=i;continue}mp[i]=m++;P.push(P[i*3],P[i*3+1],-P[i*3+2]);C.push(C[i*3],C[i*3+1],C[i*3+2]);for(let a=0;a<3;a++)I.push(MIR.m[I[i*4+a]]);I.push(0);W.push(W[i*4],W[i*4+1],W[i*4+2],0)}
 for(let i=0;i<d.t;i+=3)Q.push(mp[Q[i]],mp[Q[i+2]],mp[Q[i+1]]);
 /* the middle line belongs to both sides, so its left and right bones must be equal */
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));g.setAttribute('rest',new T.Float32BufferAttribute(P,3));g.setIndex(Q);g.computeVertexNormals();/* how thick the neck really is where the collar sits */
 const c=d.collar,a0=Math.atan2(d.j[3][1]-d.j[2][1],d.j[3][0]-d.j[2][0]),sn=Math.sin(a0),cs=Math.cos(a0),B2=[1,-1].map(s=>{let lo=9,hi=-9,z=0;for(let i=0;i<P.length;i+=3){const x=P[i]-c[0],y=P[i+1]-c[1],h=x*cs+y*sn,q=x*sn-y*cs;if(h*s<0||Math.abs(h)>c[2]*.2||Math.hypot(q,P[i+2])>c[2]*1.55)continue;lo=Math.min(lo,q);hi=Math.max(hi,q);z=Math.max(z,Math.abs(P[i+2]))}return[lo,hi,z]});
 const f=1.075,ct=[(B2[0][1]-B2[0][0])/2*f,(B2[1][1]-B2[1][0])/2*f,Math.max(B2[0][2],B2[1][2])*f,(B2[0][0]+B2[0][1]+B2[1][0]+B2[1][1])/4];return G[name]={g,d,ct}}
const eyeTex=(T,c)=>{if(typeof document==='undefined')return null;const k=document.createElement('canvas');k.width=128;k.height=64;const x=k.getContext('2d');x.fillStyle='#17100d';x.fillRect(0,0,128,64);const g=x.createRadialGradient(64,32,3,64,32,17);g.addColorStop(0,c);g.addColorStop(.75,c);g.addColorStop(1,'#17100d');x.fillStyle=g;x.beginPath();x.arc(64,32,17,0,7);x.fill();x.fillStyle='#070505';x.beginPath();x.arc(64,32,c==='#7db8e0'?7:9,0,7);x.fill();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t};
/* short fur: fine streaks that follow the body, a soft edge, and a lamp of its own (uLit) for the night rooms */
function coat(T){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0});m.userData.lit={value:0};m.onBeforeCompile=s=>{s.uniforms.uLit=m.userData.lit;
 s.vertexShader='attribute vec3 rest;varying vec3 vRe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRe=rest;');
 s.fragmentShader=`varying vec3 vRe;uniform float uLit;float fh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float fu=fn(vRe*vec3(90.,240.,260.))*.6+fn(vRe*vec3(210.,420.,430.))*.4;diffuseColor.rgb*=.80+.40*fu;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float e1=fn(vRe*vec3(90.,240.,260.)+vec3(.0,.6,.0)),e2=fn(vRe*vec3(90.,240.,260.)+vec3(.6,0.,.6));normal=normalize(normal+vec3(e2-.5,e1-.5,0.)*.34);`).replace('#include <opaque_fragment>',`float rm=pow(1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))),2.6);outgoingLight+=diffuseColor.rgb*rm*.38;outgoingLight+=diffuseColor.rgb*vec3(1.35,.92,.55)*uLit*(.42+.5*saturate(normal.y+.25));
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'coat';return m}
/* one dog */
function make(T,name,o={}){const {g,d,ct:cs}=geo(T,name),L=LOOK[name],names=root.DOGS.names,par=root.DOGS.par,big=new T.Group();
 const ct=o.coat||coat(T);const sk=new T.SkinnedMesh(g,ct);sk.castShadow=true;sk.receiveShadow=true;sk.frustumCulled=false;
 const B={},bones=names.map((n,i)=>{const b=new T.Bone();b.name=n;const p=d.j[i],q=par[i]<0?[0,0,0]:d.j[par[i]];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);b.userData.p=b.position.clone();b.rotation.order='YZX';B[n]=b;return b});bones.forEach((b,i)=>{if(par[i]>=0)bones[par[i]].add(b)});sk.add(bones[0]);big.add(sk);big.updateMatrixWorld(true);sk.bind(new T.Skeleton(bones));
 const at=(bone,m,p)=>{const j=d.j[names.indexOf(bone)];m.position.set(p[0]-j[0],p[1]-j[1],p[2]-j[2]);B[bone].add(m);return m};
 const em=new T.MeshPhysicalMaterial({color:0xffffff,map:eyeTex(T,L.eye),roughness:.08,clearcoat:1,clearcoatRoughness:.05}),lm=new T.MeshStandardMaterial({color:L.lid,roughness:.9,side:2}),nm=new T.MeshPhysicalMaterial({color:0x17130f,roughness:.34,clearcoat:.6,clearcoatRoughness:.3});
 const lids=d.eye.map((p,i)=>{const s=p[2]>0?1:-1,e=at('head',new T.Mesh(new T.SphereGeometry(d.er,18,14),em),[p[0],p[1],p[2]]);e.rotation.y=-s*.62;const l=new T.Mesh(new T.SphereGeometry(d.er*1.12,14,8,0,PI*2,0,PI/2),lm),h=new T.Group();h.position.copy(e.position);h.rotation.y=-s*.62;h.add(l);B.head.add(h);const hl=new T.Mesh(new T.SphereGeometry(d.er*.2,8,6),new T.MeshBasicMaterial({color:0xffffff}));hl.position.set(d.er*.86,d.er*.42,d.er*.18);e.add(hl);return{l,e,hl}});
 const ns=at('head',new T.Mesh(new T.SphereGeometry(d.nr,16,12),nm),d.nose);ns.scale.set(.78,.76,1.02);ns.castShadow=true;
 /* tongue */const J=d.jaw,H=d.head,tg=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshPhysicalMaterial({color:0xe07a86,roughness:.35,clearcoat:.5}));at('jaw',tg,[H[0]+J[1][0]*.82,H[1]+J[1][1]+J[1][2]*.72,0]);tg.scale.set(J[1][2]*2.6,J[1][2]*.34,J[1][2]*.95);tg.rotation.z=-.34;
 /* collar and tag */const c=d.collar,nk=[d.j[3][0]-d.j[2][0],d.j[3][1]-d.j[2][1]],an=Math.atan2(nk[1],nk[0]);const cg=new T.Group();at('neck',cg,[c[0],c[1],0]);cg.rotation.z=an-PI/2;const cr=new T.Mesh(new T.CylinderGeometry(cs[0],cs[1],c[2]*.27,40,1,true),new T.MeshStandardMaterial({color:o.collar||L.col,roughness:.6,side:2}));cr.scale.z=cs[2]/Math.max(cs[0],cs[1]);cr.position.x=cs[3];cr.castShadow=true;cg.add(cr);
 const tag=new T.Mesh(new T.CylinderGeometry(c[2]*.3,c[2]*.3,c[2]*.05,24),new T.MeshStandardMaterial({color:0xd9f04b,roughness:.4,metalness:.1}));const tp=new T.Group();tp.position.set(cs[3]+Math.max(cs[0],cs[1])+c[2]*.05,-c[2]*.13,0);tp.rotation.z=-(an-PI/2);tag.rotation.z=PI/2;tag.position.y=-c[2]*.3;tp.add(tag);cg.add(tp);
 const tip=k=>new T.Vector3(...k);const foot={};for(const l of['fl','fr','rl','rr']){const j=d.j[names.indexOf(l+3)],f=l[0]==='f';foot[l]=[B[l+3],new T.Vector3((d.b[3]>.5?.03:.022),-j[1]+.004,0),B[l+3],new T.Vector3(-.012,-j[1]+.004,0)]}
 const mn=d.j[names.indexOf('chest')],rt=d.j[0];return{name,T,g:big,sk,B,d,lids,tongue:tg,tag,collar:cr,foot,coat:ct,H:mn[1],len:d.j[1][0]-d.j[0][0],s:{gait:0,run:0,ph:0,sit:0,down:0,sleep:0,yaw:0,pitch:0,roll:0,wag:0,wp:0,pant:1,br:0,air:0,tilt:0,blink:0,pl:0}}}
const v3={};
/* s: gait amount, run (0 trot, 1 gallop), ph phase, sit, down, sleep, head yaw/pitch/roll, wag amount + phase, pant, br breathing, air (body off the ground), tilt (nose up) */
function pose(D){const s=D.s,B=D.B,T=D.T,z=(b,v)=>{B[b].rotation.z=v},L=D.legs||(D.legs=D.H/D.len),short=D.H<.26;const sit=s.sit*(1-s.down),dn=s.down,st=1-sit-dn,g=s.gait*cl(st),r=s.run,sin=Math.sin,cos=Math.cos;
 const sp=.16*r*g*sin(s.ph+1.1);let rz=sit*(short?.5:.66)-sp*.9+s.tilt,cz=sit*.08+sp*1.6+dn*.05;
 z('root',rz);B.root.rotation.x=0;B.root.rotation.y=0;z('chest',cz);const nz=sit*.02-g*(.12+.22*r)-dn*.12-s.sleep*.72;z('neck',nz);
 const lvl=-(rz+cz+nz);z('head',lvl*(.92)+s.pitch-s.sleep*.2+g*r*.06*sin(s.ph));B.head.rotation.y=s.yaw*.62+s.sleep*.2;B.neck.rotation.y=s.yaw*.38+s.sleep*.35;B.head.rotation.x=s.roll;
 z('jaw',(1-s.pant)*.3+s.pant*.05*sin(s.br*7));
 /* legs */const A=(.42+.3*r)*g*(short?1.05:1),ph=s.ph,leg=(n,f,p)=>{const a=sin(p),c=cos(p),lift=Math.max(0,c);if(f){z(n+1,a*A-(rz+cz)*(sit>0?sit:0)-dn*(short?.55:.62)+A*.05);z(n+2,lift*A*1.25+dn*(short?1.75:1.85));z(n+3,-lift*A*1.5-Math.max(0,-a)*A*.35-dn*.75)}
  else{z(n+1,a*A*.95+sit*(short?-.05:.02)+dn*.62);z(n+2,-lift*A*1.15-sit*(short?.5:.62)-dn*(short?.72:.8));z(n+3,lift*A*1.2+sit*(short?1.2:1.32)+dn*(short?1.42:1.5))}
  B[n+1].rotation.x=0;if(!f){const o=n[1]==='l'?1:-1;B[n+1].rotation.x=-o*(sit*.2+dn*.24)}};
 const q=(a,b)=>a+(b-a)*r;leg('fl',1,ph+q(0,PI*.86));leg('fr',1,ph+q(PI,PI*1.12));leg('rl',0,ph+q(PI,-.16));leg('rr',0,ph+q(0,.2));
 /* tail */const w=s.wag*sin(s.wp),up=g*r;const nub=D.name==='corgi';B.tail1.rotation.y=w*(nub?.7:.42);B.tail2.rotation.y=w*.4;B.tail3.rotation.y=w*.35;z('tail1',sit*.5-dn*(D.name==='husky'?.1:-.2)+(D.name==='golden'?-.1:0)-up*.18-s.sleep*(-.3)+.06*g*sin(ph*2));z('tail2',up*.12*sin(ph)-sit*.12);z('tail3',up*.14*sin(ph-.6));
 /* ears */const e=g*r*(.5+.5*sin(ph+.4)),prick=D.name==='corgi'||D.name==='husky';for(const k of['L','R']){const o=k==='L'?1:-1;B['ear'+k].rotation.x=prick?o*(e*.1):-o*(e*.75+.05*g*sin(ph));z('ear'+k,prick?e*.45+s.sleep*.35:e*.12)}
 /* breathing */const b=1+.012*sin(s.br);B.chest.scale.set(1,b,b);B.neck.scale.set(1,1/b,1/b);
 D.tongue.visible=s.pant>.35;D.tongue.position.x=D.tx===undefined?(D.tx=D.tongue.position.x):D.tx+Math.sin(s.br*7)*.002;
 const cl0=Math.max(s.sleep,s.blink);D.lids.forEach(l=>{l.l.rotation.z=1.15-2.45*cl0;l.hl.visible=cl0<.5});
 /* put it on the ground: the lowest foot, elbow or belly touches y=0 */
 B.root.position.y=B.root.userData.p.y;D.sk.updateMatrixWorld(true);const inv=v3.m||(v3.m=new T.Matrix4());inv.copy(D.g.matrixWorld).invert();const t=v3.v||(v3.v=new T.Vector3());let lo=9;const chk=(bone,p)=>{t.copy(p).applyMatrix4(bone.matrixWorld).applyMatrix4(inv);if(t.y<lo)lo=t.y};
 for(const k in D.foot){const f=D.foot[k];chk(f[0],f[1]);chk(f[2],f[3])}
 if(sit+dn>.02){if(!D.belly){const j=D.d.j,n=root.DOGS.names,I=k=>n.indexOf(k);D.belly=[['chest',[j[1][0],.0,0]],['root',[j[0][0]-.02,0,0]],['fl2',[0,0,0]],['rl3',[0,0,0]]];const sh=D.H,by={golden:[.245,.325],corgi:[.075,.105],dalmatian:[.26,.36],dachshund:[.062,.1],husky:[.255,.33],beagle:[.145,.2]}[D.name],el=D.d.j[I('fl2')],hk=D.d.j[I('rl3')];D.belly=[[B.chest,new T.Vector3(0,by[0]-j[1][1],0)],[B.root,new T.Vector3(-.03,by[1]-j[0][1],0)],[B.fl2,new T.Vector3(0,-el[1]*.12,0)],[B.rl3,new T.Vector3(-hk[1]*.12,-hk[1]*.1,0)]]}for(const[bn,p]of D.belly)chk(bn,p)}
 B.root.position.y=B.root.userData.p.y-lo+s.air;}
root.PACK={make,pose,LOOK,geo,coat}})(typeof window==='undefined'?globalThis:window);
