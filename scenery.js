'use strict';
// Static scenery is built only on resize or construction. All art lives in the app.
function fenceRun(x,y,w,h){
 const panels=X(1,R(w/(h*1.76))),size=w/panels;let out=shadow(x+w/2,y-1,w*.62,5,.7);
 for(let i=0;i<panels;i++)out+=tile('rail',x+i*size-1,y-h,size+2,h);
 return out
}
function blossoms(x,y,w,flip=false){
 return group(x,y,'<g transform="scale('+(flip?-1:1)+' 1)">'+shadow(0,0,w*.6,w*.1)+art('bush',0,0,w,w*.76)+'</g>')
}
function steppingPath(){
 const {mid:cx,fy,fx0,fw,fh,base,house,hy,bx,by,narrow}=L;
 const fork=fy-(narrow?35:20),w=narrow?9:11;
 const roads=[];
 const trail=(d,width)=>{roads.push({d,width});return ''};
 let mist='',stones='';
 if(narrow){
  mist+=trail('M'+house+' '+(hy-3)+' Q'+cx+' '+(hy+25)+' '+bx+' '+(by-5),w);
  mist+=trail('M'+cx+' '+(hy+7)+' C'+(cx+8)+' '+(hy+32)+' '+(cx-7)+' '+(fy-25)+' '+cx+' '+fy,w*1.65)
 }else{
  mist+=trail('M'+house+' '+(hy-5)+' Q'+house+' '+(fork+2)+' '+(house+16)+' '+fork+' Q'+cx+' '+(fork-4)+' '+(bx-14)+' '+fork+' Q'+bx+' '+fork+' '+bx+' '+(by-7),w*1.33);
  mist+=trail('M'+cx+' '+(fork-3)+' L'+cx+' '+(fy+6),w*1.8)
 }
 const small=narrow&&W<242;
 if(!small){
  for(let s of [-1,1]){
   let x=cx+s*(fw*.5+7);
   mist+=trail('M'+x+' '+(narrow?fy+4:fork)+' Q'+(x+s*3)+' '+(fy+fh/2)+' '+x+' '+(fy+fh-2)+' Q'+x+' '+(fy+fh+7)+' '+(x-12*s)+' '+(fy+fh+7)+' H'+cx,9);
   for(let j=0;j<fh;j+=6+rnd()*7){
    let a=x+s*Math.sin(j/fh*3.14)*1.5+(rnd()-.5)*3;
    stones+=ellipse(a,fy+j,1+rnd()*1.4,.56,'#c98b43',.7)+ellipse(a,fy+j-.5,1+rnd(),.45,'#fff4bc',.85)
   }
  }
 }
 mist+=trail('M'+cx+' '+(fy+fh+5)+' C'+(cx-8)+' '+(base+23)+' '+(cx+19)+' '+(H-26)+' '+(cx+5)+' '+(H+8),w*2);
 for(let j=0;j<6;j++){
  let x=cx+(j%2?1:-1)*3;
  let y=(narrow?hy+17:fork)+j*5;
  if(y>=fy-2)break;
  stones+=ellipse(x,y,3.5,1.6,'#ae713b')+ellipse(x,y-.7,3.6,1.5,'#ffe0a6')
 }

 const lines=(size,fill)=>roads.map(({d,width})=>path(d,'none','stroke="'+fill+'" stroke-width="'+N(width+size)+'" stroke-linecap="round" stroke-linejoin="round"')).join('');
 let grains='';
 for(let i=0;i<140;i++){
  let x=rnd()*35,y=rnd()*35,r=.23+rnd()*.77;
  grains+=ellipse(x,y,r,r*.48,i%2?'#af6129':'#fff5bf',.11+rnd()*.43);
  if(i%8===0)grains+=ellipse(x,y+.43,1.25,.65,'#a15c27',.51)+ellipse(x,y,1.3,.66,'#ffecb6',.77)
 }
 const texture='<defs><pattern id="pebbles" patternUnits="userSpaceOnUse" width="35" height="35">'+grains+'</pattern></defs>';
 let sides='';
 for(let a of [-1,1]){
  let x=cx+a*(fw*.5+12);
  for(let j=1;j<=fh;j+=4+rnd()*6)if(!small){
   sides+=grassFan(x+(rnd()-.5)*2,fy+j,.5+rnd()*.45)
  }
  if(!narrow)for(let j=0;j<cx-house-28;j+=6+rnd()*7){
   sides+=grassFan(cx+a*(j+15),fork-8,.54+rnd()*.66)
  }
 }
 return texture+'<g opacity=".93">'+lines(2,'#b07a2d')+lines(1,'#d49437')+lines(0,'#edb556')+lines(-2,'#f6ca74')+
 lines(-4,'#f8cf7f')+lines(.1,'url(#pebbles)')+stones+'</g>'+sides
}
function grassFan(x,y,q){
 let grass=ellipse(0,.5,2,.49,'#734a11',.38);
 grass+=path('M-1 0 Q-1 -1 -3 -2.5 Q-1 -2.7 0 -1 Q-.8 -3.4 .3 -4 Q1 -2.6 .9 -1 Q2 -2.6 3 -2.4 L1 0 Z','#50971e');
 grass+=path('M-1 0 L-2.4 -1.6 L0 -.6 V-2.6 L.8 -.2 L2 -1.6 L1 0Z','#b8d630');
 return group(x,y,'<g transform="scale('+N(q)+')">'+grass+'</g>')
}
function bed(x,y,w,h,i){
 const a=w*.48,b=h*.45;
 let out=shadow(.7,2,w*.69,h*.63,.76);
 const base=rect(-a,-b+2,a*2,b*2,M(5,h*.18),'#663015')+rect(-a,-b,a*2,b*2,M(5,h*.18),'url(#soil)','stroke="#8f411a" stroke-width=".5"');
 out+=base+rect(-a+1.2,-b+1.2,a*2-2.4,b*2-3,M(4,h*.16),'url(#tilled)','stroke="#dd8840" stroke-width=".61"');
 for(let j=-1;j<2;j++){
  let yy=N(j*b*.49+1);
  out+=path('M'+N(-a*.73)+' '+yy+' q'+N(a*.75)+' 1.6 '+N(a*1.5)+' -.3','none','stroke="#6c2712" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"')
 }
 for(let j=0;j<36;j++){
  let dx=(rnd()-.5)*(w-6),dy=(rnd()-.5)*(h-7),r=.27+rnd()*.74;
  out+=ellipse(dx,dy,r,r*.72,j%2?'#713714':'#ef9a4b',.4+rnd()*.46)
 }
 for(let j=0;j<8;j++){
  let dx=(rnd()-.5)*(w-7),dy=(rnd()-.5)*(h-4),r=.55+rnd()*.8;
  out+=ellipse(dx+.22,dy+.46,r,r*.7,'#552511',.58)+ellipse(dx,dy,r,r*.72,'#c16a30')+ellipse(dx-.14,dy-.3,r*.7,r*.3,'#f3ac59',.75)
 }
 if(i%3!==0)out+=grassFan(-a+2,-b+1.8,.63);
 if(i%4===2)out+=grassFan(a-1,b,.72);
 return group(x,y,out)
}
function farmhouse(){
 const {house:x,hy:y,homeW:w,homeH:h}=L;
 let id='cabin'+S.house,base=tile(id,-w/2,-h,w,h);
 let paint='';
 if(S.paint){
  let top=[.53,.55,.63,.68][S.house];
  paint='<clipPath id="gable">'+rect(-w*.5,-h,w,h*top,0,'white')+'</clipPath><g clip-path="url(#gable)" filter="url(#roof'+S.paint+')">'+base+'</g>'
 }
 let steam='';
 for(let j=0;j<4;j++)steam+='<g class="steam" style="animation-delay:-'+j*.98+'s">'+ellipse(0,0,3.5+j*.5,3+j*.42,'white',.64)+'</g>';
 const chimney=[[.28,.92],[.25,.95],[.26,.82],[.26,.83]][S.house];
 return shadow(x+3,y-3,w*.65,h*.15)+group(x,y,group((chimney[0]-.5)*w,-h*chimney[1],steam)+base+paint)
}
function yardBox(g,p){
 const w=p.w*g.dx,h=p.h*g.dy;
 return {x:g.left+(p.x+p.w/2)*g.dx,y:g.top+(p.y+p.h/2)*g.dy,w,h,b:g.top+(p.y+p.h-.05)*g.dy}
}
function yardLayout(){
 const {top,base,cols,rows}=L,unit=W/innerWidth;
 const head=X(top+5,($('#goal').getBoundingClientRect().bottom+4)*unit,($('#where').getBoundingClientRect().bottom+4)*unit);
 const room=base-head-4,side=W/room>1.24,flip=S.yard.flip;
 const yardW=side?M(W*.52,room*1.72):W*.94,yardH=side?room:room*(rows===4?.575:.607);
 const fieldW=side?W*.918-yardW:W*.936,fieldH=side?room:room-yardH-6;
 const cx=side?(flip?W*.035+fieldW/2:W*.965-fieldW/2):W/2;
 const cy=side?head+room/2:flip?head+fieldH/2:head+room-fieldH/2;
 const g={left:side?(flip?W*.97-yardW:W*.03):W*.03,top:!side&&flip?base-4-yardH:head,dx:yardW/8,dy:yardH/7};
 const th=M(fieldH/rows,fieldW/cols*1.04),tw=M(fieldW/cols,th*1.48),fw=cols*tw,fh=rows*th,fy=cy-fh/2,fx0=cx-fw/2;
 const obj=k=>yardBox(g,S.yard.items.find(p=>p.k===k));
 const a=obj('cottage'),b=obj('stable'),c=obj('market'),d=obj('pasture'),e=obj('pal');
 const homeH=M(a.h*1.02,a.w*.9),homeW=M(a.w*.99,homeH*[1.145,1.165,1.05,1.135][S.house]);
 Object.assign(L,{grid:g,tw,th,fw,fh,fy,fx0,house:a.x,hy:a.b,homeW,homeH,bx:b.x,by:b.b,barnW:M(b.w,b.h*1.19),
  mx:c.x,my:c.b,shopW:M(c.w,c.h*1.12),penX:d.x,penY:d.y+d.h*.12,pw:M(d.w*.93,d.h*1.58),ph:d.h*.74,
  petSpot:{x:e.x,b:e.b-4,w:M(e.w*.85,e.h*.84,52)}});
}
const trailColours={dirt:['#bb8039','#edb65c','#ffdf93'],stone:['#706253','#b49a75','#efe2bc'],brick:['#8c4627','#b8643a','#ffb86e']};
function trailArt(p,g,items){
 const {x,y,w,h}=yardBox(g,p),k=p.k,[rim,base,lit]=trailColours[k];
 const joins=(i,j)=>yardPaths.includes(yardAt(items,p.x+i,p.y+j)?.k);
 const l=joins(-1,0),r=joins(1,0),u=joins(0,-1),d=joins(0,1);
 const a=l?-51:-39,b=r?51:39,c=u?-51:-39,z=d?51:39;
 let result='';
 function lane(inset,fill){
  const A=a+(l?0:inset),B=b-(r?0:inset),C=c+(u?0:inset),Z=z-(d?0:inset);
  const tl=l||u?0:23,tr=r||u?0:23,bl=l||d?0:23,br=r||d?0:23;
  return path('M'+(A+tl)+' '+C+'H'+(B-tr)+'Q'+B+' '+C+' '+B+' '+(C+tr)+'V'+(Z-br)+'Q'+B+' '+Z+' '+(B-br)+' '+Z+'H'+(A+bl)+'Q'+A+' '+Z+' '+A+' '+(Z-bl)+'V'+(C+tl)+'Q'+A+' '+C+' '+(A+tl)+' '+C+'Z',fill)
 }
 result+=lane(0,rim)+lane(3,base);
 const roll=(p.x*5+p.y*7)%3;
 if(k==='dirt'){
  if(!l)result+=rect(a+3,-16,4,29,2,lit);
  if(!u)result+=rect(-20,c+3,38,4,2,lit);
  let chips='';
  for(const [a,b,s] of [[-19,14,6],[10,-11,9],[25,19,4],[-21,-18,3],[14,27,2],[1,-28,3],[-7,14,2]]){
   chips+=ellipse(a,b,s,s*.62,'#ca843b',.86)+ellipse(a,b-2,s,s*.58,lit,.85)
  }
  result+='<g transform="rotate('+roll*90+')">'+chips+'</g>'
 }else{
  const stone=k==='stone',cols=stone?['#d2bea4','#c6b6a5','#edddc5']:['#e98950','#ee9e63','#e0864a'];
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const offset=(j%2===roll%2?-8:8),left=(i?offset:a+3)+1,top=c+4+j*(z-c-7)/3;
   const width=(i?b-3:offset)-left-1,height=(z-c-7)/3-2,rad=stone?11:5;
   result+=rect(left,top+1,width,height,rad,rim)+rect(left,top-1,width,height-2,rad,cols[(i+j+roll)%3])+
    rect(left+5,top+1,width-11,3,1.5,lit,'opacity=".8"')+ellipse(left+width*.7,top+height*.63,3,1.65,rim,.35)
  }
 }
 return '<g transform="translate('+N(x)+' '+N(y)+') scale('+(w/100)+' '+(h/100)+')">'+result+'</g>'
}

function tintYard(name,svg,colour){
 if(!colour&&name!=='combine'||name==='combine'&&colour===3)return svg;
 const id=name==='tractor'?'tractorPaint'+colour:name==='combine'?'combinePaint'+colour:'roof'+colour;
 let painted='<g filter="url(#'+id+')">'+svg+'</g>';
 if(name==='barn'||name==='roof')painted='<g clip-path="url(#'+name+'PaintMask)">'+painted+'</g>';
 return svg+painted
}
function yardArt(p,g,design,editing=false){
 const {x,y,b,w,h}=yardBox(g,p),id=p.k;
 if(yardPaths.includes(id))return trailArt(p,g,design.items);
 if(!editing){
  const actions={stable:['barn','Visit the barn'],market:['townMarket','Sell in town'],cottage:['go:11','Go inside the cottage'],pasture:['barn','Care for animals'],
   pond:['go:6','Go to Mirror Lake'],bridge:['go:6','Cross to Mirror Lake'],mailbox:['friends','Visit neighbours'],
   windmill:['go:10','Visit Mill Lane'],picnic:['cook','Open the kitchen'],swings:buddy()?['myPet','Play with your pet']:null,slide:buddy()?['myPet','Play with your pet']:null};
  if(actions[id])hot(...actions[id],x,y,w*.98,h*.98);
  if(id==='cottage')return farmhouse();
  if(id==='pal'){
   if(!buddy()||!S.resting)return '';
   hot('myPet','Pet resting at home',x,y,w,h);
   return art('pethouse',x,b,w*.91,h*.92)
  }
 }
 if(id==='pasture'){
  const pw=editing?w*.9:L.pw,ph=h*.74,bottom=y+.49*h,back=bottom-ph;
  let out=ellipse(x,y+.08*h,pw*.55,h*.444,'#7b9736',.52)+ellipse(x,y+.05*h,pw*.54,h*.415,'#d9e884',.7);
  out+=fenceRun(x-pw*.48,back,pw*.96,ph*.33);
  for(let s of [-1,1]){
   let a=x+s*pw*.466,z=x+s*pw*.49;
   for(let f of [.1,.25]){
    const line='M'+a+' '+(back-f*ph)+' L'+z+' '+(bottom-f*ph);
    out+=path(line,'none','stroke="#8c451c" stroke-width="'+ph*.089+'"')+path(line,'none','stroke="#df984e" stroke-width="'+ph*.052+'"')
   }
  }
  if(editing)out+=art('cow',x-w*.113,b-h*.13,w*.55,h*.72)+art('hen',x+w*.237,b-h*.08,w*.28,h*.46)+fenceRun(x-pw*.51,bottom,pw*1.02,h*.2);
  return out
 }
 const artKey={cottage:'cabin'+S.house,stable:'barn',market:'shop',pal:buddy()?petPic(S.lead):'buddy0'}[id]||id;
 let pic=art(artKey,x,b,w*(id==='picket'||id==='rail'?1.04:.96),h*.976);
 if(id==='stable'){
  if(!editing)pic=tile('barn',x-L.barnW/2,b-L.barnW*.9,L.barnW,L.barnW*.9);
  pic=tintYard('barn',pic,design.barn)
 }
 if(id==='market'&&!editing)pic=tile('shop',x-L.shopW/2,b-L.shopW*.88,L.shopW,L.shopW*.88);
 if(id==='cottage')pic=tintYard('roof',pic,design.roof);
 if(id==='pal'&&editing)pic=art('pethouse',x+w*.14,b-h*.16,w*.625,h*.8)+art(artKey,x-w*.155,b,w*.66,h*.77);
 return shadow(x,b-h*.045,w*.56,h*.129)+pic
}
function yardLayers(g,design,editing=false){
 return design.items.slice().sort((a,b)=>Number(yardPaths.includes(b.k))-Number(yardPaths.includes(a.k))||a.y+a.h-b.y-b.h).map(p=>yardArt(p,g,design,editing)).join('')
}
function yardScenery(){
 const {grid,fx0,fy,fw,fh,tw,th}=L;
 seed=1477;
 let out=backMeadow()+yardLayers(grid,S.yard);
 for(let row of plots)out+=bed(row.x,row.y,tw,th,row.i);
 if(S.tool>=3){
  const working=S.machines.combine&&S.auto,driving=working&&S.elapsed-(S.lastRun??-50)<3,key=working?'combine':'tractor',w=M(tw,36);
  const vehicle=tintYard(key,art(key,0,0,w,w*.78),S.yard.machine);
  out+=group(fx0+fw-w*.34,fy+fh+5,'<g class="'+(driving?'run':'')+'" style="--travel:'+N(w-fw)+'px">'+shadow(0,0,w*.58,4)+vehicle+'</g>')
 }
 return out
}


function scenery(){
 if(S.yard)return yardScenery();
 const {mid,fx0,fy,fw,fh,tw,th,house,hy,homeW,bx,by,barnW,mx,my,shopW,penX:px,penY:py,pw,ph,narrow}=L;
 seed=1477;
 let extra=narrow?0:clamp((495-W)*.48,0,W*.14);
 let out=backMeadow()+steppingPath();
 if(!narrow){
  let y=hy-15;
  out+=fenceRun(house+homeW*.29,y,bx-house-homeW*.29-barnW*.24,16);
  out+=fenceRun(house-homeW*.77,y+1,homeW*.48,17);
  out+=vegetation(house-homeW*.44,hy+2,homeW*.4)+vegetation(bx+barnW*.45,by+2,barnW*.32,true);
  
 }else{
  out+=fenceRun(house+18,hy-11,bx-house-36,12)+vegetation(house-homeW*.47,hy,25)
 }
 out+=farmhouse();
 hot('go:11','Inside cottage',house,hy-L.homeH*.45,homeW*.86,L.homeH*.86);
 if(hasAnimal('hen'))hot('barn','Visit the barn',bx,by-barnW*.42,barnW*.95,barnW*.85);
 if(S.restore>0)hot('townMarket','Sell at the farm stand',mx,my-shopW*.42,shopW*.9,shopW*.85);
 if(hasAnimal('hen'))out+=shadow(bx+2,by-3,barnW*.65,barnW*.16)+tile('barn',bx-barnW/2,by-barnW*.9,barnW,barnW*.9);
 else{
  out+=art('hedge',bx,by-6,barnW*1.09,barnW*.62)+art('wood',bx-13,by-3,33)+art('toolbox',bx+9,by-3,30);
  out+=board(bx,by+1,'Rebuild',57,true,14);
  hot('rebuild','Restore your farm',bx,by-11,X(barnW,57),45)
 }
 const bottom=py+ph/2,back=py-ph/2;
 if(S.restore===0){
  out+=shadow(mx,my-2,shopW*.53,6)+art('well',mx,my,shopW*.94)+art('daisies',mx-shopW*.32,my+2,shopW*.34);
  hot('watering','How to water crops',mx,my-shopW*.33,shopW,shopW*.89)
 }else out+=shadow(mx+1,my-3,shopW*.68,shopW*.17)+tile('shop',mx-shopW/2,my-shopW*.88,shopW,shopW*.88);
 
 if(!hasAnimal('hen')){
  const fence=px-pw*.42;
  out+=fenceRun(fence,py+ph*.34,pw*.85,ph*.37);
  out+=art('sunflowers',px,py+ph*.35,pw*.87,ph*1.33)+art('tulips',px+pw*.24,py+ph*.50,pw*.45);
  hot('friends','Meet the neighbours',px,py,pw,ph*1.25)
 }else{
 if(dateInfo().index!==3)out+=ellipse(px,py,pw*.5,ph*.59,'#abd34b',.42);
 out+=fenceRun(px-pw*.46,back,pw*.92,ph*.33);
 for(let s of [-1,1]){
  let ax=px+s*pw*.445,bx=px+s*pw*.49;
  for(let h of [4,10]){
   let d='M'+ax+' '+(back-h)+' L'+bx+' '+(bottom-h);
   out+=path(d,'none','stroke="#81451f" stroke-width="3.4" stroke-linecap="round"')+path(d,'none','stroke="#dc9147" stroke-width="2.1"')
  }
  out+=rect((ax+bx)/2-1.55,py-13,3.1,13,1.2,'url(#bronze)','stroke="#7a381c" stroke-width=".55"')
 }
 }
 for(let row of plots)out+=bed(row.x,row.y,tw,th,row.i);
 const fl=fy+fh;

 if(S.machines.combine&&S.auto){
  let driving=S.elapsed-(S.lastRun??-50)<3;
  let dest=fx0+fw-14;
  out+=group(dest,fl+6,'<g class="'+(driving?'run':'')+'" style="--travel:'+N(32-fw)+'px">'+shadow(0,0,22,4)+art('combine',0,0,43,35)+'</g>')
 }else if(S.tool>=3&&(!narrow||L.base-fl>=30)){
  let x=narrow?mid+(fw*.31):fx0+fw+21,y=narrow?fl+25:fl+5;
  out+=shadow(x,y,18,4)+art('tractor',x,y,34,30)
 }
 return out
}

// Rooms use the same coordinates for painted objects and touch targets.
const places=[
 {title:'Town',name:'Pennybrook Town',pic:'store',tip:'Pet shop, shopping and selling'},
 {title:'Farm',name:'My farm',pic:'house',tip:'Crops and animals'},
 {title:'Orchard',name:'Orchard Hill',pic:'treeapple',tip:'Grow fruit trees'},
 {title:'Mia',name:'Mia’s farm',pic:'bakery',tip:'The bakery'},
 {title:'Finn',name:'Finn’s farm',pic:'lodge',tip:'Forest lodge'},
 {title:'Bea',name:'Bea’s farm',pic:'studio',tip:'Art studio'}
];
const treeSteps=['Sapling','Young tree','Blossoms','Ready to pick'];
const chores=[['Gather eggs','egg','hen'],['Help with milking','milk','cow'],['Pick an apple','apple','treeapple']];
let spots=[],orchardPlots=[];
function isBackdrop(id){return /^(lakeView|woodView|mineView|coastView|roomView|valley|tall|autumnWide|autumnTall|winterWide|winterTall)$/.test(id)}
function backdropId(narrow){
 if(S.place>=6&&S.place<=9)return ['lakeView','woodView','mineView','coastView'][S.place-6];
 if(S.place===11)return 'roomView';
 let season=dateInfo().index;
 return season<2?(narrow?'tall':'valley'):(season===2?'autumn':'winter')+(narrow?'Tall':'Wide')
}
function backMeadow(){
 let {narrow}=L,extra=narrow?0:clamp((495-W)*.48,0,W*.14);
 let meadow=tile(backdropId(narrow),-extra*.4,0,W+extra,H);
 if(dateInfo().index===0){
  const w=M(W*.25,H*.36),b=H+(narrow?1:4);
  for(let side of [-1,1]){
   const x=side<0?w*.17:W-w*.17;
   meadow+=group(x,b,'<g transform="scale('+side+' 1)">'+art('blossom',0,0,w,w)+'</g>')
  }
 }
 return meadow
}
function vegetation(x,y,w,flip=false){
 let k=dateInfo().index;
 if(k===3)return ellipse(x,y-1,w*.46,w*.117,'#c1d7eb')+ellipse(x,y-2,w*.42,w*.132,'#fbfeff');
 if(k===2)return shadow(x,y,w*.51,w*.12)+art('pumpkin4',x,y,w,w*.65);
 if(k===0&&w>=28)return shadow(x,y,w*.51,w*.12)+art('blossom',x,y,w,w*.95);
 return ['storm','breeze'].includes(sky())?group(x,y,'<g class="gust">'+blossoms(0,0,w,flip)+'</g>'):blossoms(x,y,w,flip)
}
function hot(action,label,x,y,w,h){
 spots.push({action,label,x:N(x-w/2),y:N(y-h/2),w:N(w),h:N(h)})
}
function board(x,y,label,w,accent=false,h=15){
 const size=M(h*.54,w/(1+label.length*.58));
 return group(x,y,shadow(0,h*.63,w*.55,h*.27)+
 rect(-w*.5,-h/2+1.4,w,h,4.2,'#68391e')+
 rect(-w*.5,-h/2,w,h,4.2,accent?'#177962':'#ffedb6','stroke="#77411d" stroke-width="1.3"')+
 path('M'+(-w*.5+4)+' '+(-h*.5+1.6)+' h'+(w-8),'none','stroke="'+(accent?'#54cba8':'#fffce3')+'" stroke-linecap="round" stroke-width=".85"')+
 '<text x="0" y="'+N(size*.334)+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-size="'+N(size)+'" font-weight="bold" fill="'+(accent?'#fffbe1':'#55250f')+'">'+label+'</text>')
}
function pathTo(x,y,tx,ty,width=10){
 let d='M'+x+' '+y+' Q'+x+' '+ty+' '+tx+' '+ty;
 return path(d,'none','stroke="#bf813d" stroke-linecap="round" stroke-width="'+(width+1)+'"')+
 path(d,'none','stroke="#f5c670" stroke-linecap="round" stroke-width="'+width+'"')
}
function plaza(x,y,w,h){
 let s=shadow(x,y+3,w*1.035,h*1.12)+ellipse(x,y,w,h,'#c58b50')+ellipse(x,y-1,w-1,h-1,'#edb867');
 for(let j=-h+3;j<h-2;j+=5){
  let ext=(w-4)*Math.sqrt(1-M(1,(j/(h-1))**2));
  for(let i=-ext+(j%2?2:0);i<ext-8;i+=9)s+=rect(x+i,y+j-2,8,4,1.65,['#ffdb91','#ffda8c','#fbc97b','#f4c178'][F(rnd()*4)])
 }
 return s
}
function signAtFarm(){
 const {mid,fy,narrow}=L,y=fy-6,h=narrow?M(41,fy-L.hy-23):39;
 hot('map','Open the map',mid,y-h*.46,h*.89,h+4);
 return shadow(mid,y,h*.56,h*.12)+art('sign',mid,y,h*.95,h)+board(mid,y-1,'Map',26,true,10.5)
}
// Arrange shops around an open square and leave the central path free on fair days.
function townPlan(){
 const {top,base,narrow}=L,r=base-top;
 const stops=narrow?[[.244,.458],[.756,.458],[.244,.812],[.756,.812]]:[[.177,.604],[.392,.558],[.608,.558],[.823,.604]];
 return stops.map(([u,v])=>[W*u,top+r*v])
}
function townView(){
 const {mid,base,top,narrow}=L,r=base-top,pts=townPlan();
 const sz=narrow?M(W*.325,r*.245):M(W*.171,101,r*.315);
 const square=top+r*(narrow?.585:.735);
 let out=backMeadow()+pathTo(mid,H,mid,top+r*.424,16);
 if(narrow){
  for(const [x,b] of pts)out+=pathTo(x,b+1,mid,b+1,8)
 }else{
  out+=pathTo(pts[0][0],square,pts[3][0],square,11);
  for(const [x,b] of pts)out+=pathTo(x,square,x,b,9)
 }
 out+=plaza(mid,square,narrow?W*.247:W*.213,r*(narrow?.102:.106));
 for(let [i,[x,b]] of pts.entries()){
  const size=sz*(i===3?.92:1),title=['Market','Nursery','Workshop','Pet shop'][i];
  out+=shadow(x,b-2,size*.58,size*.115)+art(['store','nursery','workshop','pethouse'][i],x,b,size,size);
  const signW=M(80,X(53,sz*.94)),signH=clamp(sz*.218,13,16);
  out+=board(x,b+5,title,signW,i===0||i===3,signH);
  hot(['market','nursery','workshop','adoption'][i],title,x,b-size*.39,X(size,signW),size*.86+19)
 }
 return out
}
function friendHouse(){
 const {narrow,mid,top,base}=L,r=base-top;
 return {x:narrow?mid:W*.317,y:top+r*(narrow?.477:.604),w:narrow?M(W*.493,r*.31):M(W*.258,r*.414)}
}
function friendView(i){
 const {narrow,mid,top,base}=L,r=base-top,j=neighbours[i],{x,y,w}=friendHouse();
 const py=top+r*(narrow?.808:.779),px=W*(narrow?.253:.547),tx=W*(narrow?.747:.765),ty=py;
 const h=M(narrow?W*.31:r*.315,r*.29),sz=M(narrow?W*.242:r*.256,r*.217);
 const center=(px+tx)/2;
 let out=backMeadow()+pathTo(mid,H,x,y-5,15)+pathTo(tx,ty-4,mid,py-4,9)+pathTo(px,py-4,mid,py-4,9);
 out+=plaza(center,py-4,narrow?W*.35:W*.167,r*.106);
 const tree=art(['blossom','young','treeplum'][i],x-w*.584,y-w*.065,w*.435,w*.6);
 out+=fenceRun(x-w*.61,y-4,w*1.24,w*.18)+tree;
 out+=shadow(x,y,w*.62,w*.11)+art(places[i+3].pic,x,y,w,w);
 if(i===0&&S.petStory>=3)out+=art('daisies',x+w*.42,y+5,w*.29);
 else out+=vegetation(x+w*.45,y+2,w*.216);
 out+=shadow(px,py,h*.39,5)+art('farmer'+(i+1),px,py,h*.82,h);
 const familiar=knows(i),req=request(i),bubbleX=px+h*.353,bubbleY=py-h*.852;
 out+=ellipse(bubbleX,bubbleY,10,10,'#9e5824')+ellipse(bubbleX,bubbleY,9,9,'#fff6cf')+art(familiar?req.id:'heart',bubbleX,bubbleY+7,14,14);
 out+=board(px,py+6,familiar?j.name:'Say hello',familiar?(narrow?46:54):61,true,14);
 hot('visit:'+i,familiar?j.name+'’s order':'Introduce yourself',px,py-h*.39,X(h*.916,familiar?46:61),h+16);
 hot('visit:'+i,'Visit '+(familiar?j.name:landmark(i)),x,y-w*.44,w,w*.9);
 const done=S.helpers[i]===S.day;
 out+=shadow(tx,ty,sz*.59,5)+art(chores[i][2],tx,ty,sz,sz);
 if(!familiar)return out;
 out+=board(tx,ty+6,done?'Done today':'Help out',narrow?59:66,!done,14);
 hot('favour:'+i,chores[i][0],tx,ty-sz*.33,X(sz+9,59),sz+16);
 return out
}


function orchardSignY(){return L.top+(L.base-L.top)*(L.narrow?.18:.124)}
function orchardView(){
 const {top,base,mid,narrow}=L,r=base-top,cols=narrow?2:3,rows=6/cols;
 const dx=narrow?M(W*.386,116):M(W*.218,130),dy=r*(narrow?.253:.374),size=M(dx*.77,dy*(S.orchard?.85:.802));
 let y0=base-16-(rows-1)*dy;
 let out=backMeadow()+pathTo(mid,H,mid,y0-2,13);
 orchardPlots=[];
 for(let row=0;row<rows;row++){
  let b=y0+row*dy;
  out+=pathTo(mid-(cols-1)*dx/2,b,mid+(cols-1)*dx/2,b,10);
  if(row===0)out+=fenceRun(mid-cols*dx*.47,b-22,cols*dx*.94,16);
  for(let col=0;col<cols;col++){
   let i=row*cols+col,x=mid+(col-(cols-1)/2)*(narrow&&row===rows-1&&petIsHere()?dx*1.17:dx);
   out+=shadow(x,b,size*.52,size*.115)+ellipse(x,b-1,size*.422,size*.116,'#72381d')+ellipse(x,b-2,size*.41,size*.116,'#b4652d');
   for(let a=0;a<17;a++)out+=ellipse(x+(rnd()-.5)*size*.58,b-2+(rnd()-.5)*size*.124,.9,.52,'#e8994f');
   orchardPlots.push({x,b,size,i});
   if(S.orchard)hot('tree:'+i,S.trees[i]?fruits[S.trees[i].id].name+' tree':'Plant a fruit tree',x,b-size*.398,narrow&&row===rows-1&&petIsHere()?dx*.70:dx*.89,size*1.068)
  }
  for(let s of [-1,1])out+=vegetation(mid+s*(cols*dx*.468),b+4,narrow?19:32,s===1)
 }
 if(!S.orchard)hot('deed','Buy Orchard Hill',mid,orchardSignY(),126,32);
 return out
}
function groveMarkup(){
 let out='';
 for(let {i,x,b,size} of orchardPlots){
  const tr=S.orchard?S.trees[i]:{id:Object.keys(fruits)[i],ready:0};
  if(!tr){
   out+=ellipse(x,b-13,10,10,'#6c3f1c')+ellipse(x,b-14,9.1,9.1,'#fff3ba')+path('M'+x+' '+(b-18)+'v8 M'+(x-4)+' '+(b-14)+'h8','none','stroke="#549124" stroke-width="2.7" stroke-linecap="round"');
   continue
  }
  let stage=treeStage(tr),id=['sapling','young','blossom','tree'+tr.id][stage],s=size*[.58,.79,.95,1][stage];
  out+=shadow(x,b-2,s*.55,s*.11)+art(id,x,b-2,s,s);
  if(stage===3&&S.orchard)out+=star(x+s*.33,b-s*.71,6,i*.54)+star(x-s*.37,b-s*.47,4,i*.21);
  if(S.orchard)out+=board(x,b+3,fruits[tr.id].name,M(size*.95,52),stage===3,12);
 }
 if(!S.orchard)out+=board(L.mid,orchardSignY(),'View orchard land',104,true,17);
 return out
}

places.push(
 {title:'Lake',name:'Mirror Lake',pic:'rod',tip:'Go fishing'},
 {title:'Woods',name:'Maple Woods',pic:'wood',tip:'Gather timber'},
 {title:'Mine',name:'Crystal Mine',pic:'crystal',tip:'Mine stones'},
 {title:'Beach',name:'Sandy Cove',pic:'shell',tip:'Find treasure'},
 {title:'Mill',name:'Mill Lane',pic:'mill',tip:'Craft and build'},
 {title:'Home',name:'My cottage',pic:'chair',tip:'Decorate and cook'}
);
function extraView(p){
 const {base,mid,top,narrow}=L,r=base-top;
 if(p===11)return livingRoom();
 if(p===10)return millLane();
 let out=tile(['lakeView','woodView','mineView','coastView'][p-6],0,0,W,H);
 if(p===6){
  let w=M(60,W*.227);
  for(let i=0;i<3;i++){
   let x=mid+(i-1)*W*.245,y=top+r*(i===1?.38:.527),f=S.fish,hit=f?.spot===i,bite=hit&&!waitFor(f.at);
   let o=ellipse(0,0,w*.4,w*.112,'#055579',.36);
   for(let j=1;j<=3;j++)o+='<g class="lakewave" style="animation-delay:-'+(j*.97)+'s">'+path('M-12 0a12 3.5 0 1 0 24 0a12 3.5 0 1 0 -24 0','none','stroke="#baf5ff" stroke-width="1.2"')+'</g>';
   if(hit){
    o+=path('M0 0 Q'+((mid-x)*.68)+' -28 '+(mid-x)+' '+(H*.75-y),'none','stroke="#fffdd1" stroke-width=".8"');
    if(bite)o+='<g class="float">'+art(f.id,0,-3,w*.7,w*.6)+star(w*.22,-w*.4,5,0)+'</g>';
    else o+='<g class="float">'+ellipse(0,-4,3,5,'#e44129')+rect(-3,-5,6,3,1,'white')+'</g>'
   }else o+='<g class="fishswim">'+path('M-6 -1 Q-1 -7 8 0 Q-1 6 -6 1 L-11 4 L-11 -4 Z','#004e69','opacity=".72"')+'</g>';
   if(!f||hit)o+=board(0,14,hit?'Resume':['Lilies','Deep','Reeds'][i],w*.96,true,13);
   out+=group(x,y,o);
   hot('cast:'+i,f?'Resume fishing':'Fish at '+['Lily Cove','Deep Water','The Reeds'][i],x,y-2,w,w*.98)
  }
  if(S.fish)out+=art('rod',mid+8,H*.86,M(84,W*.27));
 }else{
  let w=X(44*W/innerWidth,M(40,W*.18,r*.165)),a=wildLoot[p];
  const coords=p===7?[[.28,.36],[.67,.34],[.5,.56],[.23,.78],[.76,.81]]:[[.22,.52],[.5,.45],[.78,.55],[.35,.84],[.66,.84]];
  for(let i=0;i<a.length;i++){
   let [u,v]=coords[i],x=W*u,y=top+r*v;
   if(S.foraged[p+'-'+i]===S.day){out+=ellipse(x,y,w*.28,3,'#4c2c13',.14);continue}
   let obj=shadow(x,y+w*.29,w*.66,w*.18)+art(a[i],x,y+w*.33,w*.93,w*.81)+star(x+w*.31,y-w*.26,5,.51*i);
   out+=obj;hot('find:'+i,'Gather '+goods[a[i]].name,x,y,w*1.04,w*1.01)
  }
  if(!spots.length)out+=board(mid,top+r*.68,'More tomorrow',110,true,18)
 }
 return out
}
function millLane(){
 const {top,base,narrow,mid}=L,r=base-top;
 let out=backMeadow()+pathTo(mid,H,mid,top+r*.44,15);
 const points=narrow?[[.27,.474],[.736,.474],[.5,.864]]:[[.24,.63],[.51,.585],[.775,.63]];
 let sz=narrow?M(W*.336,r*.249):M(W*.20,r*.43);
 for(let [u,v] of points)out+=pathTo(W*u,top+r*v,mid,top+r*v,9);
 for(let i=0;i<3;i++){
  let [u,v]=points[i],x=W*u,b=top+r*v,k=['mill','glass','combine'][i],active=S.machines[k];
  let title=active?['Mill','Greenhouse','Combine'][i]:['Restore','Build','Upgrade'][i];
  if(i===0&&active&&S.batch)title=waitFor(S.batch.ready)?'Working':'Collect';
  if(i===1&&active&&S.glassReady)title='Pick crops';
  out+=shadow(x,b,sz*.58,10);
  out+='<g opacity="'+(active?1:.68)+'">'+art(k,x,b,sz,sz)+'</g>';
  if(!active)out+=art('toolbox',x+sz*.335,b,sz*.26);
  if(active&&(title==='Collect'||title==='Pick crops'))out+=star(x+sz*.25,b-sz*.63,10,i);
  out+=board(x,b+6,title,M(sz,86),active,16);
  hot('project:'+k,title+' '+k,x,b-sz*.35,sz,sz*1.09)
 }
 return out
}
function livingRoom(){
 const {narrow,mid,top,base}=L;
 let ww=X(W,H*.94),x0=(W-ww)/2;
 let out=tile('roomView',x0,0,ww,H);
 out+=ellipse(x0+ww*.135,H*.438,47,39,'url(#light)',.46);
 let size=M(W*.235,H*.29);
 const x=k=>W*(S.moveRoom?1-k:k);
 for(let [id,u,b,w,h] of [['rug',.5,.82,2.08,.81],['pot',.79,.59,.7,1.1],['books',.816,.57,.87,1.12],['hearth',.495,.598,1.13,1.06],['sofa',W>H?.2:.21,.667,1.48,1.13],['quilt',W>H?.307:.209,W>H?.82:.828,.93,.94],['chair',.237,.704,1.22,1.34],['table',.54,.685,1.02,.91]]){
  if(S.furn[id]!==1)continue;
  let a=x(u),y=M(b*H,base-3);
  if(id==='quilt')y=M(y,base-24);
  if(id==='quilt'&&W>H&&S.furn.sofa===1)a=x(.345);
  if(id==='hearth'&&W>H&&!S.moveRoom){a=x0+ww*.15;y=H*.492;w=1.47;h=1.24}
  if(id==='quilt')hot('time','Go to bed',a,y-size*h/2,size*w,size*h);
 if(id==='rug')out+=tile(id,a-size*w/2,y-size*h,size*w,size*h);
  else out+=shadow(a,y-1,size*w*.54,6)+group(a,y,art(id,0,0,w*size,h*size));
  
 }
 let badges=[...story.map((j,i)=>S.stories[i]?j[3]:null),...fairThings.map((j,i)=>S.shelf[i]?j:null)].filter(Boolean);
 if(Object.keys(S.badges).length)badges.push('trophy');
  if(S.petStory>=3)badges.push('pawPrize');
  if(S.petStory>=9)badges.push('treasure');
 if(badges.length){
  let width=M(27,W*.089),y=H*.454;
  out+=rect(mid-width*badges.length*.5,y,width*badges.length,4,2,'#8b4719');
  badges.forEach((a,i)=>{out+=art(a,mid+width*(i-(badges.length-1)/2),y,width*.87)})
 }
 let b=base-16;
 out+=board(mid,b,'Bedtime',75,true,16);
 hot('time','Bedtime and calendar',mid,b,78,27);
 return out
}
function fairScene(){
 let d=dateInfo();if(d.date!==7||S.place!==0)return '';
 let out='',w=X(41*W/innerWidth,M(28,W*.118)),mid=W*.5,y=L.top+(L.base-L.top)*(L.narrow?.169:.164);
 let colors=['#eb4d48','#ffd338','#5cbd6f','#3eaade'];
 for(let i=0;i<13;i++){
  let x=W*(.17+i*.055),b=y+5*Math.sin(Math.PI*i/12);
  out+=path('M'+(x-4)+' '+b+'l4 8 4 -8z',colors[i%4])
 }
 out+=board(mid,y+3,fairNames[d.index],108,true,16);
 spots=spots.filter(s=>s.action!=='map');
 const pos=L.narrow?[[.5,.414],[.5,.586],[.5,.763]]:[[.25,.81],[.5,.742],[.75,.81]];
 pos.forEach(([a,b],i)=>{
  if((S.festival[S.day]||0)&(1<<i))return;
  let x=W*a,yy=L.top+(L.base-L.top)*b;
  out+=group(x,yy,'<g class="float">'+ellipse(0,0,w*.52,w*.52,'#ffe171')+ellipse(0,0,w*.46,w*.46,'#fff8cb')+art(fairThings[d.index],0,w*.36,w*.76)+star(w*.33,-w*.34,5,i)+'</g>');
  // Festival tokens take precedence over shop doors where their pictures intersect.
  hot('token:'+i,'Find fair prize',x,yy,w*1.13,w*1.13)
 });
 return out
}
