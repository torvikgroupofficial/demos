/* Torvik demo kit: scroll scenes, 3D stage, demo forms. Nothing is sent anywhere, everything stays in this browser. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<760;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>clamp((p-a)/(b-a)),ease=t=>t*t*(3-2*t),out=t=>1-Math.pow(1-clamp(t),3),lerp=(a,b,t)=>a+(b-a)*t;
const back=t=>{t=clamp(t);const c=1.5;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
let sd=11;const rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647};
const K=window.K={$,$$,calm,small,clamp,seg,ease,out,lerp,back,rnd,site:document.documentElement.dataset.site};
/* storage */
const key=k=>'tv-'+K.site+'-'+k;
K.get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(key(k)));return v==null?d:v}catch(e){return d}};
K.put=(k,v)=>{try{localStorage.setItem(key(k),JSON.stringify(v))}catch(e){}};
K.rate=k=>{const r=(window.RATES||{})[k];return +(K.get('rates',{})[k]??(r?r[1]:0))};
K.money=n=>'$'+Math.round(n).toLocaleString('en-US');
/* scroll scenes */
const S=[];let run=0;
const tgt=s=>{const r=s.el.getBoundingClientRect();return s.pass?clamp((innerHeight-r.top)/(r.height+innerHeight)):clamp(-r.top/Math.max(1,r.height-innerHeight))};
const tick=()=>{let busy=false;for(const s of S){const t=tgt(s);if(s.cur===null||calm){if(s.cur!==t){s.cur=t;s.fn(t)}continue}if(s.cur===t)continue;s.cur+=(t-s.cur)*.13;if(Math.abs(t-s.cur)<.0004)s.cur=t;else busy=true;s.fn(s.cur)}run=busy?requestAnimationFrame(tick):0};
const kick=()=>{if(!run)run=requestAnimationFrame(tick)};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{S.forEach(s=>s.cur=null);kick()});
K.pin=(el,fn)=>{el=typeof el==='string'?$(el):el;if(el){S.push({el,fn,cur:null});kick()}};
K.pass=(el,fn)=>{el=typeof el==='string'?$(el):el;if(el){S.push({el,fn,cur:null,pass:1});kick()}};
/* captions inside a pinned scene: data-at="0.2,0.4" */
K.caps=(root,p)=>$$('[data-at]',root).forEach(e=>{const [a,b]=e.dataset.at.split(',').map(Number);e.classList.toggle('on',p>=a&&p<b)});
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
K.watch=()=>$$('[data-r]:not(.in)').forEach(e=>io.observe(e));K.watch();
/* phone menu */
const bg=$('.burger'),nv=$('.nav');if(bg&&nv){const set=o=>{nv.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o)};bg.onclick=()=>set(!nv.classList.contains('open'));$$('a',nv).forEach(a=>a.addEventListener('click',()=>set(false)));addEventListener('keydown',e=>e.key==='Escape'&&set(false))}
/* demo form */
K.form=(f,extra)=>{f=typeof f==='string'?$(f):f;f.addEventListener('submit',e=>{e.preventDefault();const o={};new FormData(f).forEach((v,k)=>o[k]=String(v).slice(0,300));const L=K.get('leads',[]);L.unshift({at:Date.now(),status:'New',mine:1,...o,...(extra?extra():{})});K.put('leads',L.slice(0,40));f.classList.add('sent');const m=$('.done',f)||f.appendChild(Object.assign(document.createElement('div'),{className:'done'}));m.setAttribute('role','status');m.innerHTML='<b>Saved in this demo.</b> Nothing was sent. <a href="admin.html">See it in the owner’s admin page</a>'})};
/* 3D stage */
K.stage=(host,o={})=>{host=typeof host==='string'?$(host):host;const T=window.THREE;if(!T||!host)return null;const cv=document.createElement('canvas');cv.className='gl';cv.setAttribute('aria-hidden','true');let R;
 try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){host.classList.add('nogl');return null}
 host.appendChild(cv);R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:1.75));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=o.exposure||1;
 if(o.shadow!==false){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap}
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||35,1,.1,200);let fr=null,vis=false,id=0,last=0;const st={T,R,S:sc,C:cam,cv,host,w:1,h:1,dirty:true};
 const size=()=>{const w=host.clientWidth||1,h=host.clientHeight||1;st.w=w;st.h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();st.dirty=true;o.resize&&o.resize(st);draw(performance.now())};
 const draw=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;fr&&fr(t/1000,dt);R.render(sc,cam)};
 const loop=t=>{id=0;if(!vis||document.hidden)return;draw(t);id=requestAnimationFrame(loop)};const go=()=>{if(vis&&!id&&!calm)id=requestAnimationFrame(loop)};
 st.frame=f=>{fr=f;size()};st.poke=()=>{if(calm&&vis)requestAnimationFrame(draw)};
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;go();if(calm&&vis)draw(performance.now())}).observe(host);document.addEventListener('visibilitychange',go);new ResizeObserver(size).observe(host);
 /* soft studio reflections */
 if(o.env!==false){const e=new T.Scene();e.background=new T.Color(o.envBg||0x9aa4b0);const g=new T.BoxGeometry(1,1,1),b=(x,y,z,sx,sy,sz,c,i)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);e.add(m)};b(0,-6,0,40,1,40,o.envFloor||0x8a8378,.7);if(o.tubes)for(let i=-2;i<3;i++)b(0,7,i*2.6,11,.2,.32,0xffffff,3);else b(0,9,0,9,.3,5,0xffffff,5);b(-9,3,2,.3,6,8,0xffffff,2.4);b(9,3,-3,.3,5,6,0xffffff,1.6);b(0,3,10,12,3,.3,0xffffff,1.1);const pm=new T.PMREMGenerator(R);sc.environment=pm.fromScene(e,.03).texture;pm.dispose()}
 const mats={};
 st.mat=(c,r=.8,m=0,x)=>{if(x)return new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...x});const k=c+'_'+r+'_'+m;return mats[k]||(mats[k]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}))};
 st.mesh=(g,m,p=[0,0,0],par=sc)=>{const q=new T.Mesh(g,m);q.position.set(...p);q.castShadow=q.receiveShadow=true;par.add(q);return q};
 st.box=(w,h,d,m,p,par)=>st.mesh(new T.BoxGeometry(w,h,d),m,p,par);
 st.rbox=(w,h,d,r,m,p,par)=>{const s=new T.Shape(),x=w/2-r,y=d/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const b=Math.min(.04,h/4,r/2),g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h/2+b,0);return st.mesh(g,m,p,par)};
 st.cyl=(a,b,h,m,p,par,n=24)=>st.mesh(new T.CylinderGeometry(a,b,h,n),m,p,par);
 st.sun=(c,i,p,s=9)=>{const l=new T.DirectionalLight(c,i);l.position.set(...p);l.castShadow=true;const q=l.shadow;q.mapSize.set(small?1024:2048,small?1024:2048);q.camera.left=q.camera.bottom=-s;q.camera.right=q.camera.top=s;q.camera.far=60;q.bias=-.0006;q.normalBias=.03;sc.add(l,l.target);return l};
 st.sky=(a,b,i)=>{const l=new T.HemisphereLight(a,b,i);sc.add(l);return l};
 st.group=(p=[0,0,0],par=sc)=>{const g=new T.Group();g.position.set(...p);par.add(g);return g};
st.env=i=>sc.traverse(o=>{if(o.material&&'envMapIntensity' in o.material)o.material.envMapIntensity=i});
 st.look=(x,y,z,a,b,c)=>{cam.position.set(x,y,z);cam.lookAt(a,b,c)};
 return st};
/* canvas texture */
K.tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
/* Torvik credit, on every page */
const pre=document.documentElement.dataset.kit||'kit/';
document.body.insertAdjacentHTML('beforeend',`<a class="tv-badge" href="https://torvikgroupofficial.github.io/" target="_blank" rel="noopener"><img src="${pre}torvik.webp" alt="Torvik Group" width="112" height="28"><span>Concept demo</span></a>`);
const ft=$('footer');if(ft)ft.insertAdjacentHTML('beforeend',`<div class="tv-foot"><img src="${pre}torvik.webp" alt="Torvik Group logo" width="224" height="56" loading="lazy"><p><b>Concept demo by Torvik Group.</b> “${document.documentElement.dataset.name}” is a made-up name. Prices, projects and requests on this page are samples, and forms send nothing. <a href="https://torvikgroupofficial.github.io/" target="_blank" rel="noopener">Made by Torvik Group</a></p></div>`);
})();
