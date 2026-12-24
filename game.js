'use strict';
// Game rules use active play time. No network, ads or real-money purchases.
const crops={
 carrot:{name:'Carrot',cost:0,value:6,days:4,legacySeconds:15,level:1,xp:3},
 tomato:{name:'Tomato',cost:3,value:14,days:5,legacySeconds:27,level:2,xp:5},
 corn:{name:'Corn',cost:5,value:23,days:6,legacySeconds:42,level:3,xp:8},
 berry:{name:'Blueberry',cost:8,value:33,days:6,legacySeconds:55,level:4,xp:10},
 pumpkin:{name:'Pumpkin',cost:12,value:51,days:7,legacySeconds:78,level:5,xp:14}
};
const goods={...crops,egg:{name:'Egg',value:12},milk:{name:'Milk',value:20},wool:{name:'Wool',value:37},apple:{name:'Apple',value:9}};
const animals={
 hen:{name:'Pip',kind:'Chicken',item:'egg'},
 cow:{name:'Clover',kind:'Cow',item:'milk'},
 sheep:{name:'Cloud',kind:'Sheep',item:'wool'}
};
const plans={
 house:[['Build a porch',80,2,'A front porch and picket railings.'],['Add a loft',200,4,'A taller roof and your own flag.'],['Finish the farmhouse',490,7,'A grand home with a golden crest.']],
 land:[['East field',95,2,'Grow 15 crops at once.'],['Hilltop field',235,4,'Space for 18 crops.'],['South field',520,6,'A fourth row, for 24 crops.']],
 tool:[['Wide watering can',60,2,'Holds 8 squares. Tap a dry crop to water its row. Each dry square uses one measure.'],['River irrigation',150,3,'Connect all your plots to the river. Waters every morning and when you plant.'],['Mini tractor',360,5,'Harvest all ripe crops with one tap.'],['Seed drill',580,7,'Choose one plot or a whole row when you plant.']],
 barn:[['Adopt Cloud',135,3,'A fluffy sheep who grows wool.'],['Feed trough',295,5,'Animals make two items at a time.'],['Cosy barn',440,6,'Automatically feed animals after each collection.']]
};
const neighbours=[
 {name:'Mia',job:'Baker',asks:[['carrot',2,'Let’s bake carrot muffins for the picnic!'],['egg',2,'I’m making pancakes for the village.'],['milk',2,'I need milk for my custard tarts.'],['pumpkin',2,'Can you help me bake a pumpkin pie?']]},
 {name:'Finn',job:'Ranger',asks:[['egg',1,'I need a snack for a long hike.'],['tomato',3,'Let’s pack sandwiches for the trail!'],['corn',2,'The duck pond could use some corn.'],['berry',3,'Blueberries are my favourite hiking snack.']]},
 {name:'Bea',job:'Artist',asks:[['milk',1,'A little milk for my cocoa, please!'],['carrot',4,'I’m painting a basket of carrots.'],['berry',2,'Can we make some purple paint?'],['wool',2,'Let’s make scarves for the village.']]}
];
const tasks=[
 ['carrot',3,'Pick 3 carrots','Tap the sparkling orange carrots in your field.','carrot',15],
 ['sold',1,'Sell a harvest','Go to Town, then tap the Market to sell one item.','coin',15],
 ['plant',3,'Plant 3 seeds','Tap a plus sign and choose your seeds. Carrots are always free.','seed',15],
 ['water',3,'Water 3 crops','Tap the blue drops on your seedlings. Refill your can at the river.','can',20],
 ['care',2,'Feed 2 treats','Tap the barn and give your chicken and cow a treat. Food is free.','hen',25],
 ['order',1,'Help a friend','Tap Friends. Bring a neighbour everything on their list.','friends',30],
 ['built',1,'Upgrade your farm','Open Build to buy a home, field, barn or tool upgrade.','hammer',35],
 ['produce',3,'Collect 3 goods','Visit the barn and collect eggs, milk or wool.','egg',35],
 ['tomato',5,'Pick 5 tomatoes','Choose tomato seeds, plant, water and harvest five.','tomato',40],
 ['land',1,'Grow your field','Buy the East field under Build.','field',50],
 ['barn',1,'Welcome Cloud','Adopt the sheep at the barn or under Build.','sheep',65],
 ['house',1,'Build a porch','Choose House under Build to add a porch.','house',65],
 ['order',6,'Help friends 6 times','Finish six orders for your neighbours.','heart',70],
 ['tool',3,'Get a tractor','Buy the first three equipment upgrades in Build.','can',100],
 ['pumpkin',8,'Pick 8 pumpkins','Grow pumpkins from level 5. Select them under Seeds.','pumpkin',120],
 ['house',3,'Finish your house','Build all three home upgrades.','house',200],
 ['built',13,'Master farmer','Buy every upgrade in Build.','star',400]
];
// One day has a calendar date even when the player changes the clock speed.
const seasons=[
 {name:'Spring',rise:360,set:1140,fast:['carrot'],special:'Carrots grow faster. Cherry trees give extra fruit.'},
 {name:'Summer',rise:295,set:1260,fast:['tomato','berry'],special:'Tomatoes and blueberries grow faster. Pick extra peaches and plums.'},
 {name:'Autumn',rise:395,set:1080,fast:['corn','pumpkin'],special:'Corn and pumpkins grow faster. Pick extra apples and pears.'},
 {name:'Winter',rise:470,set:1000,fast:[],special:'Eggs, milk and wool sell for 25% more. Pick extra oranges.'}
];
const orchardCost=150,orchardLevel=3;
const fruits={
 apple: {name:'Apple',cost:28,value:9,peak:2},
 pear: {name:'Pear',cost:36,value:13,peak:2},
 cherry: {name:'Cherry',cost:42,value:15,peak:0},
 peach: {name:'Peach',cost:48,value:17,peak:1},
 plum: {name:'Plum',cost:52,value:19,peak:1},
 orange: {name:'Orange',cost:60,value:22,peak:3}
};
Object.assign(goods,fruits);
const growth={
 carrot:['Seed','Narrow shoots','Feathery leaves','Root swelling','Ready to pull'],
 tomato:['Seed','Seedling','Yellow flowers','Green tomatoes','Red tomatoes'],
 corn:['Kernel','Corn shoot','Leafy stalk','Tassels & silk','Golden ears'],
 berry:['Cutting','Young bush','Bell flowers','Green berries','Blueberries'],
 pumpkin:['Seed','Seed leaves','Vine & flower','Green pumpkin','Orange pumpkin']
};
function dateInfo(day=S.day){
 const index=F((day-1)/7)%4;
 return {...seasons[index],index,year:F((day-1)/28)+1,date:(day-1)%7+1}
}
function salePrice(id){
 return dateInfo().index===3&&['wool','milk','egg'].includes(id)?Math.ceil(goods[id].value*1.25):goods[id].value
}
// Growth is measured in watered nights. Watering and sleeping are separate steps.
const wakeMinute=7*60,bedMinute=22*60;
function growTime(id,day=S.day){return crops[id].days-(dateInfo(day).fast.includes(id)?1:0)}
function cropStart(id,established=false){
 return {id,established,need:established?3:growTime(id),nights:0,waterDay:0}
}
function ripe(p){return !!p&&p.nights>=p.need}
function thirsty(p){return !!p&&!ripe(p)&&p.waterDay!==S.day}
function progressOf(p){return p?clamp(p.nights/p.need,0,1):0}
function stageOf(p){
 if(!p)return 0;
 if(ripe(p))return 4;
 if(p.established)return p.nights>=2?3:p.nights?2:1;
 if(!p.nights)return 0;
 if(p.nights===1)return 1;
 if(p.nights===p.need-1&&!thirsty(p))return 3;
 return progressOf(p)<.68?2:3
}
function fieldReport(){
 const rows=S.field.filter(Boolean),dry=rows.filter(thirsty).length,ready=rows.filter(ripe).length;
 const wet=rows.filter(p=>!ripe(p)&&!thirsty(p));
 return {dry,ready,wet:wet.length,due:wet.filter(p=>p.nights+1>=p.need).length,empty:capacity()-rows.length}
}
function pace(){return S.slow?1.5:3}
function advance(dt,playing=false){
 // Let a hooked fish or a barn round finish without a bedtime interruption.
 if(!playing&&S.minute>=bedMinute)return;
 S.elapsed+=dt;
 if(!playing){
  let was=S.minute;
  S.minute=M(bedMinute,S.minute+dt*pace());
  const span=wetSpan(S.day);
  if(span&&was<span[1]&&S.minute>=span[0])waterField()
 }
 routine()
}
function sleepUntilDawn(){
 const report=fieldReport(),day=S.day;
 for(const p of S.field)if(p&&!ripe(p)&&p.waterDay===day)p.nights++;
 S.elapsed+=(1440-S.minute+wakeMinute)/pace();
 S.day++;S.minute=wakeMinute;
 if(S.place!==1)S.lastPlace=S.place;
 S.place=1;
 if(S.tool>=2)waterField();
 const prior=S.autoCount;routine(true);
 const harvested=S.autoCount-prior;
 return {...report,harvested}
}
// The amount in the can belongs to this farm. Only a pour by hand spends water.
const pipeMaterials={wood:4,rock:4};
function canCapacity(tool=S.tool){return tool===0?3:8}
function refillCan(){
 if(S.place!==1||S.tool>=2||S.canWater>=canCapacity())return false;
 S.canWater=canCapacity();inc('refills');return true
}
function water(i){
 if(!Number.isInteger(i)||i<0||i>=capacity()||!thirsty(S.field[i]))return false;
 if(S.tool>=2||raining())return wetPlot(i);
 if(!S.canWater)return false;
 if(!wetPlot(i))return false;
 S.canWater--;return true
}
function pourRow(i){
 const hits=[];
 // Always serve the square the player tapped first, even with the last drop.
 if(!water(i))return hits;
 hits.push(i);
 if(S.tool>0)for(let j=0;j<capacity();j++)if(j!==i&&rowOf(j)===rowOf(i)&&water(j))hits.push(j);
 return hits
}
function plantingOrder(i,id,row=false){
 if(S.place!==1||!Number.isInteger(i)||i<0||i>=capacity()||S.field[i]||
    !Object.hasOwn(crops,id)||S.level<crops[id].level||(row&&S.tool<4))return null;
 const indices=[i];
 if(row)for(let j=0;j<capacity();j++)if(i!==j&&rowOf(i)===rowOf(j)&&!S.field[j])indices.push(j);
 const stock=S.bulbs[id]||0,paid=X(0,indices.length-stock),cost=paid*crops[id].cost;
 return {indices,stock,cost,paid,ok:cost<=S.coins}
}
function sowOrder(i,id,row=false){
 const order=plantingOrder(i,id,row);
 if(!order?.ok)return 0;
 S.seed=id;
 for(const j of order.indices)plant(j);
 return order.indices.length
}

function plant(i){
 if(!Number.isInteger(i)||i<0||i>=capacity()||S.field[i])return false;
 const id=S.seed,g=crops[id];if(!g||(!(S.bulbs[id]>0)&&S.coins<g.cost)||g.level>S.level)return false;
 if(S.bulbs[id]>0)S.bulbs[id]--;else S.coins-=g.cost;
 S.field[i]=cropStart(id);inc('plant');
 if(S.tool>=2||raining())wetPlot(i);
 return true
}
function wetPlot(i){
 const p=S.field[i];if(!thirsty(p))return false;
 p.waterDay=S.day;inc('water');return true
}
function rowOf(i){return S.restore===0?F(i/2):i<12?F(i/4):i<18?(i-12)%3:3}
function waitFor(at){return X(0,Math.ceil(at-S.elapsed))}

// Carry the existing harvest, barn work, friendships and all upgrades forward.
function dayDefaults(s){
 if(!s.daily){
  if(s.machines.glass&&!s.glassReady)s.glassSeed=s.underGlass;
  s.restore=3;s.intro='returning';s.oldGoals=true;
  s.known=s.friends.map((v,i)=>!!(v||s.stories[i]||s.helpers[i]));
  for(const p of s.field){
   if(!p)continue;
   const need=p.established?3:growTime(p.id,s.day);
   const fraction=p.at==null?0:1-(p.at-s.elapsed)/(p.duration||crops[p.id].legacySeconds);
   p.need=need;p.nights=clamp(F(need*fraction),0,need);p.waterDay=p.at==null?0:s.day;
   delete p.at;delete p.duration
  }
  for(const id of Object.keys(animals)){
   const at=s.feed[id];s.feed[id]=at==null?null:at<=s.elapsed||s.chores[id]?s.day:s.day+1
  }
  s.minute=clamp(s.minute,wakeMinute,bedMinute);
  s.daily=1
 }
 s.canWater=Number.isInteger(s.canWater)?clamp(s.canWater,0,canCapacity(s.tool)):canCapacity(s.tool);
 s.known??=[false,false,false];s.metCount=s.known.filter(Boolean).length;
 s.visitingJobs??={};return s
}
function hasAnimal(k){
 return k==='hen'?S.restore>=2:k==='cow'?S.restore>=3:k==='sheep'&&S.barn>0&&S.restore>=3
}
function knows(i){return !!S.known[i]}
function stranger(place){return place>=3&&place<=5&&!knows(place-3)}
function landmark(i){return ['Bakery','Lodge','Studio'][i]}
function placeName(i){return stranger(i)?landmark(i-3):places[i].name}
function introduce(i){
 if(!neighbours[i]||S.place!==3+i||knows(i))return false;
 S.known[i]=true;S.metCount++;gain(4);return true
}
const restoration=[
 {name:'Reopen the farm stand',short:'Farm stand',pic:'shop',cost:15,desc:'Expand to eight plots and sell from your own stand.',needs:[['picked',3,'Pick 3 crops','go:1']]},
 {name:'Repair the barn',short:'Old barn',pic:'barn',cost:30,desc:'Mend the roof and bring Pip the hen home. Feed her today to hunt for eggs tomorrow.',needs:[['sold',1,'Sell something','townMarket'],['metCount',1,'Meet a neighbour','friends']]},
 {name:'Open the pasture',short:'Pasture',pic:'cow',cost:40,desc:'Welcome Clover the cow, open all 12 plots and unlock farm design and upgrades.',needs:[['jobhen',1,'Finish an egg hunt','barn'],['metCount',2,'Meet 2 neighbours','friends'],['tomato',3,'Pick 3 tomatoes','seed']]}
];
function restoreCount(k){return S[k]??value(k)}
function restoreReady(i){
 const plan=restoration[i];
 return !!plan&&i===S.restore&&S.coins>=plan.cost&&plan.needs.every(([k,n])=>restoreCount(k)>=n)
}
function restoreFarm(i){
 if(!restoreReady(i))return false;
 S.coins-=restoration[i].cost;S.restore++;gain(6);return true
}
function canUpgrade(k){return S.restore>=3||k==='house'||(k==='tool'&&S.restore>=1&&S.tool===0)}
function farmGoals(){return S.oldGoals?tasks:firstGoals}
const firstGoals=[
 ['plant',3,'Plant 3 seeds','Tap a plus sign, then choose Carrot. Plant three plots. Your carrot seeds are free.','seed',5],
 ['water',3,'Water 3 crops','Tap a blue drop to pour. Your little can holds enough for three plots. Tap the river to refill it.','can',5],
 ['picked',3,'Pick 3 crops','Water on three different days for spring carrots. Sleep after each watering. Tap the sparkling roots when you wake up.','carrot',15],
 ['restore',1,'Open the stand','Tap Build to clear more soil and reopen the little farm stand.','shop',10],
 tasks[1],
 ['metCount',1,'Say hello','Visit the bakery, lodge or studio. Tap the person to introduce yourself.','friends',5],
 ['restore',2,'Fix the barn','Open Build to repair the barn. Pip is waiting to come home.','barn',10],
 ['care',1,'Feed Pip','Tap your barn to feed Pip. She will lay eggs overnight.','hen',5],
 ['jobhen',1,'Find the eggs','After feeding Pip, sleep and play Find eggs in the barn.','egg',10],
 ['metCount',2,'Meet someone','Find a second neighbour on the map and say hello.','friends',5],
 ['tomato',3,'Pick 3 tomatoes','Tap three empty plots and choose tomato each time. Water on five days, or four if planted in summer. Rain counts, too!','tomato',15],
 ['restore',3,'Open pasture','Tap Build to make room for Clover and the third row of crops.','cow',15],
 ['metCount',3,'Meet all 3','Visit the last studio, bakery or lodge on the Friends list.','heart',10],
 ...tasks.slice(5)
];


function initChanges(s){
 s.place=Number.isInteger(s.place)&&s.place>=0&&s.place<12?s.place:1;
 if(!Number.isInteger(s.lastPlace)||s.lastPlace<0||s.lastPlace>=12||s.lastPlace===s.place)s.lastPlace=null;
 s.bulbs??={};s.nursery??={};s.orchard??=false;s.trees??=Array(6).fill(null);s.helpers??=[0,0,0];
 const levels={music:47,birds:63,animals:62,weather:65};
 const mix=s.audio&&typeof s.audio==='object'?s.audio:{};
 for(let k in levels)if(Number.isFinite(mix[k]))levels[k]=Math.max(0,Math.min(100,Math.round(mix[k])));
 s.audio={enabled:mix.enabled!==false,thunder:mix.thunder!==false,...levels};
 s.yard=readYard(s.yard);s.yardBook=savedPlans(s.yardBook);
 return dayDefaults(petDefaults(addChapter(s)))
}
function packPrice(id){return Math.max(0,crops[id].cost*4)}
function buyPack(id){
 if(!crops[id]||!crops[id].cost||crops[id].level>S.level||S.coins<packPrice(id))return false;
 S.coins-=packPrice(id);S.bulbs[id]=(S.bulbs[id]||0)+5;return true
}
function buyOrchard(){
 if(S.orchard||S.level<orchardLevel||S.coins<orchardCost)return false;
 S.coins-=orchardCost;S.orchard=true;S.nursery.apple=(S.nursery.apple||0)+1;gain(15);return true
}
function buySapling(id){
 if(!S.orchard||!fruits[id]||S.coins<fruits[id].cost)return false;
 S.coins-=fruits[id].cost;S.nursery[id]=(S.nursery[id]||0)+1;return true
}
function plantTree(i,id){
 if(!S.orchard||!fruits[id]||!Number.isInteger(i)||i<0||i>=6||S.trees[i])return false;
 if(!(S.nursery[id]>0)&&!buySapling(id))return false;
 S.nursery[id]--;S.trees[i]={id,planted:S.day,ready:S.day+3};inc('tree');return true
}
function treeStage(tr){
 if(tr.ready<=S.day)return 3;
 if(tr.ready-S.day===1)return 2;
 return tr.planted===S.day?0:1
}
function fruitYield(id){return fruits[id].peak===dateInfo().index?3:2}
function pickTree(i){
 let tree=S.trees[i];if(!tree||!S.orchard||treeStage(tree)!==3)return 0;
 let qty=fruitYield(tree.id);add(tree.id,qty);inc('fruit',qty);gain(qty*4);tree.ready=S.day+2;return qty
}
function liftTree(i){
 const tr=S.trees[i];if(!S.orchard||!tr||treeStage(tr)===3)return false;
 S.nursery[tr.id]=(S.nursery[tr.id]||0)+1;S.trees[i]=null;return true
}

// Weather windows use local game minutes. Day 1 starts with morning mist.
const patterns=[
 ['mist','showers','breeze','rain','sun','storm','sun'],
 ['sun','breeze','storm','sun','showers','mist','sun'],
 ['breeze','rain','mist','storm','sun','showers','breeze'],
 ['snow','mist','snow','sun','flurry','breeze','snow']
];
const weatherNames={mist:'Morning mist',showers:'Showers',breeze:'Breezy',rain:'Rain',sun:'Clear',storm:'Thunderstorm',snow:'Snow',flurry:'Snow flurries',bow:'Rainbow'};
function forecast(day=S.day){
 const d=dateInfo(day),j=d.date===7?6:(d.date-1+(d.year-1)*2)%6;
 return day===2?'breeze':day===3?'sun':patterns[d.index][j]
}
function wetSpan(day){
 let k=forecast(day);
 return k==='storm'?[720,1020]:k==='showers'?[360,690]:k==='rain'?[0,1110]:null
}
function sky(day=S.day,time=S.minute){
 let w=forecast(day),span=wetSpan(day);
 if(span){
  if(time>=span[0]&&time<span[1])return w==='mist'?'showers':w;
  if(time>=span[1]&&time<span[1]+75&&time<dateInfo(day).set+10)return 'bow';
  if(w!=='mist')return 'breeze'
 }
 if(w==='mist'&&(time<260||time>=585))return 'sun';
 if(w==='flurry'&&(time<480||time>=960))return 'breeze';
 return w
}
function raining(w=sky()){return ['showers','storm','rain'].includes(w)}
function waterField(){for(let i=0;i<capacity();i++)wetPlot(i)}
const goodsPlus={
 trout:['Rainbow trout',22],goldfish:['Sunfish',30],starfish:['Starfin',88],shell:['Shell',9],wood:['Timber',6],mushroom:['Forest mushroom',12],rock:['Stone',6],crystal:['Crystal',36],treasure:['Treasure',55],jam:['Blueberry jam',105],cheese:['Farm cheese',68],juice:['Apple juice',39],pie:['Pumpkin pie',119]
};
for(const [id,[name,value]] of Object.entries(goodsPlus))goods[id]={name,value};
// Habitat rules use the farm calendar, including short showers and changing daylight.
const lakeSpots=['Lily Cove','Deep Water','The Reeds'];
const lakeFish={
 trout:{min:22,range:40,pace:20,cycle:2.95,where:'All spots · Any time'},
 goldfish:{min:12,range:19,pace:23,cycle:3.7,where:'Lilies or reeds · Daylight'},
 starfish:{min:44,range:49,pace:17,cycle:2.2,where:'All spots · Every few catches'},
 koi:{name:'Petal koi',value:44,min:23,range:34,pace:21,cycle:3.4,spot:0,seasons:[0,1],hours:[7,14],where:'Spring or summer · 7 AM to 2 PM'},
 bass:{name:'Largemouth bass',value:42,min:26,range:36,pace:19,cycle:2.4,spot:2,seasons:[1],hours:[7,20],skies:['sun','breeze','bow'],where:'Summer · 7 AM to 8 PM · Clear, breezy or rainbow'},
 catfish:{name:'Blue catfish',value:55,min:34,range:51,pace:17,cycle:3.6,spot:1,night:true,where:'All seasons · Sunset to sunrise'},
 perch:{name:'Yellow perch',value:40,min:14,range:24,pace:23,cycle:2.8,spot:2,skies:['mist','rain','showers','storm','snow','flurry'],where:'Mist, rain, storms or snow · Any time'},
 sockeye:{name:'Sockeye salmon',value:65,min:36,range:43,pace:16,cycle:2.4,spot:1,seasons:[2],skies:['rain','storm','showers','breeze','bow'],where:'Autumn · Wet, breezy or rainbow'},
 carp:{name:'Mirror carp',value:48,min:28,range:50,pace:19,cycle:3.3,spot:0,seasons:[0,2],hours:[14,22],where:'Spring or autumn · 2 PM to 10 PM'},
 whitefish:{name:'Lake whitefish',value:46,min:18,range:33,pace:21,cycle:3,spot:0,seasons:[3],hours:[7,17],where:'Winter · 7 AM to 5 PM'},
 pike:{name:'Northern pike',value:68,min:43,range:55,pace:16,cycle:2.15,spot:2,seasons:[3],skies:['snow','flurry','mist'],where:'Winter · Snow or mist'},
 bloom:{name:'Bloom Queen',value:180,min:68,range:41,pace:15,cycle:2.65,spot:0,legend:true,seasons:[0],hours:[7,12],skies:['mist','showers','rain'],where:'Spring · Mist or rain · 7 AM to noon'},
 thunderfin:{name:'Thunderfin',value:220,min:82,range:44,pace:15,cycle:1.85,spot:1,legend:true,seasons:[1],hours:[12,17],skies:['storm'],where:'Summer · Thunderstorm · Noon to 5 PM'},
 emberhart:{name:'Emberhart',value:195,min:73,range:46,pace:14,cycle:2.9,spot:2,legend:true,seasons:[2],hours:[16,22],skies:['breeze'],where:'Autumn · Breezy · 4 PM to 10 PM'},
 aurora:{name:'Aurora Crown',value:240,min:90,range:40,pace:15,cycle:2.1,spot:1,legend:true,seasons:[3],hours:[17,22],skies:['snow','flurry'],where:'Winter · Snow · 5 PM to 10 PM'}
};
const speciesIds=Object.keys(lakeFish),legends=speciesIds.filter(k=>lakeFish[k].legend);
for(const [id,f] of Object.entries(lakeFish))if(f.name)goods[id]={name:f.name,value:f.value};
function fishActive(id,spot,day=S.day,minute=S.minute){
 const f=lakeFish[id],d=dateInfo(day),light=minute>=d.rise&&minute<d.set;
 if(f.spot!=null&&f.spot!==spot)return false;
 if(id==='goldfish')return spot!==1&&light;
 if(id==='starfish')return (value('catch')+1)%(5-S.rod)===0||!!S.starDue;
 if(f.legend&&S.legendYears[id]===d.year)return false;
 if(f.seasons&&!f.seasons.includes(d.index))return false;
 if(f.night&&light)return false;
 if(f.hours&&(minute<f.hours[0]*60||minute>=f.hours[1]*60))return false;
 return !f.skies||f.skies.includes(sky(day,minute))
}
function lakeLegend(spot){
 const id=legends[dateInfo().index];
 return fishActive(id,spot)?id:null
}
function nextLegend(id){
 const f=lakeFish[id];
 for(let day=S.day;day<=S.day+56;day++){
  const d=dateInfo(day);if(d.index!==f.seasons[0]||S.legendYears[id]===d.year)continue;
  const start=X(wakeMinute,f.hours[0]*60,day===S.day?S.minute:0);
  for(let m=start;m<M(bedMinute,f.hours[1]*60);m=F(m/15)*15+15){
   if(fishActive(id,f.spot,day,m))return {day,minute:m}
  }
 }
 return null
}
function pickFish(spot,good){
 const legend=lakeLegend(spot);
 if(good&&legend)return legend;
 if(fishActive('starfish',spot))return 'starfish';
 // Give an undiscovered seasonal fish priority when the player finds its habitat.
 const pool=speciesIds.filter(k=>!lakeFish[k].legend&&k!=='starfish'&&fishActive(k,spot));
 const fresh=pool.filter(k=>lakeFish[k].spot!=null&&!S.found[k]);
 if(fresh.length)return fresh[F(Math.random()*fresh.length)];
 const choices=[];
 for(const k of pool){
  let weight=lakeFish[k].spot!=null?5:k==='goldfish'?3:2;
  if(!S.found[k])weight+=4;
  for(let i=0;i<weight;i++)choices.push(k)
 }
 return choices[F(Math.random()*choices.length)]
}


const wildLoot={7:['wood','mushroom','wood','wood','mushroom'],8:['rock','rock','crystal','rock','rock'],9:['shell','shell','treasure','shell','shell']};
const recipeBook={
 juice:[{apple:2},12],pie:[{pumpkin:1,egg:1,milk:1},22],cheese:[{milk:2},25],jam:[{berry:2},30]
};
const projects={
 mill:['Restore the mill',2,70,{wood:4,rock:4},'Make cheese and jam. Your kitchen can make pie and juice.'],
 glass:['Build a greenhouse',4,165,{wood:6,crystal:1},'Grow a basket of three crops with automatic watering, even in winter.'],
 combine:['Buy a combine',7,525,{rock:6,crystal:2},'Collect ripe field crops automatically. Switch it off any time.'],
 belt:['Packing line',5,190,{wood:4,rock:4},'Pack finished recipes straight into your bag.']
};
const decor={
 rug:['Braided rug',24],chair:['Reading chair',42],table:['Flower table',35],pot:['Fern',18],
 sofa:['Seaside sofa',54],books:['Bookcase',46],quilt:['Patchwork bed',70],hearth:['Cosy fireplace',65]
};
const fairNames=['Blossom hunt','Summer derby','Harvest fair','Winter lights'];
const fairThings=['blossom','goldfish','pumpkin','crystal'];
const favs=['Pip loves a scratch behind her comb.','Clover loves a gentle pat on the nose.','Cloud likes a fluffy cuddle.'];
const story=[
 ['A picnic for Pennybrook','Mia wants to bake a welcome feast. Bring carrots and eggs to the bakery. You will get her family picnic basket.',{carrot:3,egg:1},'basket'],
 ['A bridge for the trail','Finn needs a little help rebuilding the creek crossing. Bring timber and stone to his lodge. He will give you a miniature well.',{wood:4,rock:3},'well'],
 ['A splash of colour','Bea is making a mosaic of the village. Bring beach shells and a crystal. She will make a stained glass star for your home.',{shell:3,crystal:1},'crystal']
];
function addChapter(s){
 const defaults={found:{},fish:null,fishBest:{},legendYears:{},starDue:false,chores:{},barnBest:{},rod:0,foraged:{},furn:{},datePet:{},bond:{},festival:{},stories:[0,0,0],badges:{},machines:{},batch:null,auto:true,packing:true,underGlass:'carrot',nextGlass:0,glassReady:false,glassSeed:'carrot',shelf:{},rainCount:0,autoCount:0,moveRoom:false};
 for(let k in defaults)s[k]??=defaults[k];
 for(let [k,n] of Object.entries(s.pack))if(n>0)s.found[k]=true;
 return s
}
// Mirror Lake stores the hooked fish with the farm. Only the input is transient.
function castZone(spot){
 return {centre:[.36,.62,.48][spot],half:.124+.027*S.rod+(S.slow?.032:0)}
}
function cast(i,aim=0){
 if(S.place!==6||S.fish||!Number.isInteger(i)||i<0||i>2||!Number.isFinite(aim))return false;
 const z=castZone(i);
 const good=Math.abs(aim-z.centre)<=z.half;
 const id=pickFish(i,good);
 if(lakeFish[id].legend&&fishActive('starfish',i))S.starDue=true;
 S.fish={spot:i,id,good,year:dateInfo().year,stage:'wait',castTime:S.elapsed,at:S.elapsed+3.45-S.rod*.58-(good?.88:0)};
 return true
}
function hookFish(){
 const f=S.fish;
 if(S.place!==6||!f||f.stage==='fight'||S.elapsed<f.at)return false;
 Object.assign(f,{stage:'fight',quick:S.elapsed-f.at<=(S.slow?2.6:1.75),progress:f.good?14:0,
   tension:10,time:0,slips:0,rest:false});
 return true
}
function fishPull(f){
 const cycle=lakeFish[f.id].cycle;
 const phase=f.time%cycle;
 return phase>cycle*.48&&phase<cycle*.78
}
function stepFish(dt,held){
 const f=S.fish;
 if(S.place!==6||!f||f.stage!=='fight'||!(dt>0))return false;
 dt=M(dt,.1);
 f.time+=dt*(S.slow?.78:1);
 const pulling=fishPull(f),easy=S.slow?.8:1;
 if(!held){
  f.tension=X(0,f.tension-dt*(88+S.rod*8));
  if(f.tension<36)f.rest=false
 }else if(!f.rest){
  f.tension=M(100,f.tension+dt*(31-3*S.rod+(pulling?44:0))*easy);
  if(f.tension>=100){
   f.slips++;f.rest=true;f.progress=X(0,f.progress-8)
  }else{
   const speed=lakeFish[f.id].pace;
   f.progress=M(100,f.progress+dt*(speed+S.rod*1.6)*(pulling?.57:1));
   if(f.progress>=100)return reel()
  }
 }
 return false
}
function reel(){
 const f=S.fish;
 if(S.place!==6||!f||f.stage!=='fight'||!(f.progress>=100))return false;
 const id=f.id,stars=1+Number(!!f.good)+Number(f.quick);
 const xp=(lakeFish[id].legend?24:id==='starfish'?10:lakeFish[id].spot!=null?7:4)+(stars-1)*2+(f.slips===0?1:0);
 const {min:low,range}=lakeFish[id];
 const cm=low+F(Math.random()*range)+(stars-1)*2;
 const record=cm>(S.fishBest[id]||0);
 if(record)S.fishBest[id]=cm;
 add(id);inc('catch');if(id==='starfish'){inc('rareCatch');S.starDue=false}
 if(lakeFish[id].legend){S.legendYears[id]=f.year??dateInfo().year;inc('legends');S.stats.legendSet=legends.filter(k=>S.found[k]).length}
 gain(xp);S.fish=null;
 return {id,cm,stars,xp,record,good:!!f.good,quick:f.quick,clean:!f.slips}
}


function gather(i){
 let a=wildLoot[S.place],key=S.place+'-'+i;
 if(!a||!a[i]||S.foraged[key]===S.day)return false;
 let id=a[i],n=['rock','wood'].includes(id)?2:1;
 S.foraged[key]=S.day;add(id,n);gain(2);inc('gather');return {id,n}
}
function rodCost(){return [75,200][S.rod]}
function buyRod(){let c=rodCost();if(!c||S.coins<c)return false;S.rod++;S.coins-=c;return true}
function stocked(list){return Object.entries(list).every(([k,n])=>count(k)>=n)}
function spend(list){for(let [k,n] of Object.entries(list))add(k,-n)}
function canBuildProject(k){
 let p=projects[k];return S.restore>=3&&!!p&&!S.machines[k]&&S.level>=p[1]&&S.coins>=p[2]&&stocked(p[3])&&(k!=='belt'||S.machines.mill)&&(k!=='combine'||S.tool>=3)
}
function install(k){
 if(!canBuildProject(k))return false;
 let [,l,cost,m]=projects[k];S.coins-=cost;spend(m);S.machines[k]=true;
 if(k==='glass')sowBasket();gain(15);return true
}
function beginRecipe(id){
 if(!recipeBook[id]||S.batch||(!S.machines.mill&&['jam','cheese'].includes(id)))return false;
 let [m,seconds]=recipeBook[id];if(!stocked(m))return false;
 spend(m);S.batch={id,ready:S.elapsed+seconds};return true
}
function takeRecipe(){
 let b=S.batch;if(!b||S.elapsed<b.ready)return false;
 S.batch=null;add(b.id);inc('made');gain(8);return b.id
}
function sowBasket(){S.glassSeed=S.underGlass;S.nextGlass=S.day+growTime(S.glassSeed)}
function pickGlass(){
 if(!S.glassReady||!S.machines.glass)return false;
 let id=S.glassSeed;add(id,3);S.glassReady=false;sowBasket();gain(6);return id
}
function wear(k){
 if(k==='pup'){S.furn.pup=S.furn.pup===1?2:1;petDefaults(S);return true}
 if(!decor[k])return false;
 if(!S.furn[k]){let cost=decor[k][1];if(S.coins<cost)return false;S.coins-=cost;S.furn[k]=1;gain(3)}
 else S.furn[k]=S.furn[k]===1?2:1;
 if(S.furn[k]===1&&S.furn[roomPairs[k]]===1)S.furn[roomPairs[k]]=2;
 return true
}
function pet(k){
 if(k==='pup'&&S.companions.pup)return !!tendPet(k,'pet');
 if(!hasAnimal(k)||S.datePet[k]===S.day)return false;
 S.datePet[k]=S.day;S.bond[k]=(S.bond[k]||0)+1;gain(3);if(S.bond[k]%3===0)S.coins+=15;return true
}
function helpStory(i){
 if(!knows(i)||!story[i]||S.place!==3+i||S.stories[i]||S.friends[i]<1||!stocked(story[i][2]))return false;
 spend(story[i][2]);S.stories[i]=1;S.friends[i]++;S.coins+=55;gain(16);return true
}
function findFair(i){
 if(S.place!==0||dateInfo().date!==7||i<0||i>=3||!Number.isInteger(i))return false;
 const bits=S.festival[S.day]||0;if(bits&(1<<i))return false;
 S.festival[S.day]=bits|(1<<i);
 if(S.festival[S.day]===7){S.shelf[dateInfo().index]=true;inc('fairs');gain(12);S.coins+=65}
 return true
}
const ribbons=[
 ['First catch','catch',1,'trout'],['Trail scout','gather',10,'wood'],['Village cook','made',3,'pie'],['Orchard keeper','fruit',10,'treeapple'],['Starfin club','rareCatch',1,'starfish'],['Four seasons','fairs',4,'trophy'],
 ['Legend landed','legends',1,'bloom'],['Lake royalty','legendSet',4,'aurora'],['Barn buddy','chores',3,'cow'],['Kind heart','petHearts',12,'heart'],['Trail pals','petFinds',4,'treasure'],['Animal family','raised',3,'calf'],['Paw detective','pawTales',3,'pawPrize']
];
function claim(i){
 let goal=ribbons[i];if(!goal||value(goal[1])<goal[2]||S.badges[i])return false;
 S.badges[i]=true;S.coins+=35;gain(10);return true
}
let nextMachine=0;
function routine(force=false){
 if(force||S.elapsed>=nextMachine||S.elapsed+1<nextMachine){
  nextMachine=S.elapsed+.45;
  if(raining())waterField();
  if(S.machines.combine&&S.auto){
   let n=0;for(let i=0;i<capacity();i++)if(harvest(i))n++;
   if(n){S.autoCount+=n;S.lastRun=S.elapsed;inc('autoLoads');checkQuest()}
  }
  if(S.machines.belt&&S.packing&&takeRecipe())checkQuest();
  if(S.machines.glass&&!S.glassReady&&S.day>=S.nextGlass){S.glassReady=true}
 }
}


// Pet progress is earned in the game. Missing a day never takes anything away.
const species=[
 ['Puppy','Dog'],['Kitten','Cat'],['Bunny','Rabbit'],['Foal','Pony']
];
const petBook={
 pup:   {kind:0,art:0,breed:'Golden retriever',name:'Sunny',nature:'Playful',likes:'play',verb:'drops a ball at your feet',price:50},
 kit:   {kind:1,art:4,breed:'Ginger tabby',name:'Maple',nature:'Snuggly',likes:'pet',verb:'purrs and curls up beside you',price:50},
 bun:   {kind:2,art:8,breed:'Snowy lop',name:'Mochi',nature:'Gentle',likes:'brush',verb:'tucks in those floppy ears',price:45},
 pony:  {kind:3,art:12,breed:'Chestnut pony',name:'Toffee',nature:'Bold',likes:'feed',verb:'nudges the treat basket',price:125,level:4},
 collie:{kind:0,art:2,breed:'Border collie',name:'Dash',nature:'Clever',likes:'play',verb:'rounds up all the toys',price:75,hearts:6},
 calico:{kind:1,art:6,breed:'Calico',name:'Pebble',nature:'Curious',likes:'brush',verb:'pokes a nose into your bag',price:75,hearts:6},
 cocoa: {kind:2,art:10,breed:'Cinnamon dwarf',name:'Cocoa',nature:'Cheeky',likes:'feed',verb:'hops in circles around you',price:65,hearts:6},
 mist:  {kind:3,art:14,breed:'Silver dapple',name:'Misty',nature:'Dreamy',likes:'pet',verb:'watches the clouds drift by',price:160,level:4,hearts:12}
};
const barnBabies={
 hen:{pic:'chick',title:'Chick',name:'Peep',action:'Scatter grain',habit:'darts between the daisies'},
 cow:{pic:'calf',title:'Calf',name:'Poppy',action:'Give a bottle',habit:'licks your hand'},
 sheep:{pic:'lamb',title:'Lamb',name:'Puff',action:'Give a bottle',habit:'bounces over the hay'}
};
const petActions={pet:'Cuddle',feed:'Feed',brush:'Brush',play:'Play'};
const petKeys=Object.keys(petBook);
function petName(raw,backup){
 // Keep user-entered names as plain words, also safe for the SVG and HTML labels.
 let name=String(raw??'').normalize('NFC').replace(/[^\p{L}\p{M} '-]/gu,'').replace(/\s+/g,' ').trim();
 return /\p{L}/u.test(name)?Array.from(name).slice(0,14).join('').trim():backup
}
function petDefaults(s){
 const saved=s.companions||{};
 s.companions={};
 if(s.furn.pup&&!saved.pup){
  saved.pup={name:'Sunny',born:s.day,adult:true};
  if(!s.lead)s.resting=s.furn.pup===2
 }
 for(const k of petKeys){
  const p=saved[k];if(!p)continue;
  s.companions[k]={name:petName(p.name,petBook[k].name),born:Number.isInteger(p.born)?p.born:s.day,adult:!!p.adult,
   care:p.care||{},wear:p.wear||'plain',best:Number.isInteger(p.best)?p.best:0};
  s.bond[k]=Number.isInteger(s.bond[k])?X(0,s.bond[k]):0
 }
 if(!Object.hasOwn(s.companions,s.lead))s.lead=Object.keys(s.companions)[0]||'';
 s.resting=!!s.resting;
 s.little??={};
 for(let k of Object.keys(barnBabies))if(s.little[k])s.little[k].name=petName(s.little[k].name,barnBabies[k].name);
 if(!Number.isInteger(s.petStory)||s.petStory<0||s.petStory>9)s.petStory=0;
 s.digDay??=0;
 return s
}
function buddy(){return S.companions[S.lead]}
function petIsHere(){return !!buddy()&&(!S.resting||S.place===11)}
function petAge(k=S.lead){return X(0,S.day-S.companions[k].born)}
function grown(k=S.lead){return S.companions[k].adult||petAge(k)>=3&&S.bond[k]>=6}
function petPic(k=S.lead){return 'buddy'+(petBook[k].art+(S.companions[k]&&grown(k)?1:0))}
function petPrice(k){return buddy()?petBook[k].price:0}
function bestBond(){return X(0,...Object.keys(S.companions).map(k=>S.bond[k]||0))}
function petGate(k){
 const p=petBook[k];if(!p)return 'Unavailable';
 if(p.level>S.level)return 'Level '+p.level;
 if(p.hearts>bestBond())return p.hearts+' hearts';
 return ''
}
function adoptBuddy(k,name){
 if(S.place!==0||!petKeys.includes(k)||S.companions[k]||petGate(k)||S.coins<petPrice(k))return false;
 S.coins-=petPrice(k);
 S.companions[k]={name:petName(name,petBook[k].name),born:S.day,adult:false,care:{},wear:'plain'};
 S.bond[k]=0;S.lead=k;S.resting=false;
 if(k==='pup')S.furn.pup=1;
 inc('adoptions');return true
}
function careDay(k,a){return a==='pet'?S.datePet[k]:S.companions[k].care[a]}
function tendPet(k,a){
 if(!S.companions[k]||!Object.hasOwn(petActions,a)||careDay(k,a)===S.day)return 0;
 if(a==='pet'){S.datePet[k]=S.day;inc('cuddles');if(value('cuddles')%3===0)S.coins+=15}
 else S.companions[k].care[a]=S.day;
 let n=petBook[k].likes===a?2:1;S.bond[k]+=n;inc('petHearts',n);gain(3);
 return n
}
function unlockWear(id,k=S.lead){
 return id==='plain'||id==='flower'&&S.bond[k]>=4||id==='star'&&S.bond[k]>=8||id==='ribbon'&&S.petStory>=3
}
function welcomeLittle(k,name){
 if(!Object.hasOwn(barnBabies,k)||S.little[k]||!S.bond[k]||!hasAnimal(k))return false;
 S.little[k]={name:petName(name,barnBabies[k].name),born:S.day,count:0,last:0};return true
}
function littleGrown(k){return S.little[k]?.count>=3}
function raiseLittle(k){
 let b=S.little[k];if(!b||b.last===S.day||!Object.hasOwn(barnBabies,k)||!hasAnimal(k)||littleGrown(k))return '';
 b.last=S.day;

 b.count++;gain(4);
 if(littleGrown(k)){inc('raised');return b.name+' grew up! Play its barn game for an extra item.'}
 return b.name+' '+barnBabies[k].habit+'!'
}
// Each chapter has a start, a playable scene and a return visit. No clock deadline.
const pawQuests=[
 ['Mia’s missing glove','mitten',1,'A blue glove is missing from Mia’s garden. Who left muddy paw prints by the gate?','Follow the prints'],
 ['Mia’s missing glove','mitten',7,'The trail ends in Maple Woods. Look for a patch of flowers with something blue peeking out.','Search the woods'],
 ['Mia’s missing glove','mitten',3,'There it is! Mia can get back to planting daisies. Bring her glove to the bakery.','Give Mia the glove'],
 ['The runaway chicks','chick',1,'Pip can hear three little peeps beyond the fence. Can you help her bring the chicks home?','Listen for peeps'],
 ['The runaway chicks','chick',6,'There are tiny footprints beside Mirror Lake. Help three chicks back along the bank.','Round them up'],
 ['The runaway chicks','chick',1,'Three little chicks are ready to see Pip. Bring them back to the farm.','Reunite the family'],
 ['The secret of the cove','treasure',9,'A message in a bottle! Finn drew three symbols on a scrap of paper. Is this a treasure map?','Read the map'],
 ['The secret of the cove','crystal',8,'Find the pattern from the message to open the old stone door in Crystal Mine.','Solve the puzzle'],
 ['The secret of the cove','treasure',4,'A ranger badge was hidden inside. Take it to Finn to hear the story.','Show Finn the badge']
];
function pawNext(){return pawQuests[S.petStory]}
function pawReady(){return S.petStory<3?knows(0):S.petStory<6?hasAnimal('hen'):knows(1)}
function pawDestination(){return buddy()&&!S.resting&&pawReady()?pawNext()?.[2]:undefined}
function finishPawStep(expected,solved=false){
 if(!pawReady()||expected!==S.petStory||!pawNext()||pawDestination()!==S.place||expected%3===1&&!solved)return false;
 S.petStory++;
 if(S.petStory%3===0){
  inc('pawTales');S.coins+=30;S.bond[S.lead]+=2;gain(10);
  if(S.petStory===3){buddy().wear='ribbon';S.friends[0]++}
  if(S.petStory===6){S.coins+=36;S.bond.hen=(S.bond.hen||0)+1}
  if(S.petStory===9){S.friends[1]++;add('treasure')}
 }
 return true
}
function digPlace(){return [6,7,9,8,5,4,3,10][(S.day-1)%8]}
function digReady(){return buddy()&&!S.resting&&S.digDay!==S.day}
function digForGift(){
 if(!digReady()||S.place!==digPlace())return '';
 S.digDay=S.day;inc('petFinds');gain(4);
 const item=['apple','shell','wood','crystal','berry','rock','mushroom','treasure'][(S.day*3+petBook[S.lead].kind)%8];
 add(item);return item
}

// Each saved position is a tile address. Play scales the same yard above or beside the fields.
const yardKinds={
 cottage:['Cottage',3,2,'house'],stable:['Barn',3,2,'barn'],market:['Stall',2,2,'shop'],
 pasture:['Pasture',3,2,'cow'],pal:['Pet spot',2,2,'pethouse'],
 dirt:['Sand'],stone:['Stones'],brick:['Brick'],picket:['Picket'],rail:['Wood'],hedge:['Hedge'],
 sunflowers:['Sunflowers'],tulips:['Tulips'],blossom:['Cherry',2,2],bush:['Wildflowers'],lamp:['Lantern'],mailbox:['Mailbox'],
 pond:['Pond',2,2],bridge:['Bridge',2,2],swings:['Swings',2,2],slide:['Slide',2,2],picnic:['Picnic',2,2],windmill:['Windmill',2,2]
};
const yardCore=['cottage','stable','market','pasture','pal'],yardPaths=['dirt','stone','brick'];
function yardSize(k){let [,w=1,h=1]=yardKinds[k];return [w,h]}
function yardPiece(k,x,y){let [w,h]=yardSize(k);return {k,x,y,w,h}}
function yardHits(items,p){
 return items.filter(q=>q.x<p.x+p.w&&q.y<p.y+p.h&&p.x<q.x+q.w&&p.y<q.y+q.h)
}
function yardAt(items,x,y){return items.find(p=>p.x<=x&&x<p.x+p.w&&p.y<=y&&y<p.y+p.h)}
function yardFits(p){return p.x>=0&&p.y>=0&&p.x+p.w<=8&&p.y+p.h<=7}
function readYard(v){
 if(!v||!Array.isArray(v.items)||v.items.length>56)return null;
 const items=[];
 for(const a of v.items){
  if(!a||typeof a.k!=='string'||!Object.prototype.hasOwnProperty.call(yardKinds,a.k)||!Number.isInteger(a.x)||!Number.isInteger(a.y))return null;
  const p=yardPiece(a.k,a.x,a.y);
  if(!yardFits(p)||yardHits(items,p).length)return null;
  items.push(p)
 }
 if(yardCore.some(k=>items.filter(p=>p.k===k).length!==1))return null;
 const paint=i=>[0,1,2,3].includes(i)?i:0;
 return {items,barn:paint(v.barn),machine:paint(v.machine),flip:v.flip===true}
}
function yardPreset(id){
 // Layouts are assembled from the same pieces a player can place.
 const sets={
  lane:{cottage:0,stable:5,market:24,pasture:29,pal:26,pond:40,windmill:46,dirt:[17,18,19,20,21,22,28,36,44,52],lamp:[16,23],sunflowers:[11,12,50,51],picket:[42,43],tulips:53},
  park:{cottage:5,stable:0,pal:28,pasture:24,market:30,slide:40,swings:44,picnic:46,brick:[3,11,17,18,19,20,21,22,27,35,43,51],lamp:[16,23],tulips:[4,12,42,50]},
  creek:{cottage:0,stable:45,market:34,pasture:21,pal:6,bridge:4,blossom:24,stone:[3,11,17,18,19,20,27,28,36,37,38,44,52],lamp:[16,39],hedge:[26,51],sunflowers:[40,41,48,49],picket:50},
  bare:{cottage:0,stable:5,market:24,pasture:29,pal:26}
 };
 const items=[];
 for(let [k,list] of Object.entries(sets[id]))for(let i of [].concat(list))items.push(yardPiece(k,i%8,F(i/8)));
 return readYard({items})
}
// Moving may trade places with a single same-sized piece. Decorations can be
// replaced with a brush. A brush can never displace a working building.
function yardPlacement(items,p,from){
 if(!yardFits(p))return null;
 const keep=items.filter(q=>q!==from),hits=yardHits(keep,p);
 if(from&&hits.length===1&&hits[0].w===p.w&&hits[0].h===p.h){
  const q=hits[0],swap=yardPiece(q.k,from.x,from.y);
  return keep.filter(a=>a!==q).concat(swap,yardPiece(p.k,q.x,q.y))
 }
 if(hits.some(q=>yardCore.includes(q.k)||(from||p.w===1)&&q.w>1))return null;
 return keep.filter(q=>!hits.includes(q)).concat(p)
}
const roomPairs={chair:'sofa',pot:'books',table:'hearth',sofa:'chair',books:'pot',hearth:'table'};


function savedPlans(v){
 if(!Array.isArray(v))return [];
 return v.slice(0,3).map(plan=>{
  const safe=readYard(plan);
  return safe?{...safe,roof:[1,2,3].includes(plan.roof)?plan.roof:0}:null
 }).filter(Boolean)
}
function applyPlan(plan){
 const stamp=design=>JSON.stringify(design);
 const next=plan?{...readYard(plan),roof:plan.roof}:null;
 const previous=S.yard?{...S.yard,roof:S.paint}:null;
 if(previous&&stamp(previous)!==stamp(next)){
  S.yardBook=[previous,...S.yardBook.filter(p=>stamp(p)!==stamp(previous)&&stamp(p)!==stamp(next))].slice(0,3)
 }else if(!previous&&next)S.yardBook=S.yardBook.filter(p=>stamp(p)!==stamp(next));
 S.yard=readYard(next);
 if(next)S.paint=next.roof
}

function newFarm(){
 let s={version:1,daily:1,restore:0,intro:'letter',known:[false,false,false],coins:20,xp:0,level:1,day:1,minute:wakeMinute,elapsed:0,house:0,land:0,tool:0,barn:0,paint:0,look:0,quest:0,stats:{},friends:[0,0,0],orders:[0,0,0],pack:{},feed:{hen:null,cow:null,sheep:null},field:Array(24).fill(null),seed:'carrot',calm:false,slow:false,apple:0};

 return initChanges(s)
}
let canSave=true;
// Farm slots have independent storage keys so trying the story never clears a farm.
const farmKeys=['pennybrook.farm.1','pennybrook.farm.2'],slotKey='pennybrook.selected';
let activeSlot=0;
try{activeSlot=localStorage.getItem(slotKey)==='1'?1:0}catch{}
const SAVE=farmKeys[activeSlot];
function storedFarm(i){
 const raw=localStorage.getItem(farmKeys[i]);
 if(raw===null)return null;
 const farm=JSON.parse(raw);
 if(farm?.version!==1||farm.field?.length!==24||!Object.hasOwn(crops,farm.seed))throw Error('Unreadable farm');
 return farm
}
function readFarm(){
 try{
  let s=storedFarm(activeSlot);
  if(s){s.orders??=[0,0,0];return initChanges(s)}
 }catch{canSave=false}
 return newFarm()
}


neighbours[0].asks.push(['apple',2,'Apple turnovers are on the menu!'],['cherry',2,'Would you bring cherries for a tart?']);
neighbours[1].asks.push(['pear',2,'I need pears for our trail picnic.'],['orange',2,'Can you bring oranges for the hikers?']);
neighbours[2].asks.push(['peach',2,'I need fresh peaches for my painting.'],['plum',2,'I want to paint a bowl of plums.']);
let S=readFarm(),msgs=[];
function save(){
 if(!canSave)return;
 try{localStorage.setItem(SAVE,JSON.stringify(S));canSave=true}catch{canSave=false}
}
function value(k){return S.stats[k]||0}
function inc(k,n=1){S.stats[k]=value(k)+n}
function count(id){return S.pack[id]||0}
function add(id,n=1){S.pack[id]=count(id)+n;if(n>0)S.found[id]=true}
function capacity(){return S.restore===0?4:S.restore<3?8:[12,15,18,24][S.land]}
function nextXP(){return S.oldGoals?20+(S.level-1)*15:35+(S.level-1)*20}
function gain(n){
 S.xp+=n;
 while(S.xp>=nextXP()){
  S.xp-=nextXP();S.level++;S.coins+=20;
  const unlocked=Object.values(crops).find(a=>a.level===S.level);
  msgs.push('Level '+S.level+'! '+(unlocked?unlocked.name+' seeds unlocked':'You earned 20 coins')+(S.level===orchardLevel?' · Orchard Hill is for sale!':''))
 }
}
function checkQuest(){
 const tasks=farmGoals();
 while(tasks[S.quest]){
  let [k,n,,,id,prize]=tasks[S.quest];if((S[k]??value(k))<n)break;
  S.quest++;S.coins+=prize;gain(5);msgs.push('Goal complete! +'+prize+' coins')
 }
}
function currentGoal(){
 const tasks=farmGoals();
 if(S.quest<tasks.length)return tasks[S.quest];
 return ['order',Math.ceil((value('order')+1)/5)*5,'Neighbourhood hero','Every five extra deliveries earns you a bonus of 100 coins.','friends',100]
}

function harvest(i){
 let p=S.field[i];if(!ripe(p))return false;
 add(p.id);inc(p.id);inc('picked');gain(crops[p.id].xp);S.field[i]=null;
 if(p.id==='berry'){
  S.field[i]=cropStart(p.id,true);
  if(S.tool>=2||raining())wetPlot(i)
 }
 return true
}
function sell(id,qty){
 if(!goods[id]||qty<=0||qty>count(id))return 0;
 const coins=salePrice(id)*qty;add(id,-qty);S.coins+=coins;inc('sold',qty);gain(qty);return coins
}
// A job is bound to a ready batch. Leaving the barn never spends that batch.
function barnReady(id){
 return hasAnimal(id)&&S.feed[id]!=null&&S.feed[id]<=S.day
}
function newTask(id){
 const order=[0,1,2,3,4,5];
 for(let i=5;i>0;i--){let k=F(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]]}
 return {id,order,done:[],misses:0,hits:0,strokes:0}
}
function startTask(id){
 if(!barnReady(id))return null;
 return S.chores[id]??=newTask(id)
}
function taskTotal(id){return id==='hen'?3:id==='cow'?6:7}
function taskCount(t){return t.id==='hen'?t.done.filter(i=>t.order.indexOf(i)<3).length:t.done.length}
function milkZone(t){
 const mid=[.42,.68,.52,.74,.48,.6][t.hits+t.misses]??.56;
 return {mid,half:S.slow?.19:.147}
}
function barnMove(t,n,first=false){
 if(!t||taskCount(t)>=taskTotal(t.id)||!Number.isFinite(n))return false;
 if(t.id==='cow'){
  const {mid,half}=milkZone(t);
  const hit=Math.abs(n-mid)<=half;
  if(hit)t.hits++;else t.misses++;
  const fill=M(6-t.done.length,hit?2:1);
  for(let i=0;i<fill;i++)t.done.push(hit);
  return hit?'perfect':'splash'
 }
 if(!Number.isInteger(n)||n<0||n>=(t.id==='hen'?6:7)||t.done.includes(n))return false;
 t.done.push(n);
 if(t.id==='hen'&&t.order.indexOf(n)>=3){t.misses++;return 'empty'}
 if(t.id==='sheep'&&first)t.strokes++;
 t.hits++;return t.id==='hen'?'egg':'wool'
}
function taskStars(t){
 return t.id==='sheep'?(t.strokes<=3?3:t.strokes<=5?2:1):t.misses===0?3:t.misses<=2?2:1
}
// Only a completed game may turn a feed batch into goods.
function finishTask(t){
 if(!t||taskCount(t)!==taskTotal(t.id)||S.chores[t.id]!==t||!barnReady(t.id))return false;
 const id=t.id,item=animals[id].item,base=S.barn>=2?2:1;
 const stars=taskStars(t),bonus=(stars===3?1:0)+(littleGrown(id)?1:0),amount=base+bonus;
 S.feed[id]=S.barn>=3?S.day+1:null;delete S.chores[id];
 add(item,amount);inc('produce',amount);
 const xp=5*base+stars*2;
 gain(xp);inc('chores');inc('job'+id);
 S.barnBest[id]=X(S.barnBest[id]||0,stars);
 return {id,item,stars,amount,bonus,xp}
}
function care(id){
 if(!hasAnimal(id)||S.feed[id]!==null)return false;
 S.feed[id]=S.day+1;inc('care');gain(2);
 return animals[id].name+' is fed for tonight!'
}
function guestJob(i){
 if(i<0||i>1||S.place!==3+i||!knows(i)||S.helpers[i]===S.day)return null;
 return S.visitingJobs[i]??=newTask(i?'cow':'hen')
}
function helpOut(i,t){
 if(!neighbours[i]||S.place!==3+i||!knows(i)||S.helpers[i]===S.day)return false;
 if(i!==2&&(!t||t!==S.visitingJobs[i]||taskCount(t)!==taskTotal(t.id)))return false;
 S.helpers[i]=S.day;delete S.visitingJobs[i];
 add(['egg','milk','apple'][i]);gain(4);inc('favours');return true
}


function request(i){
 let j=S.friends[i];
 let [id,n,say]=neighbours[i].asks[S.orders[i]];
 return {id,n,say,pay:salePrice(id)*n+10+M(j,10)*2}
}
function deliver(i){
 if(!knows(i)||S.place!==i+3)return false;
 let {id,n,pay}=request(i);if(count(id)<n)return false;
 add(id,-n);S.coins+=pay;S.friends[i]++;inc('order');gain(12);
 const arr=neighbours[i].asks;
 for(let j=1;j<=arr.length;j++){
  let next=(S.orders[i]+j)%arr.length,g=arr[next][0];
  if((!fruits[g]||count(g)>=arr[next][1])&&(goods[g].level||1)<=S.level&&(g!=='wool'||S.barn)){S.orders[i]=next;break}
 }
 if(S.quest>=farmGoals().length&&value('order')%5===0){S.coins+=100;msgs.push('Neighbourhood hero! +100 coins')}
 return pay
}
function build(k){
 let d=plans[k]?.[S[k]];if(!canUpgrade(k)||!d||S.level<d[2]||S.coins<d[1])return false;
 const irrigation=k==='tool'&&S.tool===1;
 if(irrigation){
  if(!stocked(pipeMaterials))return false;
  spend(pipeMaterials)
 }
 S.coins-=d[1];S[k]++;inc('built');gain(10);
 if(k==='tool'&&S.tool===1)S.canWater=canCapacity();
 if(irrigation)waterField();
 return true
}
