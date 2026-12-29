// Mesin grafis: tekstur prosedural, satu material PBR serbaguna, pembuat geometri, dan mesh organik dari SDF.
const T=THREE,PI=Math.PI,$=i=>document.getElementById(i),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},pick=a=>a[rnd()*a.length|0];
T.ColorManagement.legacyMode=false;
const lin=c=>new T.Color(c); // warna CSS -> linear

/* ---------- jenis permukaan (lapisan tekstur) ---------- */
const K_={PAINT:0,WOOD:1,METAL:2,PLASTER:3,STONE:4,ROOF:5,CLOTH:6,ASPHALT:7,DIRT:8,GRASS:9,MARBLE:10,CARPET:11,PAVER:12,SAND:13,WINDOW:14,LAMP:15,WATER:16,FACADE:17,SKIN:18};
const TS=512,TL=14;
function vnoise(cells,sd){const g=new Float32Array(cells*cells);let s=sd*7919+13;for(let i=0;i<g.length;i++){s=(s*16807)%2147483647;g[i]=s/2147483647}
 const o=new Float32Array(TS*TS),k=cells/TS;for(let y=0;y<TS;y++){const fy=y*k,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0*cells,b=((y0+1)%cells)*cells;for(let x=0;x<TS;x++){const fx=x*k,x0=fx|0,x1=(x0+1)%cells,tx=fx-x0,sx=tx*tx*(3-2*tx);const p=g[a+x0]+(g[a+x1]-g[a+x0])*sx,q=g[b+x0]+(g[b+x1]-g[b+x0])*sx;o[y*TS+x]=p+(q-p)*sy}}return o}
function fbm(c,oct,sd){const o=new Float32Array(TS*TS);let a=.5,t=0;for(let i=0;i<oct;i++){const n=vnoise(c<<i,sd+i);for(let j=0;j<o.length;j++)o[j]+=n[j]*a;t+=a;a*=.55}let mn=9,mx=-9;for(const v of o){if(v<mn)mn=v;if(v>mx)mx=v}for(let j=0;j<o.length;j++)o[j]=(o[j]-mn)/(mx-mn);return o}
const NF=fbm(4,6,1),NG=fbm(8,5,31),NW=vnoise(256,77),NX=vnoise(512,99);
const at=(f,x,y)=>f[((y&511)<<9)+(x&511)];
function voro(n,sd){const r=(x,y,k)=>{const s=Math.sin(((x+n)%n)*127.1+((y+n)%n)*311.7+k*74.7+sd)*43758.5;return s-Math.floor(s)},o=new Float32Array(TS*TS),id=new Float32Array(TS*TS),c=TS/n;for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const fx=x/c,fy=y/c,ix=fx|0,iy=fy|0;let a=9,b=9,q=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const dx=ix+i+.15+.7*r(ix+i,iy+j,1)-fx,dy=iy+j+.15+.7*r(ix+i,iy+j,2)-fy,d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;q=r(ix+i,iy+j,3)}else if(d<b)b=d}const p=y*TS+x;o[p]=b-a;id[p]=q}return[o,id]}
const TEX=(()=>{
 const D=new Uint8Array(TS*TS*4*TL),[ve,vi]=voro(6,3);
 const put=(l,f)=>{let o=l*TS*TS*4;for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const c=f(x,y,y*TS+x);D[o++]=clamp(c[0],0,1)*255;D[o++]=clamp(c[1],0,1)*255;D[o++]=clamp(c[2],0,1)*255;D[o++]=clamp(c[3],0,1)*255}};
 const g=(v,h,w=0)=>[v+w,v,v-w,h];
 put(0,(x,y,i)=>g(.8+.06*NF[i]-(at(NX,x,y>>5)>.985?.08:0),.5+.05*NF[i]));
 put(1,(x,y)=>{const b=x>>6,e=x&63,t=at(NW,b*37,5),gr=at(NG,x*5+b*97,(y>>2)+b*61),f=at(NX,x*2,(y>>4)+b*9);if(e<2)return g(.22,.0);const v=.5+.28*t+.22*(gr-.5)+.1*(f-.5);return[v*1.06,v,v*.92,.55+.25*gr]});
 put(2,(x,y,i)=>g(.74+.1*at(NX,x>>5,y)+.06*NF[i],.5+.08*at(NX,x>>5,y)));
 put(3,(x,y,i)=>{const s=at(NG,x,y>>4),st=sstep(.62,.95,s)*.16,c=Math.abs(NG[i]-.52)<.006&&NF[i]>.6?.2:0,v=.83+.1*(NF[i]-.5)-st-c;return[v+.01,v,v-.025-st*.2,.5+.25*NG[i]+.15*NX[i]-c]});
 put(4,(x,y,i)=>{const e=sstep(.03,.13,ve[i]),v=(.42+.3*vi[i]+.22*(NG[i]-.5)+.1*(NX[i]-.5))*e+.36*(1-e);return[v*(1.02+.06*vi[i]),v,v*.94,e*(.6+.3*NG[i])]});
 put(5,(x,y)=>{const r=y>>6,xx=x+(r&1)*32,e=xx&63,f=(y&63)/63,c=(xx>>6)&7,t=at(NW,c*31+r*17,r*53),h=Math.sin(e/63*PI),v=(.5+.3*t+.18*(at(NG,x,y)-.5))*(.55+.45*h)*(f>.93?.35:.72+.28*f);return[v*1.05,v,v*.95,h*.55+f*.4]});
 put(6,(x,y,i)=>{const w=((x^y)&2)?.03:0,r=1-Math.abs(NF[i]*2-1);return g(.76+w+.08*r,.3+.6*NF[i])});
 put(7,(x,y,i)=>{const s=NX[i],p=NF[i],c=Math.abs(NG[i]-.5)<.007&&p>.58?.18:0,v=.52+.26*(s-.5)+.22*(p-.5)-c;return[v+.012,v,v-.012,.45+.45*s-c*2]});
 put(8,(x,y,i)=>{const p=sstep(.8,.9,NW[i]),v=.56+.3*(NG[i]-.5)+.12*(NX[i]-.5)+p*.16;return[v*1.04,v,v*.92,.35+.3*NG[i]+p*.35]});
 put(9,(x,y,i)=>{const b=at(NX,x,y>>2),q=NG[i],v=.42+.34*(b-.5)+.3*(q-.5)+.1*NF[i];return[v*(1+.35*(NF[i]-.5)),v,v*.86,b*.8]});
 put(10,(x,y,i)=>{const e=Math.min(x&255,y&255);if(e<3)return[.5,.46,.4,.1];const o=((x>>8)+(y>>8))&1,n=NF[((y&511)<<9)+((x+o*200)&511)],vn=Math.abs(Math.sin((x*.5+y+o*99)*.018+n*11));const v=.92-.22*Math.pow(1-vn,7)-(o?.12:0);return[v,v*.985,v*.955,.52]});
 put(11,(x,y,i)=>{const u=(x&127)-64,v=(y&127)-64,d=Math.hypot(u,v),a=Math.atan2(v,u),f=NX[i]*.08,r=34+12*Math.cos(a*8);let c=[.16,.025,.05];if(d<r)c=[.34,.05,.08];if(Math.abs(d-r)<3||Math.abs(d-14)<2)c=[.62,.4,.13];if(d<9)c=[.08,.12,.2];if(Math.abs(u)+Math.abs(v)>118)c=[.62,.4,.13];return[c[0]+f,c[1]+f*.7,c[2]+f*.7,.3+.5*NX[i]]});
 put(12,(x,y,i)=>{const r=y>>5,xx=x+(r&1)*32,e=Math.min(xx&63,63-(xx&63),y&31,31-(y&31)),t=at(NW,((xx>>6)&7)*29+r*7,r*41);if(e<1.5)return g(.3,.05,.01);const v=.52+.22*t+.16*(NG[i]-.5)+.1*(NX[i]-.5);return[v*1.03,v,v*.95,.6+.2*NX[i]]});
 put(13,(x,y,i)=>{const r=.5+.5*Math.sin(y*.147+NF[i]*9),v=.76+.07*r+.1*(NX[i]-.5);return[v*1.02,v,v*.93,.35*r+.3*NX[i]]});
 const t=new T.DataArrayTexture(D,TS,TS,TL);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
const NOISE=(()=>{const D=new Uint8Array(TS*TS*4);for(let i=0;i<TS*TS;i++){D[i*4]=NF[i]*255;D[i*4+1]=NG[i]*255;D[i*4+2]=NW[i]*255;D[i*4+3]=NX[i]*255}const t=new T.DataTexture(D,TS,TS);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();

/* ---------- material serbaguna ---------- */
const U={uTex:{value:TEX},uTime:{value:0},uNight:{value:0},uWet:{value:0}};
function uber(mask){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute vec4 aK;varying vec4 vK;varying vec2 vU2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vU2=uv;');
  s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray uTex;uniform float uTime,uNight,uWet;float gW=0.;varying vec4 vK;varying vec2 vU2;\nfloat gH,gR,gM;vec3 gE;float h21(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   int k=int(vK.x+.5);gR=vK.y;gM=vK.z;gE=vec3(0.);gH=.5;
   if(k<14){
    const float SC[14]=float[14](1.,1.6,1.,4.,2.6,2.2,.7,3.2,3.,3.,4.,4.,2.6,4.);
    vec2 q=vU2/SC[k];vec4 t=texture(uTex,vec3(q,float(k)));float mac=texture(uTex,vec3(vU2/31.,3.)).a;
    if(k==11)diffuseColor.rgb*=t.rgb;else diffuseColor.rgb*=t.rgb*t.rgb*1.45*(.72+.55*mac);
    gH=t.a;gR=clamp(gR+(.5-t.a)*.22,.04,1.);
   }else if(k==14){float hh=h21(vec2(vK.w,3.1));gE=mix(vec3(1.,.55,.2),vec3(1.,.78,.5),hh)*uNight*step(.32,hh)*2.2*diffuseColor.r;diffuseColor.rgb=vec3(.02,.03,.04);gR=.08;gM=.35;}
   else if(k==15){gE=diffuseColor.rgb*(vK.w+uNight*vK.w*3.);}
   else if(k==16){float a=texture(uTex,vec3(vU2/7.+uTime*vec2(.02,.013),6.)).a,b=texture(uTex,vec3(vU2.yx/4.3-uTime*vec2(.017,.026),6.)).a;gH=(a+b)*.5;gR=.06;gM=0.;diffuseColor.rgb*=.75+.5*gH;}
   else if(k==17){vec2 c=vU2/vec2(3.1,3.3),f=fract(c),id=floor(c);float w=step(.16,f.x)*step(f.x,.84)*step(.24,f.y)*step(f.y,.84),r=h21(id+vK.w);vec4 t=texture(uTex,vec3(vU2/5.,3.));diffuseColor.rgb*=t.rgb*1.1;
    if(w>.5){diffuseColor.rgb=vec3(.03,.045,.06)*(.6+f.y);gR=.1;gM=.4;gE=mix(vec3(1.,.6,.25),mix(vec3(.6,.8,1.),vec3(1.,.5,.35),step(.5,fract(r*7.))),step(.75,fract(r*13.)))*uNight*step(.62,r)*(.35+.9*fract(r*31.));}
    else if(f.y<.1){diffuseColor.rgb*=1.25;}}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <normal_fragment_maps>',`{float st=${mask?'.004':'.022'};if(k==6||k==18)st=${mask?'.004':'.012'};if(k==7)st=.007;if(k==13||k==11)st=.01;if(k==1)st=.007;if(k==16)st=.16;if(k==10||k==0||k==2)st=.003;if(k>13&&k!=16)st=0.;
   ${mask?'':`float uf=smoothstep(.9,.985,dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
   if(k==7||k==12||k==1||k==4||k==8||k==10){float pd=smoothstep(.36,.6,texture(uTex,vec3(vU2/13.,3.)).a),ww=uWet*uf;gW=ww*(.42+.58*pd);diffuseColor.rgb*=1.-.52*ww;roughnessFactor=mix(roughnessFactor,mix(.3,.06,pd),ww);st*=1.-.8*gW;if(k==10)gW=max(gW,uf*.5);}
   if(k==16)gW=uf*.6;`}
   vec2 dH=vec2(dFdx(gH),dFdy(gH))*st;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*R1+dH.y*R2));}`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')
  .replace('#include <dithering_fragment>',mask?'gl_FragColor.a=0.;':'gl_FragColor.a=1.-gW*.4;')};
 m.customProgramCacheKey=()=>'uber'+(mask?1:0);return m}
const MAT=uber(false),KMAT=uber(true); // KMAT: alfa 0 = tidak ikut blur kecepatan

/* ---------- geometri ---------- */
function face(g){g.fn=Float32Array.from(g.attributes.normal.array);return g}
const G={box:face(new T.BoxGeometry(1,1,1)),cyl:new T.CylinderGeometry(.5,.5,1,16),tube:new T.CylinderGeometry(.5,.5,1,8,1,true),cone:new T.ConeGeometry(.5,1,16),sph:new T.SphereGeometry(.5,20,14),lsp:new T.SphereGeometry(.5,10,7),half:new T.SphereGeometry(.5,20,10,0,2*PI,0,PI/2),tor:new T.TorusGeometry(.5,.05,10,32),thin:new T.TorusGeometry(.5,.022,8,32),arc:new T.TorusGeometry(.5,.028,8,24,PI),cap:new T.CylinderGeometry(.4,.5,1,16)};
{const v=new T.Vector3,q=new T.Vector3,mk=(e,r,sg)=>{const g=face(new T.BoxGeometry(1,1,1,sg,sg,sg)),p=g.attributes.position;if(sg==3)for(let i=0;i<p.count*3;i++){const a=p.array[i];if(Math.abs(a)<.4)p.array[i]=Math.sign(a)*e}const h=g.clone();h.fn=g.fn;const P=h.attributes.position,N=h.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.copy(v).clampScalar(-e,e);v.sub(q).normalize();N.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);P.setXYZ(i,q.x,q.y,q.z)}return h};G.rb=mk(.44,.06,3);G.soft=mk(.3,.2,6);G.bag=mk(.26,.24,3)}
{ // atap limasan & pelana satuan: alas 1x1, tinggi 1
 const mk=(r,ov)=>{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-r,1,0],f=[r,1,0],P=[],N=[],I=[];const tri=(...q)=>{const A=new T.Vector3(...q[0]),n=new T.Vector3(...q[1]).sub(A).cross(new T.Vector3(...q[2]).sub(A)).normalize();const o=P.length/3;for(const p of q){P.push(...p);N.push(n.x,n.y,n.z)}for(let i=2;i<q.length;i++)I.push(o,o+i-1,o+i)};tri(a,b,f,e);tri(c,d,e,f);tri(b,c,f);tri(d,a,e);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);g.slope=1;return g};G.hip=mk(.22);G.gable=mk(.5)}
const M4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S3=new T.Vector3,C=new T.Color,N3=new T.Matrix3,V2=new T.Vector3,Y1=new T.Vector3(0,1,0);
class Batch{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.k4=[];this.i=[];this.b=new T.Matrix4;this.s=[0,.6,0,0];this.bs=1}
 at(x=0,y=0,z=0,ry=0,s=1){this.b.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),S3.set(s,s,s));this.bs=s;return this}
 k(kind,r=.75,m=0,w=0){this.s=[kind,r,m,w];return this}
 add(g,w,h,d,x,y,z,col,rx=0,ry=0,rz=0){
  if(typeof g=='string')g=G[g];const L=new T.Matrix4().compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S3.set(w,h,d));
  C.set(col);const o=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,uv=g.attributes.uv,NL=new T.Matrix3().getNormalMatrix(L),NB=new T.Matrix3().getNormalMatrix(this.b),cc=(Math.abs(w)+Math.abs(d))*1.57;
  const cy=C.r,cg=C.g,cb=C.b;
  for(let k=0;k<P.count;k++){V.fromBufferAttribute(P,k);
   if(g.fn){const a=Math.abs(g.fn[k*3]),b=Math.abs(g.fn[k*3+1]);if(a>.5)this.u.push(V.z*d+z,V.y*h+y);else if(b>.5)this.u.push(V.x*w+x,V.z*d+z);else this.u.push(V.x*w+x,V.y*h+y);V.applyMatrix4(L)}
   else if(g.slope){V.applyMatrix4(L);V2.fromBufferAttribute(N,k).applyMatrix3(NL).normalize();const t=new T.Vector3().crossVectors(Y1,V2).normalize(),b=new T.Vector3().crossVectors(V2,t);this.u.push(V.dot(t),-V.dot(b))}
   else if(uv){this.u.push(uv.getX(k)*cc+x,uv.getY(k)*h+y);V.applyMatrix4(L)}
   else{V.applyMatrix4(L);this.u.push(V.x+V.z*.7,V.y+V.z*.3)}
   V.applyMatrix4(this.b);this.p.push(V.x,V.y,V.z);V2.fromBufferAttribute(N,k).applyMatrix3(NL).applyMatrix3(NB).normalize();this.n.push(V2.x,V2.y,V2.z);this.c.push(cy,cg,cb);this.k4.push(...this.s)}
  for(const k of g.index.array)this.i.push(o+k);return this}
 rod(a,b,r,col){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);return this.add('tube',r*2,l,r*2,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,col,Math.acos(clamp(dy/l,-1,1)),0,0,Math.atan2(dx,dz))}
 quad(a,b,c,d,col,uw=1,vh=1){const o=this.p.length/3,A=new T.Vector3(...a),n=new T.Vector3(...b).sub(A).cross(new T.Vector3(...(a[0]==d[0]&&a[1]==d[1]&&a[2]==d[2]?c:d)).sub(A)).transformDirection(this.b);C.set(col);[a,b,c,d].forEach((p,i)=>{V.set(...p).applyMatrix4(this.b);this.p.push(V.x,V.y,V.z);this.n.push(n.x,n.y,n.z);this.c.push(C.r,C.g,C.b);this.u.push(i==1||i==2?uw:0,i>1?vh:0);this.k4.push(...this.s)});this.i.push(o,o+1,o+2,o,o+2,o+3);return this}
 geo(){const g=new T.BufferGeometry,f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);f('aK',this.k4,4);g.setIndex(this.i);return g}
 mesh(mat=MAT,sh=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=sh;return m}
}
// rod dengan orientasi yaw sesudah pitch
Batch.prototype.rod=function(a,b,r,col){const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),l=D.length();const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(Y1,D.normalize()));return this.add('tube',r*2,l,r*2,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,col,e.x,e.y,e.z)};

/* ---------- daun berbasis kartu ---------- */
const LEAF=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const leaf=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-w,l,0);g.quadraticCurveTo(l*.4,w,0,0);g.fill();g.strokeStyle='rgba(255,255,220,.25)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.restore()};
 const gr=()=>{const v=70+r()*120;return`rgb(${v*.72|0},${v|0},${v*.36|0})`};
 // 0 rimbun pohon
 g.save();g.beginPath();g.rect(4,4,504,504);g.clip();for(let i=0;i<330;i++){const a=r()*7,d=Math.sqrt(r())*205;leaf(256+Math.cos(a)*d,256+Math.sin(a)*d,r()*7,34+r()*26,9+r()*6,gr())}g.restore();
 // 1 pelepah palem: tumbuh dari kiri ke kanan
 g.strokeStyle='#7d8a3c';g.lineWidth=7;g.beginPath();g.moveTo(516,256);g.lineTo(1010,256);g.stroke();for(let i=0;i<58;i++){const x=530+i*8.2,l=(200*Math.sin((i+7)/66*PI)+24);for(const d of[-1,1])leaf(x,256,d*(1.12-.35*i/58),l,7,gr())}
 // 2 rumput
 for(let i=0;i<70;i++){const x=40+r()*430,h=150+r()*320,b=(r()-.5)*150;g.strokeStyle=gr();g.lineWidth=4+r()*5;g.beginPath();g.moveTo(x,1018);g.quadraticCurveTo(x,1018-h*.6,x+b,1018-h);g.stroke()}
 // 3 semak berbunga
 g.save();g.beginPath();g.rect(516,516,504,504);g.clip();for(let i=0;i<260;i++){const a=r()*7,d=Math.sqrt(r())*200;leaf(768+Math.cos(a)*d,768+Math.sin(a)*d,r()*7,30+r()*22,10,gr())}for(let i=0;i<34;i++){const a=r()*7,d=Math.sqrt(r())*190,x=768+Math.cos(a)*d,y=768+Math.sin(a)*d;g.fillStyle=['#ff4f7a','#ff8fb0','#ffd0dc'][i%3];for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*9,y+Math.sin(k*1.26)*9,8,0,7);g.fill()}g.fillStyle='#ffe07a';g.beginPath();g.arc(x,y,5,0,7);g.fill()}g.restore();
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})();
const LMAT=new T.MeshStandardMaterial({map:LEAF,alphaTest:.42,side:T.DoubleSide,vertexColors:true,roughness:.75});
LMAT.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.vertexShader='uniform float uTime;attribute float aW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=position.x*.35+position.z*.3;transformed+=vec3(sin(uTime*1.7+ph),.35*sin(uTime*2.3+ph*2.),cos(uTime*1.4+ph))*.09*aW;');
 // normal dua sisi disamakan agar tajuk terlihat bervolume
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(.05,.07,.02);')};
class Leaves{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.w=[];this.i=[]}
 q(P,cell,N,col,w=[1,1,1,1]){const o=this.p.length/3,u0=(cell&1)*.5,v0=cell<2?.5:0;C.set(col);const uv=[[0,0],[1,0],[1,1],[0,1]];P.forEach((p,i)=>{this.p.push(...p);const n=Array.isArray(N[0])?N[i]:N;this.n.push(n[0],n[1],n[2]);this.c.push(C.r,C.g,C.b);this.u.push(u0+.004+uv[i][0]*.492,v0+.004+uv[i][1]*.492);this.w.push(w[i])});this.i.push(o,o+1,o+2,o,o+2,o+3)}
 blob(cx,cy,cz,rx,ry,rz,n,s,col,cell=0){for(let i=0;i<n;i++){const a=rnd()*7,z=rnd()*2-1,r=Math.sqrt(1-z*z),d=.62+.38*rnd(),nx=r*Math.cos(a),ny=z,nz=r*Math.sin(a),x=cx+nx*rx*d,y=cy+ny*ry*d,q=cz+nz*rz*d;const t=rnd()*7,e=(rnd()-.5)*1.6,ux=Math.cos(t),uz=Math.sin(t),vx=-uz*Math.sin(e),vy=Math.cos(e),vz=ux*Math.sin(e),k=s*(.75+rnd()*.5)/2,N=[nx*.8,ny*.6+.45,nz*.8],sh=.62+.5*(ny*.5+.5)*d;C.set(col);const cc='#'+C.clone().multiplyScalar(sh*(.85+rnd()*.3)).getHexString();this.q([[x-(ux+vx)*k,y-vy*k,q-(uz+vz)*k],[x+(ux-vx)*k,y-vy*k,q+(uz-vz)*k],[x+(ux+vx)*k,y+vy*k,q+(uz+vz)*k],[x-(ux-vx)*k,y+vy*k,q-(uz-vz)*k]],cell,N,cc)}}
 tuft(x,y,z,h,col,cell=2){for(let i=0;i<2;i++){const a=rnd()*3.14,c=Math.cos(a)*h*.6,s=Math.sin(a)*h*.6;this.q([[x-c,y-.04,z-s],[x+c,y-.04,z+s],[x+c,y+h,z+s],[x-c,y+h,z-s]],cell,[0,1,0],col,[0,0,1,1])}}
 frond(x,y,z,a,l,up,col){const w=l*.27,ca=Math.cos(a),sa=Math.sin(a);let px=x,py=y,pz=z,el=up;const N=5;for(let i=0;i<N;i++){const st=l/N,nx=px+ca*Math.cos(el)*st,ny=py+Math.sin(el)*st,nz=pz+sa*Math.cos(el)*st,o=this.p.length/3,u0=.504+i/N*.49,u1=.504+(i+1)/N*.49;C.set(col);for(const[X,Y,Z,u,v,s,ww]of[[px,py,pz,u0,.504,-1,i/N],[nx,ny,nz,u1,.504,-1,(i+1)/N],[nx,ny,nz,u1,.996,1,(i+1)/N],[px,py,pz,u0,.996,1,i/N]]){this.p.push(X-sa*w*s,Y-Math.abs(s)*w*.28,Z+ca*w*s);this.n.push(-sa*s*.35,.9,ca*s*.35);this.c.push(C.r,C.g,C.b);this.u.push(u,v);this.w.push(ww*4)}this.i.push(o,o+1,o+2,o,o+2,o+3);px=nx;py=ny;pz=nz;el-=.36}}
 mesh(){const g=new T.BufferGeometry,f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);f('aW',this.w,1);g.setIndex(this.i);const m=new T.Mesh(g,LMAT);m.castShadow=m.receiveShadow=true;return m}}

/* ---------- mesh organik: SDF + surface nets ---------- */
// prim: [ax,ay,az, bx,by,bz, ra, rb, wilayah]
function sdfMesh(prims,h,kb=.035,hole){
 let lo=[9,9,9],hi=[-9,-9,-9];for(const p of prims)for(let i=0;i<3;i++){const r=Math.max(p[6],p[7])+h*2.5;lo[i]=Math.min(lo[i],p[i]-r,p[i+3]-r);hi[i]=Math.max(hi[i],p[i]+r,p[i+3]+r)}
 const pre=prims.map(p=>{const dx=p[3]-p[0],dy=p[4]-p[1],dz=p[5]-p[2];return[p[0],p[1],p[2],dx,dy,dz,1/(dx*dx+dy*dy+dz*dz+1e-9),p[6],p[7]-p[6],p[8],p[9]||kb]});
 const one=(p,x,y,z)=>{const a=x-p[0],b=y-p[1],c=z-p[2],t=Math.min(1,Math.max(0,(a*p[3]+b*p[4]+c*p[5])*p[6])),u=a-p[3]*t,v=b-p[4]*t,w=c-p[5]*t;return Math.sqrt(u*u+v*v+w*w)-p[7]-p[8]*t};
 const f=(x,y,z)=>{let d=9;for(const p of pre){const e=one(p,x,y,z),kk=p[10];if(e-d>kk)continue;const q=Math.max(kk-Math.abs(d-e),0)/kk;d=Math.min(d,e)-q*q*kk*.25}if(hole)for(const c of Array.isArray(hole[0])?hole:[hole]){const l=Math.hypot((x-c[0])/c[3],(y-c[1])/c[4],(z-c[2])/c[5]);const g=(1-l)*Math.min(c[3],c[4]),q=Math.max(.022-Math.abs(d-g),0);d=Math.max(d,g)+q*q*11.4}return d};
 const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz);
 for(let k=0,q=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[q++]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const id=new Int32Array(F.length).fill(-1),P=[],I=[],ix=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;for(let e=0;e<12;e++){const ax=e>>2,b=e&3,o=[[0,b&1,b>>1],[b&1,0,b>>1],[b&1,b>>1,0]][ax],s=F[ix(i+o[0],j+o[1],k+o[2])],t=F[ix(i+o[0]+(ax==0),j+o[1]+(ax==1),k+o[2]+(ax==2))];if(s<0!=t<0){const m=s/(s-t);x+=o[0]+(ax==0?m:0);y+=o[1]+(ax==1?m:0);z+=o[2]+(ax==2?m:0);c++}}if(c){id[ix(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h)}}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[ix(i,j,k)]<0;for(let a=0;a<3;a++){if(s==(F[ix(i+(a==0),j+(a==1),k+(a==2))]<0))continue;const q=a==0?[ix(i,j-1,k-1),ix(i,j,k-1),ix(i,j,k),ix(i,j-1,k)]:a==1?[ix(i-1,j,k-1),ix(i-1,j,k),ix(i,j,k),ix(i,j,k-1)]:[ix(i-1,j-1,k),ix(i,j-1,k),ix(i,j,k),ix(i-1,j,k)],v=q.map(e=>id[e]);if(s)I.push(v[0],v[1],v[2],v[0],v[2],v[3]);else I.push(v[0],v[2],v[1],v[0],v[3],v[2])}}
 const N=[],R=[];for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],e=h*.5,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;N.push(a/l,b/l,c/l);let m=9,r=0;for(const p of pre){const d=one(p,x,y,z);if(d<m){m=d;r=p[9]}}R.push(r)}
 return{P,N,I,R,f}}
// beri warna per wilayah -> geometri uber. cols[r]=[warna,kind,rough,metal]
function paintMesh(m,cols,paint){const g=new T.BufferGeometry,n=m.R.length,c=new Float32Array(n*3),k=new Float32Array(n*4),u=new Float32Array(n*2);
 for(let i=0;i<n;i++){const x=m.P[i*3],y=m.P[i*3+1],z=m.P[i*3+2],q=paint&&paint(m.R[i],x,y,z)||cols[m.R[i]];C.set(q[0]);c.set([C.r,C.g,C.b],i*3);k.set([q[1]??6,q[2]??.85,q[3]??0,0],i*4);u.set([x*1.2+z*.9,y+z*.5],i*2)}
 g.setAttribute('position',new T.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.N,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aK',new T.BufferAttribute(k,4));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(m.I);return g}
const cvTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const FD='"Barlow Condensed","Arial Narrow",sans-serif';
