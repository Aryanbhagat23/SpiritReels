// Our own animal people: a lion, a cobra, a pigeon and a cat. They use the same body, so every move, place and power works with them.
import * as T from 'three'
export function animal(q,L,{part,std,strands,hm,RB,mix,rnd}){
 const h=q.head,b=q.body,sk=mix(L.skin,L.skin,0),S=(c,r=.55,o={})=>std(c,{roughness:r,...o}),jaw=new T.Group(),V=(...a)=>new T.Vector3(...a),gold=S('#ffc93a',.24,{metalness:.7,emissive:'#6a3a00',emissiveIntensity:.3})
 const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const k=part(p,new T.SphereGeometry(r,26,18),m,x,y,z);k.scale.set(sx,sy,sz);return k}
 const flat=(pts,d,round=.04)=>{const s=new T.Shape();s.moveTo(...pts[0]);s.splineThru(pts.slice(1).map(p=>new T.Vector2(...p)));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:round,bevelThickness:round,bevelSegments:3,curveSegments:30})}
 h.add(jaw);let extra=()=>{}
 if(L.animal==='lion'){
  const cream=S('#f7e2b8',.7),fur=S(sk,.65),o=[];if(L.mane)
  for(let j=0;j<5;j++){const n=26-j*2,z=.4-j*.25;for(let i=0;i<n;i++){const a=(i+(j%2)/2)/n*6.2832+rnd(i+j*31)*.1,c=Math.cos(a),s=Math.sin(a),dn=s<0?1+.42*-s:1,r=(1.0+j*.07+rnd(i*3+j)*.16)*dn,sq=1/Math.max(Math.abs(c),Math.abs(s))**.45;o.push({p:[[c*.5*sq,s*.5*sq,z],[c*.82*sq,s*.82*sq,z-.02],[c*r*sq*.98,s*r*sq*.98-.05,z-.2]],w:.17,h:.11,c:mix(L.hair,j<1?'#f08a2c':'#2a0c06',j<1?.55+rnd(i)*.25:rnd(i*7+j)*.4)})}}
  if(o.length){const m=new T.Mesh(strands(o),hm);m.castShadow=m.receiveShadow=true;h.add(m)}
  for(const s of [-1,1]){ball(h,.24,fur,s*.58,.72,.3,1,1,.5);ball(h,.15,S('#8a3f2c',.8),s*.58,.71,.4,1,1,.35);ball(h,.21,cream,s*.165,-.27,.73,1.05,.82,.8);for(let i=0;i<3;i++)ball(h,.014,S('#6b3a1e'),s*(.15+.06*i),-.25-.05*(i%2),.9-.02*i)}
  const br=part(h,RB(.3,.34,.34,.1),fur,0,-.06,.64);br.rotation.x=-.18;const no=part(h,RB(.27,.14,.13,.055),S('#3a1a18',.25),0,-.135,.87);no.rotation.x=-.2
  part(h,RB(.5,.2,.2,.05),S('#5a1220',.6),0,-.4,.62)
  jaw.position.set(0,-.36,.52);ball(jaw,.2,cream,0,-.07,.15,1.15,.5,.95);for(const s of [-1,1]){const t=part(h,new T.ConeGeometry(.034,.11,10),S('#fffdf2',.3),s*.13,-.43,.83);t.rotation.x=Math.PI}
  const g=new T.Mesh(strands([-2,-1,0,1,2].map(i=>({p:[[i*.05,-.1,.2],[i*.07,-.2,.25],[i*.05,-.36+Math.abs(i)*.04,.22]],w:.08,h:.06,c:mix(L.hair,'#f08a2c',.3)}))),hm);if(L.mane)jaw.add(g)
 }
 if(L.animal==='cat'){
  const fur=S(sk,.65),dk=S(L.hair,.7),wh=S('#fbf6ee',.7),pink=S('#f59db0',.6),bl=S('#15151c',.5)
  for(const s of [-1,1]){const e=part(h,flat([[-.27,0],[-.16,.3],[.03,.62],[.2,.32],[.27,0],[0,-.06],[-.27,0]],.12,.04),fur,s*.42,.6,.02);e.rotation.z=-s*.16;e.scale.x=s;const n=part(h,flat([[-.16,.04],[-.09,.24],[.03,.44],[.12,.24],[.16,.04],[0,0],[-.16,.04]],.03,.02),pink,s*.42,.62,.19);n.rotation.z=-s*.16;n.scale.x=s
   ball(h,.2,wh,s*.15,-.3,.71,1.05,.78,.72);for(let i=0;i<3;i++){const w=part(h,new T.CylinderGeometry(.011,.005,.62,6),bl,s*.6,-.27-i*.075,.74);w.rotation.z=s*(1.42+i*.13);w.rotation.y=s*.25}
   for(const y of [-.02,.17])part(h,RB(.07,.075,.42,.03),dk,s*.63,y,.18)}
  for(const [x,l] of [[-.17,.2],[0,.3],[.17,.2]])part(h,RB(.085,l,.07,.03),dk,x,.62-l/2,.615);part(h,RB(.085,.06,.9,.03),dk,0,.64,.1);for(const s of [-1,1])part(h,RB(.085,.06,.7,.03),dk,s*.17,.64,.15)
  const no=part(h,RB(.17,.1,.1,.045),pink,0,-.19,.85);no.rotation.x=-.2;part(h,RB(.38,.16,.18,.05),S('#5a1220',.6),0,-.42,.61);jaw.position.set(0,-.38,.52);ball(jaw,.17,wh,0,-.06,.13,1.1,.5,.9);for(const s of [-1,1]){const t=part(h,new T.ConeGeometry(.026,.08,10),wh,s*.09,-.43,.81);t.rotation.x=Math.PI}
 }
 if(L.animal==='cobra'){
  const sc=S(sk,.38),be=S(L.belly||'#f3dc92',.6),dk=S(mix(sk,'#041a20',.45),.45)
  const P=[[0,-1.0],[.5,-.95],[.95,-.45],[1.28,.2],[1.2,.8],[.78,1.18],[0,1.3],[-.78,1.18],[-1.2,.8],[-1.28,.2],[-.95,-.45],[-.5,-.95],[0,-1]],k=.9
  part(h,flat(P,.12),sc,0,-.05,-.52);part(h,flat(P.map(([x,y])=>[x*.84,y*.86]),.05,.02),be,0,-.05,-.33)
  for(let i=0;i<8;i++){const y=-.62+i*.22,w=1.98*Math.sqrt(Math.max(.05,1-((y-.25)/1.12)**2));part(h,RB(w*.98,.035,.05,.015),S('#c99b3f',.7),0,y,-.27)}
  for(const s of [-1,1]){const r=part(h,new T.TorusGeometry(.26,.075,10,30),S(L.accent||'#ffd23f',.5),s*.4,.35,-.6);part(h,new T.SphereGeometry(.1,14,10),dk,s*.4,.35,-.6)}
  part(h,RB(.96,.27,.44,.125),sc,0,-.28,.68);part(h,RB(.82,.18,.28,.06),S('#5a1220',.6),0,-.4,.6)
  for(const s of [-1,1]){ball(h,.035,S('#0c2a2c'),s*.14,-.21,.895,1.2,.8,.5);const t=part(h,new T.ConeGeometry(.045,.2,12),S('#fffdf2',.25),s*.29,-.47,.8);t.rotation.x=Math.PI}
  for(let i=0;i<5;i++){const d=part(h,new T.OctahedronGeometry(.11),dk,0,.585-(i>2?.03*(i-2):0),.42-i*.2);d.scale.set(1.2,.35,1)}
  jaw.position.set(0,-.46,.42);part(jaw,RB(.88,.13,.46,.06),be,0,-.04,.2)
  const to=new T.Group();to.position.set(0,-.41,.74);h.add(to);const red=S('#ff3b5c',.4);part(to,RB(.09,.025,.42,.012),red,0,0,.2);for(const s of [-1,1]){const f=part(to,RB(.045,.022,.2,.01),red,s*.05,0,.47);f.rotation.y=s*.5}
  // a tail in place of the legs
  for(const l of [q.legL,q.legR])l.visible=false
  const tail=q.tailbase=new T.Group();q.g.add(tail);const c=new T.CatmullRomCurve3([V(0,2.12,0),V(0,1.5,.06),V(.05,.9,.05),V(.35,.52,-.35),V(1.15,.42,-.55),V(1.75,.4,.3),V(1.05,.38,1.3),V(-.5,.36,1.5),V(-1.75,.33,.75),V(-1.85,.28,-.55),V(-.9,.24,-1.45),V(.6,.2,-1.55),V(1.9,.2,-1.15),V(2.5,.42,-.5),V(2.62,.85,-.3)]),N=150,R=20,pos=[],col=[],ix=[],C=[new T.Color(sk),new T.Color(L.belly||'#f3dc92'),new T.Color(mix(sk,'#041a20',.42))],up=V(0,1,0)
  const F=c.computeFrenetFrames(N),D=V(),A=V(),B=V();for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u);A.crossVectors(Math.abs(t.y)>.75?V(0,0,1):up,t).normalize();if(Math.abs(t.y)>.75)A.set(1,0,0);B.crossVectors(t,A).normalize();const r=u<.14?.86-.34*(u/.14):.52*(1-((u-.14)/.86)**1.5)+.05;for(let j=0;j<=R;j++){const a=j/R*6.2832,x=Math.cos(a),y=Math.sin(a),w=u<.14?1+.12*(1-u/.14):1;D.copy(p).addScaledVector(A,x*r*w).addScaledVector(B,y*r*(u<.1?.72+u*2.8:1));if(D.y<.03)D.y=.03;pos.push(D.x,D.y,D.z);const belly=u<.17?y<-.35:false,band=Math.sin(u*150)>.72&&!belly;const k=band?C[2]:belly?C[1]:C[0];col.push(k.r,k.g,k.b)}}
  for(let i=0;i<N;i++)for(let j=0;j<R;j++){const p=i*(R+1)+j,n=p+R+1;ix.push(p,p+1,n,p+1,n+1,n)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('color',new T.Float32BufferAttribute(col,3));G.setIndex(ix);G.computeVertexNormals();part(tail,G,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide}),0,0,0)
  extra=(t,a,ph)=>{const k=(t*1.1+ph)%2.4,o=k<.5?Math.sin(k/.5*Math.PI):0;to.scale.z=Math.max(.01,o);to.visible=o>.05;to.rotation.x=Math.sin(t*38)*.16*o;const go=a==='walk'||a==='run';tail.rotation.y=Math.sin(t*(go?6:1.6)+ph)*(go?.3:.05);if(go)q.body.rotation.z+=Math.sin(t*6+ph)*.07}
 }
 if(L.animal==='pigeon'){
  const gr=S(sk,.7),dk=S(L.hair,.7),lt=S(mix(sk,'#ffffff',.35),.7),bk=S('#33343f',.35),pk=S('#ff8a7a',.5)
  // shining neck
  for(let i=0;i<3;i++){const k=part(h,new T.TorusGeometry(.5+i*.035,.13,14,44),S(['#7a5fd8','#27a583','#8a4fc0'][i],.24,{metalness:.5,emissive:['#2a1a80','#045a40','#4a1a80'][i],emissiveIntensity:.35}),0,-.52-i*.1,0);k.rotation.x=Math.PI/2;k.scale.set(1.12,1.05,1)}
  for(const s of [-1,1])ball(h,.085,S('#fff6ee',.8),s*.06,-.13,.69,1,.75,1.15)
  const be=part(h,new T.ConeGeometry(.2,.66,20),bk,0,-.25,.88);be.rotation.x=Math.PI/2+.3;be.scale.set(1.05,1,.72)
  jaw.position.set(0,-.3,.56);const lo=part(jaw,new T.ConeGeometry(.16,.5,18),S('#5a5c6a',.4),0,-.03,.24);lo.rotation.x=Math.PI/2;lo.scale.set(1.15,1,.5);part(h,RB(.2,.08,.16,.03),S('#7a1f30'),0,-.29,.64)
  const o=[];for(let i=0;i<5;i++)o.push({p:[[(i-2)*.07,.55,.1],[(i-2)*.12,.78,-.02],[(i-2)*.16,.98-Math.abs(i-2)*.07,-.3]],w:.11,h:.06,c:mix(sk,'#1a2036',i%2?.35:.15)});const tu=new T.Mesh(strands(o),hm);tu.castShadow=true;h.add(tu)
  // wings for arms
  for(const [a,s] of [[q.armL,-1],[q.armR,1]]){for(const k of a.children)k.visible=false;const w=new T.Group();w.position.set(-s*.04,.04,0);a.add(w);part(w,RB(.86,1.2,.86,.16),L.short?gr:S(mix(L.top,L.top,0),.8),0,-.2,0);const W=[];for(let i=0;i<5;i++){const c=(i-2)*s,f=part(w,flat([[0,.1],[.17,-.2],[.17,-.82],[0,-1.12],[-.17,-.82],[-.17,-.2],[0,.1]],.09,.045),i%2?dk:i===2?lt:gr,c*.16,-.72,-.04+(i%2)*.07);f.rotation.z=c*.2;f.scale.y=1-.07*Math.abs(i-2);W.push(f)}const cu=part(w,RB(.8,.18,.7,.08),S(L.accent||'#f2f2f6',.6),0,-.68,0);q['fan'+s]=W}
  // thin legs and toes
  for(const l of [q.legL,q.legR]){for(const k of l.children)k.visible=false;ball(l,.5,L.wear==='suit'||L.wear==='royal'?S(L.legs,.8):gr,0,-.18,0,.9,1.0,.85);part(l,new T.CylinderGeometry(.12,.11,1.5,14),pk,0,-1.12,0);for(const a of [-.55,0,.55]){const t=part(l,RB(.15,.13,.72,.06),pk,Math.sin(a)*.3,-1.92,.12+Math.cos(a)*.26);t.rotation.y=a}part(l,RB(.13,.12,.34,.05),pk,0,-1.92,-.2)}
  for(let i=0;i<5;i++){const f=part(b,flat([[0,0],[.22,-.4],[.2,-1.25],[0,-1.45],[-.2,-1.25],[-.22,-.4],[0,0]],.05,.02),i%2?dk:gr,(i-2)*.13,.35,-.5-(i%2)*.05);f.rotation.set(.75,0,(i-2)*.17)}
  extra=(t,a,ph)=>{if(a==='walk'||a==='run'||a==='idle'||a==='talk'||a==='stand')h.position.z=Math.max(0,Math.sin(t*(a==='idle'?2.3:9)+ph))**6*.2}
 }
 q.beast=(t,a,m,mood,ph)=>{const lo=a==='laugh'?.8:m==='a'?1:m==='b'?.5:mood==='shock'?.6:mood==='happy'?.12:0;jaw.rotation.x=lo*(L.animal==='pigeon'?.5:.46);extra(t,a,ph)}
}

// Things that people and animals can both wear.
export function outfit(q,L,{part,std,RB,mix}){
 const h=q.head,b=q.body,ac=L.accent||'#d8343a',S=(c,r=.55,o={})=>std(c,{roughness:r,...o}),gold=S('#ffc93a',.24,{metalness:.7,emissive:'#6a3a00',emissiveIntensity:.3})
 // things to wear
 if(L.shades){for(const s of [-1,1])part(h,RB(.46,.27,.08,.07),S('#0b0b12',.12,{metalness:.4}),s*.26,-.0,.685);part(h,RB(1.36,.06,.06,.02),gold,0,.12,.69)}
 if(L.chain){const n=22;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.5,x=Math.sin(a)*.72,y=1.95-Math.cos(a)*.95;const k=part(b,new T.TorusGeometry(.085,.034,8,16),gold,x,y,.56);k.rotation.set(0,(i%2)*1.1,a+1.57)}const d=part(b,new T.CylinderGeometry(.24,.24,.07,6),gold,0,1.95-.95-.24,.6);d.rotation.x=Math.PI/2}
 if(L.neckcloth){const m=S(ac,.95),w=S('#fff4e2',.95);const r=part(b,new T.TorusGeometry(.78,.17,12,36),m,0,1.93,0);r.rotation.x=1.45;r.scale.y=.8;for(const s of [-1,1]){part(b,RB(.36,1.15,.09,.035),m,s*.42,1.32,.57);for(let i=0;i<4;i++)part(b,RB(.37,.05,.1,.015),w,s*.42,.95+i*.24,.572);part(b,RB(.05,1.15,.1,.015),w,s*.42,1.32,.572)}}
 if(L.patches)for(const [x,y,c,r] of [[-.55,.45,'#c8463a',.12],[.5,1.0,'#3f7ac0',-.16],[.35,.28,'#e0a63a',.08]]){const p=part(b,RB(.44,.4,.05,.02),S(c,.95),x,y,.51);p.rotation.z=r;for(let i=0;i<8;i++){const a=i*Math.PI/4,k=part(p,RB(.09,.022,.03,.008),S('#fff2d8',.9),Math.max(-.2,Math.min(.2,Math.cos(a)*.3)),Math.max(-.18,Math.min(.18,Math.sin(a)*.3)),.025);k.rotation.z=a}}
 if(L.apron){const m=S(ac,.9);part(b,RB(1.36,1.25,.06,.03),m,0,.62,.53);part(b,RB(1.62,1.1,.06,.03),m,0,-.42,.56);part(b,RB(2.06,.13,1.06,.04),S(mix(ac,'#000000',.15),.9),0,.2,0);for(const s of [-1,1])part(b,RB(.12,.9,.05,.02),m,s*.6,1.6,.53);part(b,RB(.62,.4,.05,.03),S(mix(ac,'#000000',.1),.9),0,-.35,.6)}
 if(L.hat==='waiter'){const m=S('#ffffff',.85);part(h,RB(1.24,.36,.86,.1),m,0,.72,0);part(h,RB(1.3,.13,.92,.05),S(ac,.8),0,.58,0)}
 if(L.bowtie)for(const s of [-1,1]){const k=part(b,new T.ConeGeometry(.17,.32,4),S(ac,.6),s*.17,1.74,.58);k.rotation.z=s*Math.PI/2}
}
