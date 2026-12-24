'use strict';
const screenCanvas=document.getElementById('world');
let W,H,L,plots=[],fx=[],lastField='',lastAnimal='',lastLight='';
function resize(){
 const bw=innerWidth,bh=innerHeight,top=document.querySelector('header').getBoundingClientRect().bottom,base=document.querySelector('nav').getBoundingClientRect().top;
 if(bw<20||bh<100||base<=top+10)return;
 let scale=bw/bh<1.22?M(bw/213,bh/365,(base-top)/259):M(bw/367,bh/301,(base-top)/206);
 W=R(bw/scale);H=R(bh/scale);
 screenCanvas.setAttribute('viewBox','0 0 '+W+' '+H);
 layout(R(top/scale),R(base/scale));landscape();syncBeds();frame()
}
function layout(top,base){
 const narrow=W<367,mid=R(W*.5),cols=S.restore===0?2:S.land>=2?6:S.land?5:4,rows=S.restore<3?2:S.land===3?4:3,room=base-top;
 const tw=F(narrow?M(42,(W-38)/cols):M(41,(W-227)/cols, W*.366/4));
 const th=F(narrow?M(34,(room-165)/rows,tw*.97):M(31,(room-111)/rows,tw*1.09));
 let fw=tw*cols,fh=th*rows,fx0=mid-F(fw/2);
 let fy=R(narrow?M(base-fh-11,top+room*.60):M(base-fh-7,top+room*.565));
 const hy=narrow?R(M(fy-62,top+room*.373)):fy-21;
 const dx=narrow?M(R(W*.226),80):M(R(W*.20),124);
 const homeH=R(narrow?M(W*.341,hy-top-17,83)+S.house*1.4:M(77,hy-top-6)+S.house*1.6);
 const homeW=R(homeH*[1.145,1.165,1.05,1.135][S.house]);
 const barnW=R(narrow?M(W*.314,homeH*1.05,80):M(W*.202,87,homeH*1.19));
 const house=mid-dx,bx=narrow?M(mid+dx,F(W-36-barnW*.48)):mid+dx,by=hy-1;
 const shopW=R(narrow?M(W*.277,(fy-hy-10)*1.05,70):M(W*.175,75));
 const mx=narrow?mid-R(W*.245):fx0-R(M(64,(fx0)*.475));
 const my=narrow?fy-10:fy+R(fh*.65);
 const pw=R(narrow?M(W*.325,83):M((fx0-35)*.80,94)),ph=R(narrow?M(42,fy-hy-21):M(fh*.59,pw*.68));
 const penX=narrow?mid+R(W*.254):fx0+fw+R(pw*.5+16),penY=narrow?fy-R(ph*.5)-6:fy+R(fh*.43);

 const horizon=R(H*(narrow?.163:.228));
 L={top,base,narrow,mid,cols,rows,fw,fh,fy,tw,th,house,hy,homeW,homeH,bx,by,barnW,penX,penY,pw,ph,mx,my,shopW,horizon,fx0};
 if(S.place===1&&S.yard)yardLayout();
 plots=[];fx=[];
 for(let i=0;i<capacity();i++){
  let col=i%(S.restore===0?2:4),row=rowOf(i);
  if(i>=12)col=i<15?4:i<18?5:i-18;
  plots.push({i,x:L.fx0+col*L.tw+F(L.tw/2),y:L.fy+row*L.th+F(L.th/2)})
 }
}

function stockMarkup(){
 let {penX:x,penY:y,pw,ph,narrow}=L;
 if(!hasAnimal('hen'))return '';
 let out=barnAwning();
 const ids=['sheep','cow','hen'].filter(hasAnimal);
 for(let id of ids){
  let hen=id==='hen',sheep=id==='sheep';
  let w=pw*(hen?(ids.length===1?.52:.31):sheep?.37:S.barn?.435:.51),cx=x+pw*(ids.length===1?0:hen?.247:sheep?.194:-.19),b=y+ph*(hen?.32:sheep?-.041:.235);
  let delay=hen?1.2:sheep?.41:0;
  const sleep=daylight()<.26,shelter=raining()||snowed();
  if(shelter){b-=ph*.14;w*=.88}
  if(sleep)out+=group(cx+w*.21,b-w*.83,'<text class="nightZ" fill="white" stroke="#374364" stroke-width=".46" font-size="10" font-weight="bold">z</text>');
  out+=pasture(id,w,cx,b,delay,shelter,sleep)+pastureChild(id,cx,b,w);
  if(barnReady(id)){
   let a=b-w-8;
   out+=group(cx,a,'<g class="float">'+ellipse(0,0,8.5,8.5,'#874316')+ellipse(0,-.5,7.7,7.7,'#fff9d9')+art(animals[id].item,0,5,11,11)+'</g>')
  }
 }
 let bottom=y+ph/2+1;
 return out+fenceRun(x-pw*.52,bottom,pw*1.04,ph*.245)+blossoms(x-pw*.47,bottom+1,ph*.37)+blossoms(x+pw*.47,bottom+1,ph*.34,true)
}

function skyOverlay(){
 seed=41;let out='';
 for(let i=0;i<50;i++)out+=ellipse(rnd()*W,rnd()*L.horizon*.67,.25+rnd()*.5,.55,'white',.65+rnd()*.32);
 const {house:x,hy:y,homeW:w,homeH:h,bx,by,barnW:b}=L;
 const glow=(a,d,r)=>ellipse(a,d,r,r,'url(#light)');
 if(S.place===1){
 const doors=[[.48,.51],[.43,.58],[.42,.63],[.428,.662]][S.house];
 out+=glow(x+(doors[0]-.5)*w,y-h*(1-doors[1]),w*.17);
 const windows=[[[.257,.626],[.69,.632]],[[.27,.65],[.64,.65]],[[.33,.434],[.60,.414]],[[.397,.474],[.55,.468]]][S.house];
 for(let [u,v] of windows)out+=glow(x+(u-.5)*w,y-h*(1-v),w*.12);
  if(S.yard)for(const p of S.yard.items)if(p.k==="lamp"){let a=yardBox(L.grid,p);out+=glow(a.x+a.h*.1,a.b-a.h*.685,a.h*.76)}
 if(hasAnimal('hen'))out+=glow(bx-.11*b,by-.51*b,b*.119);
 }else if(S.place===0){
  townPlan().forEach(([xx,yy])=>{out+=glow(xx,yy-20,16)+glow(xx-21,yy-28,9)})
 }else if(S.place>=3&&S.place<=5){
  const home=friendHouse();out+=glow(home.x,home.y-home.w*.31,home.w*.17)
 }
 if(!snowed()&&!raining())for(let j=0;j<10;j++){
  let a=R(rnd()*W),d=R(L.horizon+rnd()*(H-L.horizon));
  out+='<g class="flies" style="animation-delay:-'+N(rnd()*6)+'s">'+glow(a,d,4.4)+'</g>'
 }
 return out
}
function motionMarkup(){
 const {mid,house,hy,fx0,fy,fh,narrow}=L;
 let out='';
 if(!narrow)for(let i=0;i<9;i++)out+=star(W*(.876+Math.sin(i*4)*.021),H*(.51+i*.022),1.8,(i*31)%17*.31);
 for(let [x,y,s,delay] of [[house+32,hy-12,11,0],[fx0-9,fy+fh*.6,10,3.2],[W*.77,H*.81,8,5.1]]){
  out+=group(x,y,'<g class="wander" style="animation-delay:-'+delay+'s"><g class="flutter">'+art('butterfly',0,0,s,s)+'</g></g>')
 }
 return out
}
function daylight(){
 const d=dateInfo(),m=S.minute;
 return clamp(M((m-d.rise+55)/110,(d.set+55-m)/110),0,1)
}
function cropMarkup({i,x,y}){
 const p=S.field[i],{tw,th}=L,size=M(tw*.95,th*1.08);let out='';
 if(!p)return group(x,y,ellipse(0,0,size*.26,size*.26,'#542710',.38)+path('M0 -4.4 V4.4 M-4.4 0 H4.4','none','stroke="#ffe7ac" stroke-width="2.55" stroke-linecap="round"'));
 const level=stageOf(p),thirst=thirsty(p),g=M(1,progressOf(p)+(thirst?0:.5/p.need));
 if(level===0){
  out=shadow(-1,2,size*.43,3);
  const colour={carrot:'#edbd7c',pumpkin:'#fff1ba',tomato:'#fce69f',corn:'#ffc126'}[p.id];
  if(p.id==='berry')out+=path('M-2 2 L-4 -6 M-3 -3 L1 -5','none','stroke="#612d14" stroke-width="2" stroke-linecap="round"')+ellipse(-4,-6,2,1.4,'#9fd83d');
  else for(let j=-1;j<=1;j++){
   let s=p.id==='pumpkin'?2.25:p.id==='carrot'?1.37:1.8,yy=j===0?-1:2;
   out+=ellipse(j*5-1,yy+.5,s*1.3,s,'#5b2812')+ellipse(j*5-1,yy,s,s*.76,colour)+ellipse(j*5-1.3,yy-.45,s*.58,.42,'#fff2bd')
  }
 }else{
  const s=size*[0,.56,.8,.96,1][level],b=size*(level===4?.42:.31);
  out+=shadow(0,b-1,s*.53,s*.14)+group(0,b,'<g class="'+(['breeze','storm'].includes(sky())?'gust':'')+'" style="animation-delay:-'+(i%5)*.4+'s">'+art(p.id+level,0,0,s,s)+'</g>')
 }
 if(thirst)out+='<g class="float">'+art('drop',size*.27,-size*.007,size*.389,size*.448)+'</g>';
 else if(level===4)out+=star(size*.34,-size*.32,size*.116,i*.47);
 else out+=group(size*.295,-size*.283,ellipse(0,0,4.3,4.3,'#168469')+path('M-2 0l1.4 1.6L2.2 -1.7','none','stroke="#fffede" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"'))+rect(-size*.35,th*.31,size*.7,3,1.5,'#51331c')+rect(-size*.35+.5,th*.31+.45,X(2,(size*.7-1)*g),2,1,'#aef049');
 return group(x,y,out)
}
// Only refresh the weather layers on a change of conditions, not every frame.
function sceneKey(){
 return [S.day,S.place,S.restore,S.metCount,S.lead,S.resting,S.petStory,S.digDay,sky(),daylight()<.26,Math.floor(S.minute/180),S.fish?waitFor(S.fish.at)>0?'cast':'bite':'',S.batch&&S.place===10?waitFor(S.batch.ready)>0?'work':'ready':'',S.glassReady,S.machines.combine&&S.auto&&S.elapsed-(S.lastRun??-20)<3].join(':')
}
function snowed(){return sky()==='snow'||sky()==='flurry'}
function waterGleam(x,y,w,n,depth=w*.74){
 let out='';
 for(let i=0;i<n;i++){
  let size=w*(.04+rnd()*.14);
  out+=group(x+(rnd()-.5)*w,y+rnd()*depth,'<g class="ripple" style="animation-delay:-'+N(rnd()*3)+'s">'+path('M'+(-size)+' 0 Q0 1 '+size+' 0','none','stroke="#eeffff" stroke-width="1" stroke-linecap="round"')+'</g>')
 }
 return out
}
function cloudBank(x,y,k){
 return group(x,y,'<g class="sail" style="animation-delay:-'+N(k*6)+'s">'+ellipse(0,0,26,4,'#fffbed',.53)+ellipse(-10,-3,10,6,'#fffbed',.55)+ellipse(3,-5,11,9,'#fffbed',.53)+ellipse(14,-3,9,5,'#fffbed',.43)+'</g>')
}
function butterflies(){
 let out=motionMarkup();
 for(let n=0;n<1;n++){
  let x=W*(.2+.27*n),y=H*(.52+n*.12);
  out+=group(x,y,'<g class="buzz" style="animation-delay:-'+(n*5)+'s"><g class="flutter">'+ellipse(-1,-2,2.1,1.6,'#f0ffff',.9)+ellipse(1,-2,2.1,1.6,'#f0ffff',.9)+'</g>'+ellipse(0,0,2.4,1.5,'#4a2517')+ellipse(.35,0,1.05,1.5,'#ffd02f')+'</g>')
 }
 return out
}
function snowCaps(){
 if(dateInfo().index!==3||S.place!==1)return '';
 let {house,homeW,hy,homeH,bx,barnW,by,penX,penY,pw,ph}=L,out='';
 const depth=snowed()?1.2+Math.min(2,S.minute/440):1.7;
 const cap=(d)=>path(d,'none','stroke="#c3def6" stroke-width="'+(depth+1.3)+'" stroke-linecap="round" stroke-linejoin="round"')+path(d,'none','stroke="#fff" stroke-width="'+depth+'" stroke-linecap="round" stroke-linejoin="round"');
 for(let [x,y,w,h] of [[house,hy,homeW,homeH],[bx,by,barnW,barnW*.9]]){
  if(x===bx&&!hasAnimal('hen'))continue;
  out+=cap('M'+(x-w*.39)+' '+(y-h*.574)+' L'+(x-w*.07)+' '+(y-h*.907)+' L'+(x+w*.23)+' '+(y-h*.804))
 }
 if(hasAnimal('hen'))for(let j=0;j<7;j++)out+=ellipse(penX+pw*(j/6-.5),penY+ph*.5-9,pw*.076,depth*.43,'#f5fcff');
 return out
}
function atmosphere(){
 const w=sky(),winter=dateInfo().index===3,night=daylight()<.26,rain=raining(),snow=snowed(),wind=['storm','breeze','flurry'].includes(w);
 let out='',k=dateInfo().index;seed=S.day*17+121;
 if(S.place===11)return '';
 if(S.place===9)out+=waterGleam(W*.5,H*.34,W*.54,8,H*.082);
 if(S.place<6&&!winter&&!L.narrow&&!(S.place===1&&S.yard))out+=waterGleam(W*.952,H*.409,W*.052,5);
 if(!night&&!rain&&!snow&&S.place!==7&&S.place!==8){
  for(let j=0;j<3;j++)out+=cloudBank(W*(.21+.33*j),H*(.089+.04*(j%2)),j);
  for(let i=0;i<5;i++){
   out+=group(W*.36+(i-2)*10,H*(S.place===0||S.place===2?.127:.194)+Math.abs(i-2)*3,'<g class="flight"><g class="wing" style="animation-delay:-'+(i*.13)+'s">'+path('M-4 -1.7 Q-1 -2.5 0 1 Q1 -2.5 4 -1.7','none','stroke="#334367" stroke-width=".92" stroke-linecap="round"')+'</g></g>')
  }
  out+='<g class="cloudShadow">'+ellipse(W*.26,H*.60,W*.24,H*.095,'url(#shadow)',.18)+'</g>';
 }
 if(!night&&!rain&&!winter&&(S.place<6||S.place===7))out+=butterflies();
 if(w==='mist'){
  out+=rect(0,0,W,H,0,'#c7e5ef','opacity=".12"');
  for(let i=0;i<7;i++)out+=group(W*rnd(),H*(.14+.42*rnd()),'<g class="haze" style="animation-delay:-'+i*3+'s">'+ellipse(0,0,W*.76,17+rnd()*29,'url(#veil)',.58)+'</g>')
 }
 if(w==='bow'&&!night){
  for(let i=0;i<6;i++)out+=path('M'+W*.145+' '+H*.47+' C'+W*.14+' '+(H*(-.03)+i*3)+' '+W*.86+' '+(H*(-.03)+i*3)+' '+W*.855+' '+H*.47,'none','stroke="'+['#fe6362','#ff9c34','#ffe355','#81e570','#52caff','#c098ff'][i]+'" stroke-width="2.6" opacity=".64"')
 }
 if(rain||snow){
  out+=rect(0,0,W,H,0,w==='storm'?'#1a305f':snow?'#acd7ff':'#31518a','opacity="'+(w==='storm'?.36:snow?.09:.22)+'"');
  if(w==='storm')out+=group(W*.65,0,'<g class="fork">'+path('M0 0 L-21 37 L-10 32 L-30 69 L2 25 L-10 29 L8 0','#fff8d8')+'</g>');
  // Split the precipitation into three depth layers. Keep the play field readable.
  for(let j=0;j<3;j++){
   let layer='',len=rain?(j+2)*2.15:0;
   for(let a=0;a<(rain?52:28);a++){
    let x=rnd()*(W+46)-10,y=rnd()*(H+90)-55;
    if(snow)layer+=ellipse(x,y,.7+j*.37,.8+j*.37,'#fff',.83);
    else layer+='M'+N(x)+' '+N(y)+' l'+(-len*(wind?.63:.28))+' '+N(len)+' '
   }
   if(rain)layer=path(layer,'none','stroke="#d1f6ff" stroke-width="'+(.61+j*.18)+'" opacity=".65" stroke-linecap="round"');
   out+='<g class="'+(rain?'shower':'snowfall')+'" style="animation-duration:'+(rain?1.16-.24*j:9-2*j)+'s;animation-delay:-'+(.29*j)+'s">'+layer+'</g>'
  }
  if(rain)for(let i=0;i<15;i++)out+=group(rnd()*W,H*(.33+rnd()*.65),'<g class="splash" style="animation-delay:-'+N(rnd()*2)+'s">'+path('M-4 0 a4 1.25 0 1 0 8 0 a4 1.25 0 1 0 -8 0','none','stroke="#c7f1ff" stroke-width=".6"')+'</g>')
 }
 if(k===0||k===2)for(let i=0;i<(wind?18:8);i++){
  let o=k===2?path('M0 3 Q-4 0 -1 -3 Q3 -2 0 3',i%2?'#eb6213':'#f8ad18'):ellipse(0,0,1.7,1,'#ffe6f2',.84);
  out+=group(rnd()*W,rnd()*H,'<g class="drift" style="animation-delay:-'+N(rnd()*7)+'s;animation-duration:'+N((wind?2.2:5)+rnd()*4)+'s">'+o+'</g>')
 }
 return out
}
function skyIcons(w){
 if(w==='sun')return icon(daylight()<.5?'moon':'sun');
 let b=ellipse(54,41,35,19,'#609abb')+ellipse(44,29,19,19,'#81c5ee')+ellipse(64,35,16,14,'#81c5ee')+ellipse(31,41,18,15,'#81c5ee');
 if(w==='storm')b+=path('M51 43 L32 71 H49 L40 95 L72 60 H54 L68 43','#ffd349','stroke="#a25412" stroke-width="3"');
 else if(raining(w))for(let x of [30,52,74])b+=path('M'+x+' 68 l-6 14','none','stroke="#1773ad" stroke-width="8" stroke-linecap="round"');
 else if(w==='snow'||w==='flurry')for(let x of [30,53,76])b+=ellipse(x,74,7,7,'#b5e6ff')+ellipse(x,74,4,4,'#247ba5');
 else if(w==='bow')for(let i=0;i<4;i++)b+=path('M15 82 Q50 '+(10+i*11)+' 85 82','none','stroke="'+['#e66c43','#f7c040','#67b43e','#55a4ed'][i]+'" stroke-width="5"');
 else b+=rect(14,67,66,7,3,'#5187a5')+rect(28,80,55,7,3,'#5187a5');
 return '<svg viewBox="0 0 100 100" class="icon" aria-hidden="true">'+b+'</svg>'
}
function barnAwning(){
 if(!raining()&&!snowed())return '';
 let {penX:x,penY:y,pw,ph}=L,w=pw*.96;
 return group(x,y-ph*.47,rect(-w*.46,-6,3,ph*.72,1,'#78472e')+rect(w*.42,-6,3,ph*.72,1,'#78472e')+path('M'+(-w*.52)+' 0 l5 -11 h'+(w*1.04-10)+' l5 11 Z',snowed()?'#e4f4ff':'#c44836','stroke="#813529" stroke-width="1.2"')+rect(-w*.52,0,w*1.04,2,1,'#ffdb89'))
}
function sunsets(){
 const x=L.narrow?W*.56:W*.64,y=L.horizon*.72;
 if(S.place===11)return ellipse(W*.135,H*.43,W*.32,H*.4,'url(#light)',.66)+ellipse(W*.83,H*.30,W*.23,H*.38,'url(#light)',.52);
 let out=skyOverlay();
 if(S.place!==7&&S.place!==8&&!raining()&&!snowed()){
  out+=ellipse(x,y,22,22,'url(#light)',.32)+ellipse(x,y,7.5,7.5,'#fff8cc',.94)+ellipse(x-2.6,y-2.2,6,6,'#687299',.9)
 }
 if(S.place===8)out+=ellipse(W*.5,H*.27,27,29,'url(#light)');
 if(S.place===10)for(let j of [.25,.5,.75])out+=ellipse(W*j,H*.5,24,28,'url(#light)');
 return out
}

// Prefer the ground near the player. Keep every existing plot, door and collectible available.
function buddySpot(){
 const {narrow,base,top,mid}=L,room=base-top;
 if(S.place===1&&S.yard)return L.petSpot;
 if(S.place===1)return {x:mid,b:L.fy-10,w:narrow?M(39,L.fy-L.hy-18):36};
 if(S.place===11)return {x:W*(S.moveRoom?.252:.748),b:M(.808*H,base-29),w:M(W*.222,H*.241,78)};
 const target=[.5,.83],bias=({0:[.5,.92],2:[.5,.88],6:[.73,.865],7:[.5,.845],8:[.52,.775],9:[.52,.78],10:[.49,.86]})[S.place]||target;
 let best,score=-Infinity;
 const px=W/innerWidth,safe=M(W*.135,innerWidth>innerHeight?56*px:10*px);
 const minW=X(28,45*px),ideal=X(minW,M(narrow?50:60,room*.21,W*.218));
 for(const w of [ideal,minW]){
  const topBound=top+X(58*px,room*.22)+w;
  for(let b=base-6;b>=topBound;b-=4)for(let x=safe+w*.5;x<=W-safe-w*.5;x+=4){
   const busy=spots.some(s=>s.x<x+w*.5+1&&s.x+s.w>x-w*.5-1&&s.y<b+3&&s.y+s.h>b-w-1);
   let fit=(busy?-8:0)+w/ideal*.32-Math.abs(x/W-bias[0])*.8-Math.abs((b-top)/room-bias[1]);
   if(fit>score){score=fit;best={x,b,w}}
  }
  if(score>0)break
 }
 return best||{x:mid,b:base-7,w:minW}
}
function companionView(){
 if(!petIsHere())return '';
 const {x,b,w}=buddySpot(),k=S.lead,p=buddy(),target='myPet';
 const clue=pawDestination()===S.place,gift=digReady()&&digPlace()===S.place;
 const focus=p.name+(clue?' · Adventure here':gift?' · Treasure nearby':' · My pet');
 const size=w*(grown(k)?1:.89);
 let obj=art(petPic(k),0,0,size,size);
 {
  const badge={flower:'blossom',star:'crystal',ribbon:'pawPrize'}[p.wear];
  if(badge)obj+=art(badge,size*.205,-size*.11,size*.26);
 }
 if(clue||gift){
  const glyph=clue?pawNext()[1]:'treasure';
  obj+='<g class="palAlert">'+ellipse(size*.406,-size*.798,8.9,8.9,'#874316')+
   ellipse(size*.406,-size*.798,7.9,7.9,'#fff8c5')+art(glyph,size*.406,-size*.636,12.5,12.5)+'</g>'
 }
 if(S.place===1)obj+=board(0,1,p.name.length>8?'My pet':p.name,M(45,w*1.13),true,11.5);
 const h=X(w,45*W/innerWidth);
 hot(target,focus,x,b-h*.5+(S.place===1?5:3),h,h);
 return shadow(x,b,w*.56,w*.13)+group(x,b,'<g class="myPal"><g class="breathe">'+obj+'</g></g>')
}
function pastureChild(id,x,y,w){
 if(!S.little[id])return '';
 let grownUp=littleGrown(id),cw=w*(grownUp?.64:.48),cx=x+(id==='cow'?-.37:.42)*w,cy=y+w*.102;
 return shadow(cx,cy,cw*.52,cw*.14)+group(cx,cy,'<g class="breathe">'+art(grownUp?id:barnBabies[id].pic,0,0,cw,cw)+'</g>')
}

function locationMarkup(){
 spots=[];orchardPlots=[];seed=533;
 const place=S.place;
 let base=place>=6?extraView(place):place===0?townView()+fairScene():place===1?scenery()+(!S.yard&&buddy()&&S.resting?signAtFarm():''):place===2?orchardView():friendView(place-3);
 const night=1-daylight();
 const area=rect(0,0,W,H,0,'url(#edge)');
 return base+'<g id="stock">'+(place===1?stockMarkup():'')+'</g><g id="garden">'+(place===1?plots.map(cropMarkup).join(''):place===2?groveMarkup():'')+'</g>'+
  (place===1?sprayHeads():'')+companionView()+snowCaps()+atmosphere()+area+(place===1?riverLanding():'')+'<g id="sunsetLight" opacity="'+Math.sin(night*Math.PI)+'">'+rect(0,0,W,H,0,'url(#evening)')+'</g><g id="night" opacity="'+night+'">'+rect(0,0,W,H,0,'url(#canopy)')+sunsets()+'</g><g id="fx"></g>'
}
let lastPen=-1,loadedBank='',sceneStamp='',lastGardenTick=-1;
// Reuse the shared sprite bank across trips. Hold only the three most recent scenery images.
const visitedViews=[];
function activateView(bank){
 if(!loadedBank){
  screenCanvas.innerHTML=definitions(L.narrow)+'<g id="district"></g>';
  visitedViews.push(bank)
 }else if(bank!==loadedBank){
  const i=visitedViews.indexOf(bank);
  if(i<0){
   const defs=$('#areaTextures');
   if(defs.insertAdjacentHTML)defs.insertAdjacentHTML('beforeend',viewTexture(bank));
   else defs.innerHTML+=viewTexture(bank)
  }else visitedViews.splice(i,1);
  visitedViews.push(bank);
  if(visitedViews.length>3)$('#tex-'+visitedViews.shift())?.remove?.()
 }
 loadedBank=bank
}
function landscape(){
 const bank=backdropId(L.narrow),scene=locationMarkup();
 activateView(bank);
 $('#district').innerHTML=scene;


 sceneStamp=sceneKey();lastLight=lastAnimal=lastField='';lastGardenTick=-1;fx=[];
 screenCanvas.setAttribute('aria-label',placeName(S.place)+'. Tap the place name for Quick travel or open Map.');
 bedsLayout='';syncBeds()
}
function bubble(x,y,id){if(!S.calm)fx.push({x,y,id,start:S.elapsed})}
function frame(force=false){
 if(!L)return;
 if(sceneStamp!==sceneKey()){landscape();hud();save()}
 screenCanvas.classList.toggle('calm',S.calm);
 if(S.place===1&&(force||F(S.elapsed*4)!==lastGardenTick||penClock()!==lastPen)){
  lastGardenTick=F(S.elapsed*4);
  let mark=S.field.map(p=>!p?'_':p.id+'-'+p.nights+'-'+p.waterDay+'-'+stageOf(p)).join('/');
  if(mark!==lastField){$('#garden').innerHTML=plots.map(cropMarkup).join('');lastField=mark;syncBeds()}
  let state=Object.keys(S.feed).map(k=>barnReady(k)?'y':'n').join('');
  if(state!==lastAnimal||penClock()!==lastPen){lastPen=penClock();$('#stock').innerHTML=stockMarkup();lastAnimal=state}
 }
 if(S.place===2&&force)$('#garden').innerHTML=groveMarkup();
 let n=N(1-daylight());
 if(n!==lastLight){$('#night').setAttribute('opacity',n);$('#sunsetLight').setAttribute('opacity',N(Math.sin(n*Math.PI)));lastLight=n}
 if(fx.length){
  fx=fx.filter(f=>S.elapsed-f.start<1.12);
  $('#fx').innerHTML=fx.map(f=>{
   let a=(S.elapsed-f.start)/1.12;
   return group(f.x,f.y-a*35,ellipse(0,0,10,10,'#ffefc6')+art(f.id,0,7,16,15),'opacity="'+N(clamp((1-a)*3,0,1))+'"')
  }).join('')
 }
}
// The live field keeps all its buttons until a swipe actually commits.
// Only the painted scene moves. Both sides share the existing texture bank.
let glide=null;
function stepPlace(direction){return (S.place+places.length+direction)%places.length}
function motionAllowed(){return !S.calm&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&!!screenCanvas.animate&&!!screenCanvas.style}
function glideOffset(x){return 'translate3d('+N(x)+'px,0,0)'}
function stopGlide(){
 const a=glide;if(!a)return;
 glide=null;
 for(let anim of a.animations)anim.cancel();
 a.layer.remove();
 screenCanvas.style.transform='';
 $('#beds').classList.remove('inTransit');
 const hint=$('#tripHint');if(hint)hint.remove()
}
function sceneLayer(){
 const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
 layer.setAttribute('class','slidingScene');
 layer.setAttribute('aria-hidden','true');
 layer.setAttribute('viewBox','0 0 '+W+' '+H);layer.setAttribute('preserveAspectRatio','none');
 screenCanvas.after(layer);$('#beds').classList.add('inTransit');
 return layer
}
function paintNext(dest){
 const original={S,L,plots,spots,orchardPlots,seed,fx};
 // Rendering the preview must never visit an area, advance a quest or save a game.
 try{
  S={...S,place:dest};
  layout(L.top,L.base);
  const bank=backdropId(L.narrow),here=loadedBank;
  if(bank!==here){activateView(bank);activateView(here)}
  return locationMarkup().replace(/ id="(stock|garden|sunsetLight|night|fx)"/g,'')
 }finally{
  ({S,L,plots,spots,orchardPlots,seed,fx}=original)
 }
}
function previewGlide(direction,shift){
 if(!motionAllowed())return;
 if(glide?.direction!==direction||!glide?.tracking){
  stopGlide();
  const dest=stepPlace(direction),drawing=paintNext(dest);
  const layer=sceneLayer();
  layer.innerHTML=drawing;
  const hint=document.createElement('div');
  hint.id='tripHint';hint.setAttribute('aria-hidden','true');
  hint.innerHTML=icon(dest===1?'barn':dest===11?'house':places[dest].pic)+'<span>'+placeName(dest)+'</span>';
  gameArea.append(hint);
  glide={direction,layer,tracking:true,animations:[],offset:0}
 }
 glide.offset=clamp(shift,-innerWidth,innerWidth);
 screenCanvas.style.transform=glideOffset(glide.offset);
 glide.layer.style.transform=glideOffset(glide.offset+direction*innerWidth)
}
function animatePair(a,first,second,ms){
 a.tracking=false;
 const opts={duration:ms,easing:'cubic-bezier(.2,.78,.25,1)',fill:'both'};
 a.animations=[screenCanvas.animate(first,opts),a.layer.animate(second,opts)];
 a.animations[1].onfinish=()=>{if(glide===a)stopGlide()}
}
function snapHome(){
 const a=glide;if(!a?.tracking)return;
 $('#tripHint')?.remove();
 const width=innerWidth*a.direction;
 animatePair(a,[{transform:glideOffset(a.offset)},{transform:glideOffset(0)}],
  [{transform:glideOffset(a.offset+width)},{transform:glideOffset(width)}],175)
}
function leaveScene(){
 const layer=sceneLayer(),old=$('#district');
 const next=document.createElementNS('http://www.w3.org/2000/svg','g');
 next.id='district';old.replaceWith(next);
 old.removeAttribute('id');
 for(const node of old.querySelectorAll('[id]'))if(node.id!=='gable')node.removeAttribute('id');
 layer.append(old);
 return {layer,animations:[],tracking:false}
}
function moveTo(dest,direction=0){
 if(panel==='bedtime'||panel==='welcome'||!Number.isInteger(dest)||dest<0||dest>=places.length||lakeGame.active||barnGame.active)return;
 const from=S.place,offset=glide?.tracking&&glide.direction===direction?glide.offset:0;
 closePanel();stopGlide();drag=null;scrollSum=0;
 if(from===dest&&sceneStamp===sceneKey())return;
 const animate=from!==dest&&motionAllowed();
 const old=animate?leaveScene():null;
 if(from!==dest)S.lastPlace=from;
 S.place=dest;
 save();hud();resize();
 if(!old)return;
 glide=old;
 if(direction){
  const distance=innerWidth*direction;
  animatePair(old,[{transform:glideOffset(distance+offset)},{transform:glideOffset(0)}],
   [{transform:glideOffset(offset)},{transform:glideOffset(-distance)}],clamp(292*(1-M(1,Math.abs(offset)/innerWidth)),120,292))
 }else{
  animatePair(old,[{transform:'scale(1.026)'},{transform:'scale(1)'}],[{opacity:1},{opacity:0}],215)
 }
}
function scrollPlace(n){moveTo(stepPlace(n),n)}


// The small landing sits on the waterfall side of the farm. The can on the
// toolbar also opens the river, even if a custom yard covers the bank.
function riverLanding(){
 if(S.tool>=2||S.yard)return '';
 const u=W/innerWidth;
 const top=X(L.top,$('#where').getBoundingClientRect().bottom*u,$('#goal').getBoundingClientRect().bottom*u);
 const w=X(34,44*u),x=W-(L.narrow?w*.5+1:X(32,52*u)),y=X(top+w*.5+3,H*(L.narrow?.22:.308));
 const h=X(w*.88,44*u);
 if(y+h*.5>=L.fy||x-w*.43<L.bx&&y>L.by-L.barnW*.92)return '';
 hot('bank','Refill watering can at the river',x,y,w,h);
 const bank=path('M-12 -2 Q-4 -13 12 -9 Q22 -6 53 -23 L56 0 Q27 -3 10 5 Q-10 12 -12 -2Z','#52cbce','stroke="#347c83" stroke-width="1.1"')+
   path('M-10 -1 Q0 -10 16 -6 T52 -17 L55 -5 Q40 -6 13 1 Q-1 5 -10 -1Z','#2b9dd1')+
   path('M-4 -4q6 2 12 0 M11 -2q5 1 9 -1 M21 -6l7 -1','none','stroke="#d1fbff" stroke-width="1.2" stroke-linecap="round"');
 let dock='';
 for(let j=0;j<3;j++){
  const x=-14+4*j;
  dock+=rect(x,-5,4,11,1,'#c77836','stroke="#724023" stroke-width=".54"')+rect(x+.3,-4.6,1.1,9,1,'#ffce77')+ellipse(x+2,-3,.56,.56,'#774024')
 }
 return group(x,y,shadow(1,5,18,6)+bank+art('rock',-9,-3,11,9)+dock+
  art('drop',2,2,14,16)+board(0,9,'Refill',31,true,11))
}
function sprayHeads(){
 if(S.tool<2)return '';
 const {fx0,fy,fw,fh,tw,th}=L;
 let out='';
 for(const y of [fy+th*.23,fy+fh-th*.23]){
  for(const side of [-1,1]){
   const s=M(1,tw/28),x=side===1?fx0+fw:fx0;
   const cap=shadow(0,1,6,2)+rect(-1.9,-6,3.8,8,1.2,'#28636c','stroke="#1c3c42" stroke-width=".7"')+
    rect(-4,-8,8,3.6,1.2,'#ed9c32','stroke="#813d19" stroke-width=".85"')+rect(-3.5,-7.5,6.5,1.1,.6,'#ffe48a')+
    path('M-2 -9 L-2 -10 H2 V-9','#245663')+
    path('M0 -11 q-4 -6 -8 -2 M0 -11 q4 -6 8 -2 M0 -12v-5','none','stroke="#237799" stroke-linecap="round" stroke-width="1.8"')+
    path('M0 -11 q-4 -6 -8 -2 M0 -11 q4 -6 8 -2 M0 -12v-5','none','stroke="#b1ffff" stroke-linecap="round" stroke-width="1.1"');
   out+=group(x,y,'<g transform="scale('+s+')">'+cap+'</g>')
  }
 }
 return out
}
function wateringEffect(i,hits){
 const q=plots.find(p=>p.i===i);if(!q)return;
 // The player has one can, even when they tap several crops in quick succession.
 $('#district .pourFx')?.remove();
 const k=clamp(L.tw/36,.82,1.42),side=q.x>W/2?-1:1;
 const animate=motionAllowed();
 let stream='';
 for(let j=-1;j<=1;j++){
  const d='M6 -21 Q'+(-2+j*3)+' -18 '+(j*6)+' -2';
  stream+=path(d,'none','stroke="#0788cc" stroke-width="2.3" stroke-linecap="round" opacity=".8"')+
          path(d,'none','stroke="#c6fbff" stroke-width="1.3" stroke-dasharray="2 3" stroke-linecap="round" class="jet"')
 }
 const can=group(19,-27,'<g class="tiltingCan'+(S.tool===1?' upgradedCan':'')+'">'+art('can',0,16,37,33)+'</g>');
 let splash='';
 for(const j of hits){
  const p=plots.find(o=>o.i===j);
  if(p)splash+=group(p.x,p.y,'<g class="soilSplash">'+ellipse(0,1,L.tw*.32,4,'#2b91c5',.42)+path('M-7 0l-3 -3 M-3 -2l-1 -5 M4 -1l3 -4 M9 1l2 -1','none','stroke="#dbffff" stroke-width="1.7" stroke-linecap="round"')+'</g>')
 }
 const layer=document.createElementNS('http://www.w3.org/2000/svg','g');
 layer.setAttribute('pointer-events','none');
 layer.setAttribute('class',animate?'pourFx flowing':'pourFx');
 layer.innerHTML=splash+group(q.x,q.y,'<g transform="scale('+side*k+' '+k+')"><g class="sprinkle">'+stream+'</g>'+can+'</g>');
 $('#district').append(layer);
 setTimeout(()=>layer.remove(),animate?990:550)
}
function handWater(i){
 if(!thirsty(S.field[i]))return;
 if(!S.canWater&&S.tool<2&&!raining())return openPanel('bank');
 const hits=pourRow(i);
 if(!hits.length)return;
 const empty=!S.canWater&&S.tool<2,more=fieldReport().dry>0;
 finish(!more?'Watered! Tap the clock to sleep.':empty?'Can empty! Tap Refill at the river.':hits.length+' watered · '+S.canWater+' left');
 wateringEffect(i,hits)
}
function doPlot(i){
 if(S.place!==1||!Number.isInteger(i)||i<0||i>=capacity())return;
 const p=S.field[i];
 if(!p)return choosePlot(i);
 if(!ripe(p)){
  if(thirsty(p)&&(!p.established||S.tool>=1))return handWater(i);
  chosenPlot=i;openPanel('plantInfo');return
 }
 let n=0;
 for(const q of plots){
  if(q.i!==i&&S.tool<3)continue;
  const prior=S.field[q.i];
  if(harvest(q.i)){bubble(q.x,q.y-8,prior.id);n++}
 }
 finish((n===1?'1 '+goods[p.id].name.toLowerCase():n+' crops')+' in your bag')
}

function tapWorld(x,y){
 for(let s of spots)if(x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)return actOn(s.action);
 const {house,hy,homeW,homeH,bx,by,barnW,mx,my,shopW,fx0,fy,fw,fh,penX,penY,pw,ph,tw,th,mid,horizon,narrow}=L;
 if(S.place===1){
  if(x>=fx0&&x<fx0+fw&&y>=fy&&y<fy+fh){
   let p=plots.find(q=>F((q.x-fx0)/tw)===F((x-fx0)/tw)&&F((q.y-fy)/th)===F((y-fy)/th));if(p)doPlot(p.i);return
  }
  if(S.yard&&!(x<W*(narrow?.165:.14)&&y<H*(narrow?.58:.37)))return;
  if(S.restore>0&&Math.abs(x-mx)<shopW*.52&&y>=my-shopW*.91&&y<my+4)return actOn('townMarket');
  if((Math.abs(x-bx)<barnW*.52&&y<by+4&&y>=by-barnW*.93)||(Math.abs(x-penX)<pw*.53&&Math.abs(y-penY)<ph*.84))return openPanel(hasAnimal('hen')?'barn':'rebuild');
  if(Math.abs(x-house)<homeW*.5&&y>hy-homeH&&y<hy+4)return moveTo(11);
  if(dateInfo().index!==3&&x<W*(narrow?.165:.14)&&y<H*(narrow?.58:.37)){
   if(waitFor(S.apple))return notice('More apples in '+waitFor(S.apple)+'s');
   S.apple=S.elapsed+40;add('apple');gain(2);bubble(x,y,'apple');return finish('Apple in your bag!')
  }
 }
 if(S.place===11)return openPanel(x>W*.62?'cook':'decorate');
 if(S.place===6)return actOn('fish');
 if(y<horizon)return openPanel('time');
 if(S.place===2&&!S.orchard)return openPanel('deed');
 if(S.place===1&&x>W*(narrow?.88:.89)&&y<H*.55)return actOn('bank');
 if(S.place<6&&x>W*(narrow?.9:.86)&&y<H*.74){bubble(x,y,'drop');return notice('Tap a blue drop to water your crops.')}
}
screenCanvas.addEventListener('click',e=>{let b=screenCanvas.getBoundingClientRect();tapWorld((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height)});


// Set the pose from the farm clock, so reopening a view doesn't restart every animal.
function pasture(id,w,cx,b,delay,shelter,sleep){
 const still=S.calm||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const speed=id==='hen'?1.14:id==='sheep'?.89:.81;
 const p=still?0:((S.elapsed+delay*5)*speed)%15;
 const stepping=(p>=1&&p<4)||(p>=8&&p<11);
 const nibble=p>4.5&&p<7.4||p>12.3&&p<13.7;
 const dx=(id==='hen'?5:3.6)*(p<1?1:p<4?1-(p-1)*2/3:p<8?-1:p<11?(p-8)*2/3-1:1);
 const face=p>7.6&&p<11.2?-1:1;
 const pose=sleep?'Sleep':shelter?'':nibble?'Eat':stepping&&F(p*4)%2?'Walk':'';
 let x=cx+(sleep||still||shelter?0:dx),y=b+(stepping&&!shelter&&!sleep?Math.sin(p*Math.PI*4)*.45:0);
 let scale=sleep||shelter?1:face;
 return shadow(x,y-2,w*.59,w*.143)+group(x,y,'<g transform="scale('+scale+' 1)"><g class="'+(sleep?'breathe':'')+'">'+art(id+pose,0,0,w,w)+'</g></g>')
}
function penClock(){
 return S.calm||daylight()<.26||raining()||snowed()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:F(S.elapsed*8)
}
