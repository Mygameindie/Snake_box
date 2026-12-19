
document.addEventListener("dblclick",event=>event.preventDefault(),{capture:true,passive:false})
const $=s=>document.querySelector(s), C=$('main canvas'),pi=Math.PI,cos=Math.cos,sin=Math.sin, names=['Fern','Rosette','Moss','Ruby cap','Stone','Crystal','Isopod','Daisy','Springtails'], starter=[[0,-1.1,-.9,1.45],[0,.75,-1.25,1.15],[4,.1,-.55,1.45],[2,-1.6,.3,1],[3,-1.5,.25,1.15],[3,-.98,.6,.67],[1,1.35,.35,1.2],[2,.5,1.25,.85],[7,1.7,-.75,.94],[6,-.45,1.65,1],[6,1.5,1.28,.85],[4,-2,.95,.52],[1,-.45,.46,.7]]
let data={items:starter.filter(o=>o[0]!=6).map(([k,x,z,s])=>[k,2*x,z*1.65-.65,s*1.4]),soil:0,night:false},historyList=[],sel=-1,A=0,B=.56,Z=1,g,X,Y,S,Q=[],hits=[],t=0,down
try{data=JSON.parse(localStorage.coilJar1)||data}catch{}
function save(){try{localStorage.coilJar1=JSON.stringify(data)}catch{}}
function mark(){historyList.push(JSON.stringify(data));if(historyList.length>60)historyList.shift()}
function proj(x,y,z){let d=z*cos(A)+x*sin(A);return [X+S*(x*cos(A)-z*sin(A)),Y+S*(d*sin(B)-y*cos(B)),d*cos(B)+y*sin(B)]}
function oval(x,y,w,h,c,r=0,line=0){g.beginPath();g.ellipse(x,y,w,h,r,0,2*pi);if(line){g.strokeStyle=c;g.lineWidth=line;g.stroke()}else{g.fillStyle=c;g.fill()}}
function poly(p,c){g.beginPath();for(let a of p)g.lineTo(...a);g.closePath();g.fillStyle=c;g.fill()}
let sculpt=0,wide=false,previousView,decor=false,terrainStamp='',terrainCanvas,revision=0
const N=36
function elevation(x,z){
if(!data.land)return 0
let a=(x/radius()+1)*N/2,b=(z/radius()+1)*N/2
if(a<0||b<0||a>=N||b>=N)return 0
let i=Math.floor(a),j=Math.floor(b),m=j*(N+1)+i,f=a-i,h=b-j,L=data.land
return (L[m]*(1-f)+L[m+1]*f)*(1-h)+(L[m+N+1]*(1-f)+L[m+N+2]*f)*h
}
function surface(px,py){
let x=(px-X)/S,y=(py-Y)/S,z=y/sin(B)
if(data.land&&Math.abs(x)<radius()&&!sculpt){
let edge=Math.sqrt(radius()**2-x*x)
for(let d=edge;d>=-edge;d-=.025){
if(d*sin(B)-elevation(x*cos(A)+d*sin(A),d*cos(A)-x*sin(A))*cos(B)<=y){z=Math.min(z,d+.012);break}
}}
return [x,z]}
function paint(e,d){
let [x,z]=surface(e.offsetX,e.offsetY)
if(Math.hypot(x,z)>radius())return
if(d.last&&Math.hypot(x-d.last[0],z-d.last[1])<radius()*.09)return
if(!d.last)mark()
d.last=[x,z]
let L=data.land??=Array((N+1)**2).fill(0)
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
let a=i*2/N-1,b=j*2/N-1,edge=Math.max(0,1-Math.hypot(a,b)),m=j*(N+1)+i
let f=Math.max(0,1-((a-x/radius())**2+(b-z/radius())**2)/(wide?.32:.115))
L[m]=Math.min(2.25,edge*6,Math.max(0,L[m]+sculpt*.39*f*f))}
revision++;draw()
}
// Project the circular soil bed in narrow vertical slices. Keep only the visible surface.
function landscape(R,L,top,bottom){
let key=[!!down,revision,A,B,S,X,Y,data.soil,radius(),top].join(',')
if(key===terrainStamp){g.drawImage(terrainCanvas,0,0,C.clientWidth,C.clientHeight);return}
terrainStamp=key
let old=g
terrainCanvas=document.createElement('canvas');terrainCanvas.width=C.width;terrainCanvas.height=C.height
g=terrainCanvas.getContext('2d');g.setTransform(2,0,0,2,0,0)
let wall=ramp(X-R,0,X+R,0,['#172e29','#365444','#526449','#2e493c','#142d29'])
oval(X,bottom+.045*S,R*1.05,L+.04*S,'#27362435')
g.fillStyle=wall;g.fillRect(X-R,top,2*R,Y-top)
oval(X,top,R,L,wall)
function rim(y,front){
g.beginPath();g.ellipse(X,y,R,L,0,front?0:pi,front?pi:2*pi)
g.strokeStyle='#233c32';g.lineWidth=.105*S;g.stroke()
g.strokeStyle='#c2b08a';g.lineWidth=.044*S;g.stroke()}
rim(top,false)
let scale=down?Math.min(1,540/(2*R)):Math.min(2,1000/(2*R)),w=Math.ceil(2*R*scale),h=Math.ceil((bottom-Y+2*L+2.3*S)*scale)+2
let img=g.createImageData(w,h),buf=img.data,ratio=scale*S,center=(L+2.3*S)*scale
let ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B),r=radius()
const soil=[[101,128,57],[119,77,48],[215,177,117]][data.soil]
for(let i=0;i<w;i++){
let x=(i+.5)/w*2*r-r,edge=Math.sqrt(Math.max(0,r*r-x*x)),y0=Math.round(center+edge*sb*ratio)
for(let j=y0;j<center+edge*sb*ratio+(bottom-Y)*scale;j++){
let f=(j-y0)/((bottom-Y)*scale),noise=.5*sin(42*x+97*j+33*sin(x*28+j))+ .22*sin(21*x+3*sin(x*54+j*.37))
let v=(1-.55*(x/r)**2)*(.82+.26*noise+.08*sin(x*8+f*16))
let c=f>.77+.04*sin(x*6)?[67,59,49]:f>.65+.05*sin(x*3)?[145,104,67]:[98,64,41]
let p=4*(j*w+i);buf[p]=v*c[0];buf[p+1]=v*c[1];buf[p+2]=v*c[2];buf[p+3]=255}
let last=y0
for(let d=edge;d>=-edge-.001;d-=(data.land?.84:1)/(ratio*(data.land?1:sb))){
let a=x*ca+d*sa,b=d*ca-x*sa,e=elevation(a,b),y=Math.max(0,Math.floor(center+(d*sb-e*cb)*ratio))
if(y>=last)continue
let dx=0,dz=0
if(data.land){dx=(elevation(a+.09,b)-elevation(a-.09,b))/.18;dz=(elevation(a,b+.09)-elevation(a,b-.09))/.18}
let shade=(.49+.58*Math.max(-.45,(1+.58*dx-.37*dz)/Math.sqrt(1+dx*dx+dz*dz)))*(1-.24*((x*x+d*d)/(r*r))**4)
let coarse=.055*sin(a*13+sin(b*7)*3)+.049*sin(b*22+a*14)+.045*sin(a*52-b*39)
for(let j=y;j<last;j++){
let p=4*(j*w+i),grain=Math.sin(157.6*a+243.1*b+2.2*sin(70*a+35*b))*43758.545
let v=shade*(1+coarse+.31*(grain-Math.floor(grain)-.5))
buf[p]=soil[0]*v;buf[p+1]=soil[1]*v;buf[p+2]=soil[2]*v;buf[p+3]=255}
last=y}}
let bed=document.createElement('canvas');bed.width=w;bed.height=h;bed.getContext('2d').putImageData(img,0,0)
g.drawImage(bed,X-R,Y-center/scale,R*2,h/scale)
rim(bottom,true)
g=old;g.drawImage(terrainCanvas,0,0,C.clientWidth,C.clientHeight)
}
function ramp(x,y,a,b,colors){
let f=g.createLinearGradient(x,y,a,b)
colors.forEach((c,j)=>f.addColorStop(j/(colors.length-1),c));return f}
function stroke(points,color,width){
g.beginPath();for(let p of points)g.lineTo(p[0],p[1]);g.lineWidth=width;g.lineCap='round';g.strokeStyle=color;g.stroke()}
function leaveTerrain(){
if(!sculpt)return
sculpt=0;[A,B,Z]=previousView}
function terrainUI(){
$('nav').insertAdjacentHTML('beforeend','<button id="hill">'+tr('Hills','ภูเขา')+'</button><button id="decor">'+(decor?tr('Garden','สวน'):tr('Decor','ของตกแต่ง'))+'</button>')
$('#hill').onclick=()=>{previousView=[A,B,Z];A=0;B=pi/2;Z=1;sculpt=1;sel=-1;feeding=false;ui()}
$('#decor').onclick=()=>{decor=!decor;leaveTerrain();sel=-1;feeding=false;ui()}
if(!sculpt)return
$('nav').innerHTML=tr('<button id="up">Raise</button><button id="low">Lower</button><button id="brush">Brush</button><button id="flat">Flatten all</button><button id="finish">Done</button>','<button id="up">เพิ่มดิน</button><button id="low">ลดดิน</button><button id="brush"></button><button id="flat">ปรับพื้นเรียบ</button><button id="finish">เสร็จ</button>')
$(sculpt>0?'#up':'#low').className='on'
$('#up').onclick=()=>{sculpt=1;ui()};$('#low').onclick=()=>{sculpt=-1;ui()}
$('#brush').textContent=wide?tr('Wide brush','แปรงใหญ่'):tr('Small brush','แปรงเล็ก')
$('#brush').onclick=()=>{wide=!wide;ui()}
$('#flat').onclick=()=>{mark();delete data.land;revision++;ui()}
$('#finish').onclick=()=>{leaveTerrain();ui()}
}

function model([k,x,z,s],i){
let ground=i<0?0:elevation(x,z),base=proj(x,ground,z),u=S*s
function pt(a,b,c){return proj(x+a*s,ground+b*s,z+c*s)}
function ball(a,b,c,w,h,col){let [j,l,d]=pt(a,b,c);Q.push([d,()=>{let f=g.createLinearGradient(j-w*u,l-h*u,j+w*u,l+h*u);f.addColorStop(0,col[0]);f.addColorStop(1,col[1]);oval(j,l,w*u,h*u,f)}])}
function blade(p,m,end,w,colors){
let dx=end[0]-p[0],dy=end[1]-p[1],len=Math.hypot(dx,dy)||1,nx=-dy*w/len,ny=dx*w/len
Q.push([m[2],()=>{
let x=2*m[0]-(p[0]+end[0])/2,y=2*m[1]-(p[1]+end[1])/2
g.beginPath();g.moveTo(p[0],p[1])
g.quadraticCurveTo(x+nx*2,y+ny*2,end[0],end[1])
g.quadraticCurveTo(x-nx*2,y-ny*2,p[0],p[1])
g.fillStyle=ramp(m[0]-nx,m[1]-ny,m[0]+nx,m[1]+ny,[colors[1],colors[0],colors[1]]);g.fill()
g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(x,y,end[0],end[1]);g.strokeStyle='#d9ee996b';g.lineWidth=Math.max(.45,w*.085);g.stroke()
}])}
function leaf(a,b,c,r,w,h,color){
let dx=cos(r),dz=sin(r),l=k==12?.53:k==1?1.05-h*.72:1
blade(pt(a,b,c),pt(a+dx*l*.5,b+h*.72,c+dz*l*.5),pt(a+dx*l,b+h,c+dz*l),u*w,color)}
if(k==0)for(let j=0;j<9;j++){
let r=j*2.4,dx=cos(r),dz=sin(r),h=.77+j*.145,l=1.16-.055*j
function stem(v,side=0){return pt(dx*l*v-dz*side,h*(1.66*v-.66*v*v),dz*l*v+dx*side)}
let points=Array.from({length:15},(_,n)=>stem(n/14))
Q.push([points[7][2],()=>stroke(points,'#679344',.018*u)])
for(let n=2;n<12;n++)for(let side of [-1,1]){
let v=n/13,w=side*.235*sin(pi*v)**.75
blade(stem(v),stem(v+.066,w*.58),stem(v+.11,w),u*.035,[j%2?'#91be52':'#76ad52','#205334'])}}
if(i>=0){hits.push([base,u,i,k]);for(let j=1;j<=7;j++){let w=u*(k==6||k==8?.055:.083)*j;oval(base[0]+u*.05,base[1],w,w*sin(B),'#151e1220')}if(sel==i)oval(base[0],base[1],u*.56,u*.56*sin(B),'#fff998',0,3)}
const wood=['#c78e59','#643921'],green=['#a9dc74','#327143'],pink=['#ffd8ea','#cb397c']
if(k==10){for(let j=-6;j<=6;j++)ball(.108*j,.23,.02*j,.24,.24,wood)
for(let j=-1;j<=1;j+=2)ball(.77*j,.23,.14*j,.15,.15,['#ffdfa5','#ae7847'])
for(let j=0;j<7;j++)ball(.07*j-.4,.44,sin(j)*.07,.11,.09,green)}
if(k==11){for(let j=0;j<13;j++){let r=j*pi/12;ball(.63*cos(r),.69*sin(r)+.09,0,.19,.18,['#c9c5b8','#626556'])}}
if(k==12){for(let j=-1;j<=1;j++){let h=j==0?1.32:.9
for(let m=0;m<10;m++)ball(j*.33,h*m/10,0,.115,.12,m%3?green:wood)
for(let m=0;m<4;m++)leaf(j*.33,h*.86,0,m*1.6,.11,.33,green)}}
if(k==13){for(let j=0;j<7;j++){let r=j*2.4;ball(.31*cos(r),.13,.31*sin(r),.2,.105,pink)}
ball(0,.205,0,.16,.13,['#fff795','#e6a123'])}
if(k==14){ball(0,.35,0,.5,.43,['#ffe7b1','#ae7449']);ball(0,.25,.39,.15,.22,['#85513c','#432419'])
for(let j=0;j<6;j++)ball(0,.72+.085*j,0,.64-.093*j,.145,['#ff9565','#9a2920'])
ball(.32,.45,.32,.093,.093,['#fffad8','#ffbb24'])}
if(k==15){for(let j=0;j<5;j++)ball(0,.13+j*.18,0,.49-j*.077,.147,j%2?['#fbedd2','#a88b67']:['#939d9d','#434955'])}

if(k==9){
let img=menu[data.items[i][5]??0].img,w=Math.max(15,u*.91)
Q.push([base[2]+.025,()=>{if(img.naturalWidth)g.drawImage(img,base[0]-w/2,base[1]-w*.7,w,w)
else oval(base[0],base[1],w*.35,w*.17,'#ff922e')}])
}
if(k==1){for(let j=0;j<13;j++){let r=j*2.4,h=k?.18+j*.065:.58+j*.11;leaf(0,0,0,r,k?.27:.16,h,k?['#91d4ab','#39897a']:j%2?['#acd754','#54953c']:['#69b654','#246544'])}}
if(k==2)for(let j=0;j<46;j++)ball(.083*Math.sqrt(j)*cos(j*2.4),.055+.04*sin(j),.083*Math.sqrt(j)*sin(j*2.4),.17,.14,[j%2?'#9bad42':'#b3c858','#325424'])
if(k==3){
let [a,b,d]=pt(0,.76,0),v=u*(.21+.28*sin(B))
Q.push([d,()=>{
let y=base[1]
g.beginPath();g.moveTo(a-.075*u,b);g.bezierCurveTo(a-.08*u,y-.23*u,a-.26*u,y+.04*u,a,y+.04*u);g.bezierCurveTo(a+.22*u,y+.04*u,a+.08*u,y-.24*u,a+.075*u,b)
g.fillStyle=ramp(a-.14*u,b,a+.14*u,b,['#a2855e','#fff6d7','#c69b69']);g.fill()
oval(a,b,.485*u,v,'#e6b785')
g.beginPath();g.ellipse(a,b,.49*u,v*1.4,0,pi,2*pi);g.quadraticCurveTo(a,b+v*1.5,a-.49*u,b)
g.fillStyle=ramp(a-.42*u,b-v,a+.37*u,b+v,['#ffad61','#d94a20','#781e15']);g.fill()
for(let j=0;j<17;j++){let l=Math.sqrt(j/17);oval(a+.41*u*l*cos(j*2.4),b+v*(l*.84*sin(j*2.4)-.34),u*.027,v*.062,'#fff1cb')}
}])}
if(k==4){
let [a,b,d]=pt(0,.3,0)
Q.push([d,()=>{
g.save();g.beginPath()
for(let n=0;n<60;n++){let r=n*pi/30,w=1+.048*sin(r*5+A)+.07*cos(3*r-A)
g.lineTo(a+u*.63*cos(r)*w,b+u*(.39+.12*sin(B))*sin(r)*w)}
g.closePath();g.clip()
g.fillStyle=ramp(a-.15*u,b-.42*u,a+.16*u,b+.42*u,['#c2c5af','#7a8479','#343f3c']);g.fill()
for(let j=0;j<150;j++)oval(a+u*.63*sin(j*27),b+u*.48*cos(j*11),u*.018,u*.01,j%2?'#e6e1bd42':'#19231f38')
g.restore() }])}
if(k==5){let top=pt(-.12,k==4?.78:1.55,0),ring=Array.from({length:7},(_,j)=>pt(.56*cos(j*.898),.32+.1*sin(j*4),.46*sin(j*.898))),colors=k==4?['#74827c','#a3aaa0','#ced0b9']:['#7763b2','#ba95ea','#ebcdff'];ring.forEach((a,j)=>{let b=ring[(j+1)%7],c=pt(.51*cos(j*.898),0,.43*sin(j*.898)),d=pt(.51*cos((j+1)*.898),0,.43*sin((j+1)*.898));Q.push([(a[2]+b[2])/2,()=>{poly([a,b,d,c],colors[j%2]);poly([a,b,top],colors[1+j%2])}])})}














































if(k==7){let p=pt(0,1.13,0);Q.push([p[2]-.1,()=>stroke([base,p],'#426634',.033*u)]);for(let j=0;j<9;j++)ball(.23*cos(.7*j),1.13,.23*sin(.7*j),.14,.1,['white','#ffdbba']);ball(0,1.21,0,.15,.12,['#ffe256','#e28d20'])}}
function flush(){Q.sort((a,b)=>a[0]-b[0]);for(let f of Q)f[1]();Q=[]}
function glass(R,L,top,bottom){
g.save()
let thickness=Math.max(2,S*.076)
g.beginPath()
g.ellipse(X,top,R,L,0,pi,0,true)
g.lineTo(X+R,bottom)
g.ellipse(X,bottom,R,L,0,0,pi)
g.closePath()
let sheen=g.createLinearGradient(X-R,0,X+R,0)
for(let [p,c] of [[0,'#d3fcffb0'],[.016,'#85bdbb42'],[.055,'#ffffff30'],[.15,'#ecffff08'],[.38,'#ffffff00'],[.78,'#ffffff05'],[.95,'#b7fff921'],[.985,'#68b4ac44'],[1,'#e2ffffba']])sheen.addColorStop(p,c)
g.fillStyle=sheen;g.fill()
g.lineCap='round'
for(let y of [top,bottom]){
g.beginPath();g.ellipse(X,y,R,L,0,0,pi);g.strokeStyle='#8abdbbbc';g.lineWidth=thickness*1.7;g.stroke()
g.strokeStyle='#f6ffffdd';g.lineWidth=thickness*.45;g.stroke()}
oval(X,top-thickness*.55,R,L,'#ecffffbc',0,thickness*.48)
for(let [p,a,b,w] of [[-.92,.06,.48,.037],[-.92,.53,.6,.037],[-.865,.075,.32,.009],[.944,.28,.81,.017],[.965,.4,.77,.007]]){
let x=X+p*R,y=top+L*Math.sqrt(1-p*p),h=bottom-top
stroke([[x,y+a*h],[x,y+b*h]],ramp(x,y+a*h,x,y+b*h,['#ffffff94','#e8ffff5c','#ffffff0a']),w*R)}
g.restore()
}
function draw(){
let W=C.clientWidth,H=C.clientHeight;if(C.width!=2*W||C.height!=2*H){C.width=W*2;C.height=H*2}
g=C.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);X=W/2;S=Math.min(W/(radius()*2.4),H/((height()+1.45)*cos(B)+(2*radius()+.5)*sin(B)+.65))*Z;Y=H/2+(height()-1.13)*.5*S*cos(B);let R=radius()*S,L=R*sin(B),top=Y-height()*S*cos(B),bottom=Y+1.13*S*cos(B)
landscape(R,L,top,bottom)
hits=[];data.items.forEach(([k,x,z,s,q],i)=>model([k,x,z,k==9?s*(.25+.75*Math.sqrt(q)):s],i));snake();flush()
if(locked)glass(R,L,top,bottom)
}
let th=false
try{th=localStorage.coilLang==='th'}catch{}
const tr=(en,thai)=>th?thai:en
// Keep the original jar through any number of rerolls, including a reload.
let originalJar=null
try{originalJar=JSON.parse(localStorage.coilBeforeRoll||'null')}catch{}
function finishRoll(restore){
 if(!originalJar)return
 if(restore){
  data=originalJar.data
  ;[A,B,Z]=originalJar.camera
  setLock(false)
 }else{
  historyList.push(JSON.stringify(originalJar.data))
  if(historyList.length>60)historyList.shift()
 }
 originalJar=null
 try{delete localStorage.coilBeforeRoll}catch{}
 revision++;save()
}
function surprise(){
 if(!originalJar){
  originalJar={data:JSON.parse(JSON.stringify(data)),camera:[A,B,Z]}
  try{localStorage.coilBeforeRoll=JSON.stringify(originalJar)}catch{}
 }
 const rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)]
 // Substrate, canopy, centerpiece, understory.
 const [soil,tall,feature,small]=pick([
  [0,0,14,[3,2,7]], [1,0,10,[2,3,4]], [0,12,11,[13,2,4]],
  [2,12,15,[4,1,13]], [1,0,5,[5,1,7]], [0,12,4,[7,13,1]]
 ])
 const r=pick([5,5.5,6,6.5]),side=pick([-1,1]),peak=.55+rand()*.7
 data={r,h:pick([3.75,4,4.25,4.5]),soil,night:data.night,items:[]}
 data.land=Array.from({length:(N+1)**2},(_,n)=>{
  let x=(n%(N+1)*2/N-1)*side,z=Math.floor(n/(N+1))*2/N-1
  return Math.max(0,Math.min(5*(1-Math.hypot(x,z)),
   peak*Math.exp(-6*((x+.37)**2+(z+.39)**2))+.48*Math.exp(-8*((x-.5)**2+(z+.15)**2))))
 })
 function add(k,x,z,s){
  let j=()=>rand()*.1-.05
  data.items.push([k,(x+j())*side*r,(z+j())*r,s*(.9+rand()*.2)])
 }
 add(feature,-.3,-.23,1.1)
 add(tall,.32,-.47,1.18)
 add(pick([tall,0,12]),-.14,-.62,.88)
 add(pick(small),.51,.05,1)
 add(pick(small),-.56,.14,.88)
 add(pick(small),-.19,.21,.65)
 add(2,.16,.1,.72)
 add(4,.48,.41,.54)


 revision++;A=0;B=.56;Z=1;setLock(true);ui()
}

let locked=false
try{locked=localStorage.coilLocked==='yes'}catch{}
function setLock(value){
 locked=value;sel=-1;down=null;feeding=false
 try{localStorage.coilLocked=value?'yes':'no'}catch{}
}
function ui(){
document.documentElement.lang=th?"th":"en";$('#skin').innerHTML=skins.map(([en,thai],i)=>'<option value="'+i+'">'+tr(en,thai)+'</option>').join('');$('#skin').value=skin
$('#lang').textContent=tr('ไทย','EN')
for(let [id,en,thai] of [['undo','Undo','ย้อนกลับ'],['clearAll','Clear','ล้าง'],['sm','Smaller','ลดขนาด'],['big','Larger','ขยาย'],['del','Remove','ลบ'],['done','Close','ปิด']])$('#'+id).textContent=tr(en,thai)
$('#edit').hidden=sel<0
$('#hint').textContent=sel>=0?tr('Drag to move or tap a new spot','ลากเพื่อย้าย หรือแตะตำแหน่งใหม่'):tr('Tap an item below to add it. Drag empty space to rotate the jar.','แตะรายการด้านล่างเพื่อเพิ่ม ลากที่ว่างเพื่อหมุนโหล')
document.body.classList.toggle('night',!!data.night)
$('#light').textContent=data.night?tr('Day','กลางวัน'):tr('Night','กลางคืน')
$('nav').innerHTML='<button id="look">'+tr('Top view','มุมบน')+'</button><button id="soil">'+tr('Ground · ','พื้น · ')+tr(['Moss','Soil','Sand'],['มอส','ดิน','ทราย'])[data.soil]+'</button>'
$('nav').insertAdjacentHTML('beforeend','<button id="jar">'+tr('Jar size','ขนาดโหล')+'</button><button id="feed" class="on">'+(feeding?tr('Cancel','ยกเลิก'):menu[0].svg+tr('Feed','ให้อาหาร'))+'</button>')
$('#feed').onclick=()=>{feeding=!feeding;sel=-1;ui()}
$('#jar').onclick=()=>{
$('#wl').textContent=tr('Radius','รัศมี');$('#hl').textContent=tr('Height','ความสูง')
$('#apply').textContent=tr('Apply','ตกลง');$('#cancel').textContent=tr('Cancel','ยกเลิก')
$('#width').value=radius();$('#height').value=height();$('#width').oninput();$('#height').oninput();$('#size').showModal()}
$('#soil').onclick=()=>{mark();data.soil=(data.soil+1)%3;ui()}
$('#look').onclick=()=>{B=1.28;Z=1;draw()}
terrainUI()
$('aside').hidden=!!sculpt
let bar=$('footer'),scroll=bar.dataset.page==String(decor)?bar.scrollLeft:0
bar.dataset.page=String(decor)
bar.hidden=!!sculpt||locked
$('#undo').hidden=$('#clearAll').hidden=locked
if(!sculpt){
 $('nav').insertAdjacentHTML('beforeend','<button id="layout" class="on">'+(locked?tr('Edit','แก้ไข'):tr('Done','เสร็จ'))+'</button>')
 $('#layout').onclick=()=>{finishRoll(false);setLock(!locked);ui()}
 if(!locked||originalJar){
  $('nav').insertAdjacentHTML('beforeend','<button id="surprise">🎲 '+(originalJar?tr('Roll again','สุ่มอีกครั้ง'):tr('Surprise me','สุ่มโหล'))+'</button>')
  $('#surprise').onclick=surprise
 }
 if(originalJar){
  $('nav').insertAdjacentHTML('beforeend','<button id="restoreJar">'+tr('Restore original','คืนโหลเดิม')+'</button><button id="keepJar" class="on">'+tr('Keep','เก็บไว้')+'</button>')
  $('#restoreJar').onclick=()=>{finishRoll(true);ui()}
  $('#keepJar').onclick=()=>{finishRoll(false);ui()}
  $('#layout').hidden=true
  $('#feed').hidden=true
 }
}
if(locked){
 for(let id of ['soil','hill','jar','decor'])$('#'+id).hidden=true
 defaultHint();save();draw();return
}
if(sculpt){$('#hint').textContent=tr('Tap or drag to shape hills. Repeat to build higher or dig deeper.','แตะหรือลากเพื่อปั้นภูเขา ทำซ้ำเพื่อเพิ่มหรือลดระดับดิน');save();draw();return}
bar.innerHTML=''
let catalog=decor?tr(['Mossy log','Stone arch','Bamboo','Lotus','Fairy hut','Cairn'],['ขอนไม้','ซุ้มหิน','ไผ่','บัว','บ้านจิ๋ว','หินซ้อน']):tr(names,['เฟิร์น','ไม้อวบน้ำ','มอส','เห็ดแดง','หิน','คริสตัล','ไอโซพอด','เดซี่','สปริงเทล'])
catalog.forEach((name,index)=>{let i=decor?index+10:index;if(i==6||i==8)return
let b=document.createElement('button');b.innerHTML='<canvas width="136" height="110"></canvas>'+name
b.onclick=()=>{feeding=false;mark();let best=-Infinity,pos=[0,0]
for(let j=0;j<96;j++){let r=(radius()-.87)*Math.sqrt(j/96),x=r*cos(j*2.4-A),z=r*sin(j*2.4-A),score=radius()-.2-r
for(let [,a,c,s] of data.items)score=Math.min(score,Math.hypot(x-a,z-c)-.36*s)
score+=.12*(x*sin(A)+z*cos(A))
if(score>best){best=score;pos=[x,z]}}
sel=data.items.push([i,...pos,1])-1;ui()}
bar.append(b);g=b.firstChild.getContext('2d');X=68;Y=78;S=i==8?180:i==6?118:i==0?43:55;model([i,0,0,1],-1);flush()})
bar.scrollLeft=scroll;save();draw()}
$('#lang').onclick=()=>{th=!th;try{localStorage.coilLang=th?'th':'en'}catch{}ui()}
function pick(a,b){
let best=Infinity,id=-1
for(let [[j,l],u,i,k] of hits){let h=[1.5,.7,.24,1,.65,1.3,.2,1.25,.23,.16,.46,.88,1.46,.3,1.24,1][k]*u*cos(B),dist=Math.hypot(a-j,Math.max(0,b-l,l-h-b))
if(dist<Math.max(20,.62*u)&&dist<best){id=i;best=dist}}
return id}
function move(i,x,z){let f=Math.min(1,(radius()-.78)/Math.hypot(x,z));data.items[i].splice(1,2,f*(x*cos(A)+z*sin(A)),f*(z*cos(A)-x*sin(A)))}
C.onpointerdown=e=>{if(down)return;C.setPointerCapture(e.pointerId);if(sculpt){down={id:e.pointerId};paint(e,down);return}let i=locked||feeding?-1:pick(e.offsetX,e.offsetY)
down={id:e.pointerId,x:e.offsetX,y:e.offsetY,i,A,B,p:i>=0?proj(data.items[i][1],elevation(data.items[i][1],data.items[i][2]),data.items[i][2]):null}}
C.onpointermove=e=>{let d=down;if(!d||e.pointerId!==d.id)return
if(sculpt){paint(e,d);return}
let dx=e.offsetX-d.x,dy=e.offsetY-d.y
if(!d.drag&&Math.hypot(dx,dy)<6)return
if(d.i>=0){if(!d.drag)mark();sel=d.i;move(sel,...surface(d.p[0]+dx,d.p[1]+dy))}
else{A=d.A-dx*.01;B=Math.min(1.32,Math.max(.22,d.B+dy*.007))}
d.drag=true;draw()}
C.onpointercancel=()=>{down=null;ui()}
C.onpointerup=e=>{let d=down;if(!d||d.id!==e.pointerId)return;down=null
if(sculpt){save();draw();return}
if(!d.drag){let [x,z]=surface(e.offsetX,e.offsetY)
if(feeding){if(Math.hypot(x,z)<radius()){mark();let j=data.items.push([9,0,0,1,1,foodId])-1;move(j,x,z);feeding=false;sel=-1}}
else if(d.i>=0)sel=d.i
else if(sel>=0&&Math.hypot(x,z)<radius()){mark();move(sel,x,z)}
else sel=-1}
ui()}
$('#undo').onclick=()=>{if(historyList.length){data=JSON.parse(historyList.pop());revision++;sel=-1;ui()}}
$('#clearAll').onclick=()=>{mark();feeding=false;delete data.land;revision++;data.items=[];sel=-1;ui()}
$('#light').onclick=()=>{data.night=!data.night;ui()}
$('#plus').onclick=()=>Z=Math.min(2,Z+.2)
$('#minus').onclick=()=>Z=Math.max(.6,Z-.2)
$('#home').onclick=()=>{Z=1;A=0;B=.56}
$('#del').onclick=()=>{mark();data.items.splice(sel,1);sel=-1;ui()}
$('#done').onclick=()=>{sel=-1;ui()}
for(let id of ['sm','big'])$('#'+id).onclick=()=>{mark();let o=data.items[sel];o[3]=Math.max(.35,Math.min(1.75,o[3]+(id=='sm'?-.15:.15)));ui()}
let feeding=false
let foodId=0
const menu=[
['Mouse','หนู','<ellipse cx="30" cy="33" rx="23" ry="15" fill="#ccc2b9"/><circle cx="35" cy="20" r="8" fill="pink"/><circle cx="44" cy="30" r="3"/><circle cx="53" cy="35" r="4" fill="pink"/>']





].map(([en,thai,art])=>{
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" stroke="#553823" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
return {svg,img,name:()=>tr(en,thai)}
})
function chooseFood(){
let box=$('#pantry')
box.innerHTML='<b>'+tr('Choose food','เลือกอาหาร')+'</b><div>'+menu.map(f=>'<button>'+f.svg+f.name()+'</button>').join('')+'</div><button class="on">'+tr('Cancel','ยกเลิก')+'</button>'
box.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{box.close();if(n<menu.length){setLock(true);foodId=n;feeding=true;ui()}})
box.showModal()
}

const radius=()=>data.r||5.5,height=()=>data.h||3.85
function tick(){
if(sculpt){if(C.width!=2*C.clientWidth||C.height!=2*C.clientHeight)draw();return}
t+=.05
let foods=data.items.filter(o=>o[0]==9&&o[4]>0),eating=0
if(!down)eating=advance(foods[0])



















for(let j=data.items.length-1;j>=0;j--)if(data.items[j][0]==9&&data.items[j][4]<=0){data.items.splice(j,1);if(sel==j){sel=-1;$('#edit').hidden=true}else if(sel>j)sel--;if(down&&down.i>j)down.i--;save()}
let msg=feeding?tr('Tap the ground to place ','แตะพื้นเพื่อวาง')+menu[foodId].name():foods.length?(foods.length===1?menu[foods[0][5]??0].name():tr('Food','อาหาร'))+' '+Math.ceil(foods.reduce((a,f)=>a+f[4],0)*100/foods.length)+'% · '+tr(eating+' eating','กำลังกิน '+eating+' ตัว'):null
if(msg)$('#hint').textContent=msg
else if(lastMsg)defaultHint()
lastMsg=msg;draw()
}
let lastMsg
function defaultHint(){
if(originalJar){$('#hint').textContent=tr('Keep this jar, try another, or restore your original.','เก็บโหลนี้ สุ่มอีกครั้ง หรือคืนโหลเดิม');return}
if(locked){$('#hint').textContent=feeding?tr('Tap the ground to place ','แตะพื้นเพื่อวาง')+menu[foodId].name():tr('Layout locked. Drag to rotate or tap Feed.','ล็อกตำแหน่งแล้ว ลากเพื่อหมุนหรือแตะให้อาหาร');return}
$('#hint').textContent=sel>=0?tr('Drag to move or tap a new spot','ลากเพื่อย้าย หรือแตะตำแหน่งใหม่'):tr('Tap an item below to add it. Drag empty space to rotate the jar.','แตะรายการด้านล่างเพื่อเพิ่ม ลากที่ว่างเพื่อหมุนโหล')}
function resizeJar(r,h){
mark();let f=(r-.78)/(radius()-.78)
for(let o of data.items){o[1]*=f;o[2]*=f}
data.r=r;data.h=h;Z=1;ui()
}
$('#cancel').onclick=()=>$('#size').close()
$('#apply').onclick=()=>{resizeJar(+$('#width').value,+$('#height').value);$('#size').close()}
for(let id of ['width','height'])$('#'+id).oninput=()=>$('#'+id+'Out').textContent=$('#'+id).value
addEventListener('pagehide',save)
setInterval(save,3000)

const skins=[
['Corn snake','งูข้าวโพด','#ffb455','#ad321b','#682517',.175],
['Boa','โบอา','#e8bc88','#804233','#452627',.225],
['Ball python','บอลไพธอน','#382426','#f1b95b','#100e15',.24],
['Anaconda','อนาคอนดา','#9ba64a','#292920','#504729',.26],
['Snow corn','สโนว์คอร์น','#fff6df','#f9afba','#bd766e',.17],
['Milk snake','มิลค์สเนก','#df4124','#fff3ba','#201b21',.19],
['Elephant snake','งูงวงช้าง','#957562','#614c43','#362f2c',.31]]
let skin=0
try{skin=+localStorage.coilSkin||0}catch{}
$('#skin').onchange=e=>{skin=+e.target.value;try{localStorage.coilSkin=skin}catch{}draw()}
let path,angle,oldR
function initBody(){
 oldR=radius();angle=.3
 path=Array.from({length:131},(_,i)=>[2.6-i*.04,1.65+.49*sin(i*.063+2.4)])
}
function advance(food){
 if(oldR!=radius())initBody()
 let [x,z]=path[0],d=Math.hypot(x,z),v=food?.079:.034
 let aim=angle+.046*sin(t*2.2)+.009
 if(food){
 let dx=food[1]-x,dz=food[2]-z
 if(Math.hypot(dx,dz)<.29){food[4]-=.048;return 1}
 aim=Math.atan2(dz,dx)
 }else if(d>radius()-1.28&&x*cos(angle)+z*sin(angle)>-d*.45)aim=Math.atan2(-z,-x)+.55
 let diff=aim-angle,m=food?.29:.093
 angle+=Math.max(-m,Math.min(m,Math.atan2(sin(diff),cos(diff))))
 x+=v*cos(angle);z+=v*sin(angle)
 let f=Math.min(1,(radius()-.42)/Math.hypot(x,z))
 path[0]=[x*f,z*f]
 for(let i=1;i<path.length;i++){
 let [a,b]=path[i-1],u=path[i][0]-a,w=path[i][1]-b,h=.04/(Math.hypot(u,w)||1)
 path[i]=[a+u*h,b+w*h]
 }
 return 0
}
function snake(){
 if(oldR!=radius())initBody()
 let [,,base,spot,edge,size]=skins[skin]
 path.forEach(([x,z],i)=>{
 let y=elevation(x,z),r=size*Math.min(1,.12+(130-i)/36)*(.84+.16*sin(i*pi/130)),w=S*r
 let [a,b,d]=proj(x,y+r+.13*Math.exp(-i/9),z),[u,v,h]=proj(x,y,z)
 Q.push([h+.005,()=>oval(u,v,w*1.13,w*.76,'#21170918')])
 let j=i%16,k=Math.abs(j-8),color=skin==5?(k<2?spot:k<4?edge:base):skin==3?base:k<4?spot:k<5?edge:base
 if(skin===6){
   let fold=sin(i*1.73+.4*sin(i*.5))
   w*=.98+.048*fold
   color=fold<-.55?spot:base
 }
 Q.push([d+.035,()=>{
 oval(a,b,w,w,ramp(a,b-w,a,b+w,['#fff0bf',color,color,edge,'#372420']))
 if(skin===6){
   for(let n=0;n<6;n++)oval(a+w*.6*sin(i*13+n*4),b+w*(n-3)*.24,w*.077,w*.048,n%2?'#35252177':'#ffe2b275')
 }
 if(skin==3&&k<3)oval(a,b-w*.33,w*.55,w*.49,spot)
 if(skin==2&&k<2)oval(a,b,w*.32,w*.32,edge)
 }])
 if(i)return
 Q.push([d+.45,()=>{
 g.save();g.translate(a,b);g.rotate(Math.atan2(sin(angle+A)*sin(B),cos(angle+A)));g.scale(w,w);if(skin===6)g.scale(.86,.72)
 if(t%3<.45)for(let s of [-1,1])stroke([[1,0],[2.1,0],[2.46,s*.16]],'#b72843',.085)
 oval(.2,0,1.5,1.19,ramp(0,-1.2,0,1.2,['#ffe4ae',base,base,edge]))
 for(let s of [-1,1]){
 oval(.57,s*.79,.32,.32,'#ffce68');oval(.59,s*.79,.24,.27,'#161323');oval(.65,s*.79-.09,.08,.08,'white')
 oval(1.37,s*.29,.081,.065,edge)}
 g.restore()
 }])
 })
}
ui();setInterval(tick,50)


