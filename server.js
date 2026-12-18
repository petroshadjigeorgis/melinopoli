'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=Number(process.env.PORT||3000),rooms=new Map();
const names=['ΑΦΕΤΗΡΙΑ','Κομοτηνή','Κοιν. Ταμείο','Ξάνθη','Φόρος','Σταθμός Αθήνας','Καβάλα','ΤΥΧΗ','Δράμα','Σέρρες','ΦΥΛΑΚΗ','Βόλος','Ύδρευση','Λάρισα','Τρίκαλα','Σταθμός Θεσσαλονίκης','Πάτρα','Κοιν. Ταμείο','Καλαμάτα','Ναύπλιο','ΣΤΑΘΜΕΥΣΗ','Χανιά','ΤΥΧΗ','Ρέθυμνο','Ηράκλειο','Σταθμός Πειραιά','Κέρκυρα','Ρόδος','Ηλεκτρισμός','Μυτιλήνη','ΠΗΓΑΙΝΕ ΦΥΛΑΚΗ','Ιωάννινα','Καστοριά','Κοιν. Ταμείο','Θεσσαλονίκη','Σταθμός Πάτρας','ΤΥΧΗ','Πειραιάς','Φόρος πολυτελείας','Αθήνα'];
const prices=[0,60,0,60,0,200,100,0,100,120,0,140,150,140,160,200,180,0,180,200,0,220,0,220,240,200,260,260,150,280,0,300,300,0,320,200,0,350,0,400];
const groups={1:0,3:0,6:1,8:1,9:1,11:2,13:2,14:2,16:3,18:3,19:3,21:4,23:4,24:4,26:5,27:5,29:5,31:6,32:6,34:6,37:7,39:7},rails=[5,15,25,35],utilities=[12,28];
const deedRents={"1":[2,10,30,90,160,250],"3":[4,20,60,180,320,450],"6":[6,30,90,270,400,550],"8":[6,30,90,270,400,550],"9":[8,40,100,300,450,600],"11":[10,50,150,450,625,750],"13":[10,50,150,450,625,750],"14":[12,60,180,500,700,900],"16":[14,70,200,550,750,950],"18":[14,70,200,550,750,950],"19":[16,80,220,600,800,1000],"21":[18,90,250,700,875,1050],"23":[18,90,250,700,875,1050],"24":[20,100,300,750,925,1100],"26":[22,110,330,800,975,1150],"27":[22,110,330,800,975,1150],"29":[24,120,360,850,1025,1200],"31":[26,130,390,900,1100,1275],"32":[26,130,390,900,1100,1275],"34":[28,150,450,1000,1200,1400],"37":[35,175,500,1100,1300,1500],"39":[50,200,600,1400,1700,2000]};const buildCosts=[50,50,100,100,150,150,200,200];
const MELINO_CARDS={"chance":[["Προχώρησε στην Αφετηρία. Είσπραξε 200€.","go"],["Προχώρησε στο Ηράκλειο. Αν περάσεις από την Αφετηρία, εισπράττεις 200€.","move",24],["Προχώρησε στην Αθήνα.","move",39],["Προχώρησε στον Βόλο. Αν περάσεις από την Αφετηρία, εισπράττεις 200€.","move",11],["Προχώρησε στον πλησιέστερο Σταθμό. Αν ανήκει σε άλλον, πλήρωσε διπλό ενοίκιο.","rail"],["Προχώρησε στην πλησιέστερη εταιρεία κοινής ωφέλειας. Αν ανήκει σε άλλον, ρίξε δύο ζάρια και πλήρωσε 10 φορές το άθροισμά τους.","utility"],["Η Τράπεζα σου πληρώνει μέρισμα 50€.","cash",50],["Κάρτα δωρεάν αποφυλάκισης. Κράτησέ την μέχρι να τη χρησιμοποιήσεις.","free"],["Πήγαινε τρεις θέσεις πίσω.","back",3],["Πήγαινε απευθείας στη Φυλακή. Δεν περνάς από την Αφετηρία.","jail"],["Γενικές επισκευές: πλήρωσε 25€ ανά σπίτι και 100€ ανά ξενοδοχείο.","repairs",25,100],["Πρόστιμο υπερβολικής ταχύτητας: 15€.","cash",-15],["Ταξίδεψε στον Σταθμό Αθήνας. Αν περάσεις από την Αφετηρία, εισπράττεις 200€.","move",5],["Εκλέχθηκες πρόεδρος του Διοικητικού Συμβουλίου. Πλήρωσε 50€ σε κάθε άλλον παίκτη.","chair",50],["Το δάνειο κατασκευής σου έληξε. Είσπραξε 150€.","cash",150]],"chest":[["Προχώρησε στην Αφετηρία. Είσπραξε 200€.","go"],["Τραπεζικό λάθος υπέρ σου. Είσπραξε 200€.","cash",200],["Αμοιβή γιατρού. Πλήρωσε 50€.","cash",-50],["Κέρδος από πώληση μετοχών. Είσπραξε 50€.","cash",50],["Κάρτα δωρεάν αποφυλάκισης. Κράτησέ την μέχρι να τη χρησιμοποιήσεις.","free"],["Πήγαινε απευθείας στη Φυλακή. Δεν περνάς από την Αφετηρία.","jail"],["Το ταμείο διακοπών σου έληξε. Είσπραξε 100€.","cash",100],["Επιστροφή φόρου εισοδήματος. Είσπραξε 20€.","cash",20],["Έχεις γενέθλια! Είσπραξε 10€ από κάθε άλλον παίκτη.","birthday",10],["Λήξη ασφάλειας ζωής. Είσπραξε 100€.","cash",100],["Έξοδα νοσοκομείου. Πλήρωσε 100€.","cash",-100],["Σχολικά έξοδα. Πλήρωσε 50€.","cash",-50],["Αμοιβή συμβουλευτικών υπηρεσιών. Είσπραξε 25€.","cash",25],["Επισκευές δρόμων: πλήρωσε 40€ ανά σπίτι και 115€ ανά ξενοδοχείο.","repairs",40,115],["Κέρδισες δεύτερο βραβείο σε διαγωνισμό ομορφιάς. Είσπραξε 10€.","cash",10],["Κληρονομιά! Είσπραξε 100€.","cash",100]]};
const TOKENS=['dog','car','hat','ship'],CHEST_SQ=[2,17,33],CHANCE_SQ=[7,22,36];
const FLOW_STALE_MS=60000,ROOM_TTL_MS=12*3600*1000;
const ROOMS_FILE=process.env.ROOMS_FILE||path.join(__dirname,'.rooms-store.json');

/* ---------- helpers ---------- */
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
function roomCode(value){const s=String(value||'').trim();return /^\d{1,2}$/.test(s)?s.padStart(2,'0'):s.toUpperCase()}
function randomCode(){if(rooms.size>=100)err('Δεν υπάρχουν διαθέσιμα δωμάτια');for(let i=0;i<200;i++){const c=String(crypto.randomInt(100)).padStart(2,'0');if(!rooms.has(c))return c}err('Δεν υπάρχουν διαθέσιμα δωμάτια')}
function token(){return crypto.randomBytes(20).toString('hex')}
function err(s){throw Error(s)}
function shuffled(n){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function roomSnapshot(r){const {clients,...rest}=r;return rest}
function saveRooms(){
  try{
    const tmp=ROOMS_FILE+'.tmp';
    fs.writeFileSync(tmp,JSON.stringify([...rooms.values()].map(roomSnapshot)));
    try{fs.renameSync(tmp,ROOMS_FILE)}catch{fs.copyFileSync(tmp,ROOMS_FILE);try{fs.unlinkSync(tmp)}catch{}}
  }catch(e){console.error('Could not save rooms',e.message)}
}
function loadRooms(){
  try{
    const list=JSON.parse(fs.readFileSync(ROOMS_FILE,'utf8'));
    if(!Array.isArray(list))return;
    for(const r of list){
      if(!r||!r.code)continue;
      r.clients=new Set();
      r.players=Array.isArray(r.players)?r.players:[];
      rooms.set(String(r.code),r);
    }
  }catch{}
}
function notify(r,text){
  r.touched=Date.now();
  if(text){r.log.push(text);if(r.log.length>60)r.log.shift()}
  for(const res of [...r.clients])try{res.write('data: update\n\n')}catch{r.clients.delete(res)}
  saveRooms();
}
const publicPlayer=({id,name,pos,cash,alive,jail,tokenChoice,heldCards})=>({id,name,pos,cash,alive,jail,tokenChoice,heldCards:[...(heldCards||[])]});
/* what every client may see; also the "before" picture the clients diff against to build identical message sequences */
function pub(r){return JSON.parse(JSON.stringify({players:r.players.map(publicPlayer),turn:r.turn,parkingPot:r.parkingPot||0,rolled:r.rolled,extra:r.extra,pending:r.pending,owners:r.owners,buildings:r.buildings,mortgages:r.mortgages,lastDice:r.lastDice,lastCard:r.lastCard,names}))}
function state(r,t){return {seq:r.seq||0,prev:r.prev||null,flowStep:r.flowStep||0,code:r.code,started:r.started,self:r.players.findIndex(p=>p.token===t),
  players:r.players.map(publicPlayer),heldCards:r.players.map(p=>[...p.heldCards]),turn:r.turn,turnId:r.turnId||0,parkingPot:r.parkingPot||0,parkingEvent:r.parkingEvent||null,
  rolled:r.rolled,extra:r.extra,pending:r.pending,winner:r.winner,owners:r.owners,buildings:r.buildings,mortgages:r.mortgages,lastCard:r.lastCard,
  log:r.log.slice(-24),names,prices,groups,rails,utilities,lastDice:r.lastDice}}

/* ---------- money ---------- */
function raiseFunds(r,p,n){
  const own=Object.keys(r.owners).filter(k=>r.owners[k]===p.id);
  while(p.cash<n){ /* sell buildings first, tallest first */
    const k=own.filter(k=>(r.buildings[k]||0)>0).sort((a,b)=>r.buildings[b]-r.buildings[a])[0];
    if(k===undefined)break;
    r.buildings[k]--;if(!r.buildings[k])delete r.buildings[k];p.cash+=buildCosts[groups[k]]/2;
  }
  for(const k of own){if(p.cash>=n)break;if(!r.mortgages[k]){r.mortgages[k]=true;p.cash+=prices[k]/2;notify(r,'🏦 '+p.name+' έβαλε υποθήκη: '+names[k])}}
}
function bankrupt(r,p,to){
  p.alive=false;
  for(const k of Object.keys(r.owners))if(r.owners[k]===p.id){
    if(to)r.owners[k]=to.id;else{delete r.owners[k];delete r.mortgages[k]}
    delete r.buildings[k];
  }
  while(p.heldCards.length){const kind=p.heldCards.pop();r.decks[kind].push(kind==='chance'?7:4)}
  notify(r,'💥 '+p.name+' χρεοκόπησε');
  const alive=r.players.filter(q=>q.alive);
  if(alive.length<=1){r.winner=alive[0]?.name||'Χωρίς νικητή';notify(r,'🏆 '+r.winner)}
}
function pay(r,p,n,to){
  if(n<=0||!p.alive)return 0;
  if(p.cash<n)raiseFunds(r,p,n);
  if(p.cash<n){const paid=p.cash;if(to)to.cash+=paid;p.cash=0;bankrupt(r,p,to);return paid}
  p.cash-=n;if(to)to.cash+=n;return n;
}
function addToParking(r,p,n){const paid=pay(r,p,n)||0;r.parkingPot=(r.parkingPot||0)+paid;r.parkingEvent={id:(r.parkingEvent?.id||0)+1,kind:'deposit',amount:paid,player:p.id};notify(r,'🏦 '+p.name+' πλήρωσε '+paid+'€ στο Ταμείο Στάθμευσης · Σύνολο '+r.parkingPot+'€')}
function collectParking(r,p){const amount=r.parkingPot||0;if(!amount)return;r.parkingPot=0;p.cash+=amount;r.parkingEvent={id:(r.parkingEvent?.id||0)+1,kind:'collect',amount,player:p.id};notify(r,'🅿️ '+p.name+' εισέπραξε '+amount+'€ από τη Δωρεάν Στάθμευση')}
function jail(r,p){p.pos=10;p.jail=true;p.attempts=0;r.extra=false;notify(r,'🚔 '+p.name+' πήγε στη φυλακή')}

/* ---------- landing and cards ---------- */
function cardMove(r,p,dest,boost=0){
  if(dest<p.pos){p.cash+=200;notify(r,'🟢 '+p.name+' πέρασε την Αφετηρία: +200€')}
  p.pos=dest;land(r,p,0,boost);
}
function drawCard(r,p,kind){
  const deck=r.decks[kind];if(!deck.length)return;
  const id=deck.shift(),[text,op,a,b]=MELINO_CARDS[kind][id];
  if(op!=='free')deck.push(id);
  r.lastCard={sequence:++r.cardSequence,kind,text,player:p.id,id};
  notify(r,'🎴 '+p.name+' · '+text);
  switch(op){
    case 'cash':if(a>=0)p.cash+=a;else addToParking(r,p,-a);break;
    case 'go':p.pos=0;p.cash+=200;break;
    case 'jail':jail(r,p);break;
    case 'move':cardMove(r,p,a);break;
    case 'back':p.pos=(p.pos-a+40)%40;land(r,p,0);break;
    case 'rail':cardMove(r,p,rails.find(i=>i>p.pos)??5,2);break;
    case 'utility':cardMove(r,p,utilities.find(i=>i>p.pos)??12,10);break;
    case 'free':p.heldCards.push(kind);break;
    case 'repairs':{let amount=0;for(const [i,owner] of Object.entries(r.owners))if(owner===p.id){const n=r.buildings[i]||0;amount+=n===5?b:n*a}addToParking(r,p,amount);break}
    case 'birthday':for(const o of r.players)if(o!==p&&o.alive&&p.alive)pay(r,o,a,p);break;
    case 'chair':for(const o of r.players)if(o!==p&&o.alive&&p.alive)pay(r,p,a,o);break;
  }
}
function land(r,p,roll,boost=0){
  const i=p.pos;
  if(i===20)return collectParking(r,p);
  if(i===30)return jail(r,p);
  if(i===4||i===38){addToParking(r,p,i===4?200:100);notify(r,'💸 Πληρωμή φόρου');return}
  if(CHEST_SQ.includes(i)||CHANCE_SQ.includes(i))return drawCard(r,p,CHEST_SQ.includes(i)?'chest':'chance');
  if(!prices[i])return;
  const owner=r.owners[i];
  if(owner===undefined){r.pending=i;notify(r,'🏠 '+names[i]+' διαθέσιμο για '+prices[i]+'€');return}
  if(owner===p.id||r.mortgages[i])return;
  const to=r.players[owner];let rent;
  if(rails.includes(i))rent=25*Math.pow(2,rails.filter(k=>r.owners[k]===owner).length-1)*(boost===2?2:1);
  else if(utilities.includes(i))rent=boost===10?10*(crypto.randomInt(1,7)+crypto.randomInt(1,7)):roll*(utilities.every(k=>r.owners[k]===owner)?10:4);
  else{
    const n=r.buildings[i]||0,schedule=deedRents[i],monopoly=Object.keys(groups).filter(k=>groups[k]===groups[i]).every(k=>r.owners[k]===owner);
    rent=n>0?schedule[n]:schedule[0]*(monopoly?2:1);
  }
  const paid=pay(r,p,rent,to);notify(r,'💶 '+p.name+' πλήρωσε '+paid+'€ στον '+to.name);
}

/* ---------- turn flow ---------- */
function nextPlayer(r){let n=0;do{r.turn=(r.turn+1)%r.players.length;n++}while(!r.players[r.turn].alive&&n<r.players.length)}
function finishTurnIfReady(r){
  if(!r.started||r.winner||!r.rolled||r.extra||r.pending!==null)return false;
  r.rolled=false;r.extra=false;r.doubles=0;r.turnId=(r.turnId||0)+1;nextPlayer(r);
  notify(r,'➡️ Σειρά: '+r.players[r.turn].name);return true;
}
function action(r,p,a){
  if(!r.started||r.winner)err('Το παιχνίδι δεν είναι ενεργό');
  if(r.players[r.turn]!==p)err('Δεν είναι η σειρά σου');
  switch(a.type){
    case 'roll':{
      if(r.pending!==null||(r.rolled&&!r.extra))err('Ολοκλήρωσε πρώτα την ενέργεια');
      const x=crypto.randomInt(1,7),y=crypto.randomInt(1,7),d=x+y,double=x===y;
      r.lastDice=[x,y];r.rolled=true;r.extra=false;notify(r,'🎲 '+p.name+': '+x+' + '+y);
      let jailExit=false;
      if(p.jail){
        if(double){p.jail=false;p.attempts=0;jailExit=true;notify(r,'🔓 '+p.name+' έφερε διπλές και βγήκε από τη φυλακή')}
        else if(++p.attempts>=3){pay(r,p,50);if(p.alive){p.jail=false;p.attempts=0;notify(r,'🔓 '+p.name+' πλήρωσε 50€ και βγήκε')}else{finishTurnIfReady(r);return}}
        else{notify(r,'🚔 '+p.name+': Μένεις ακόμα στη φυλακή');finishTurnIfReady(r);return}
      }else{
        r.doubles=double?(r.doubles||0)+1:0;
        if(r.doubles>=3){jail(r,p);r.doubles=0;finishTurnIfReady(r);return}
      }
      const old=p.pos;p.pos=(old+d)%40;
      if(old+d>=40){p.cash+=200;notify(r,'🟢 '+p.name+' πέρασε την Αφετηρία: +200€')}
      land(r,p,d);
      r.extra=double&&!jailExit&&!p.jail&&p.alive&&!r.winner;
      finishTurnIfReady(r);return;
    }
    case 'build':{
      const i=Number(a.property);
      if(!Number.isInteger(i)||!(i in groups)||r.owners[i]!==p.id)err('Το ακίνητο δεν ανήκει στον παίκτη');
      const group=Object.keys(groups).map(Number).filter(k=>groups[k]===groups[i]);
      if(!group.every(k=>r.owners[k]===p.id&&!r.mortgages[k]))err('Απαιτείται ολόκληρη η ομάδα χωρίς υποθήκες');
      const n=r.buildings[i]||0;if(n>=5)err('Υπάρχει ήδη ξενοδοχείο');
      if(group.some(k=>(r.buildings[k]||0)<n))err('Τα σπίτια πρέπει να χτίζονται ομοιόμορφα');
      const cost=buildCosts[groups[i]];if(p.cash<cost)err('Δεν επαρκούν τα χρήματα');
      const houses=Object.values(r.buildings).filter(v=>v>=1&&v<=4).reduce((s,v)=>s+v,0),hotels=Object.values(r.buildings).filter(v=>v===5).length;
      if(n===4?hotels>=12:houses>=32)err('Η τράπεζα δεν έχει διαθέσιμα κτίρια');
      p.cash-=cost;r.buildings[i]=n+1;
      notify(r,'🏗️ '+p.name+' έχτισε '+(n===4?'ξενοδοχείο':(n+1)+' σπίτι(α)')+' στο '+names[i]+' για '+cost+'€');return;
    }
    case 'unmortgage':{
      const i=Number(a.property);
      if(!Number.isInteger(i)||r.owners[i]!==p.id||!r.mortgages[i])err('Δεν υπάρχει υποθήκη');
      const c=Math.ceil(prices[i]*.55);if(p.cash<c)err('Δεν επαρκούν τα χρήματα');
      p.cash-=c;delete r.mortgages[i];notify(r,'🏦 '+p.name+' έλυσε την υποθήκη: '+names[i]);return;
    }
    case 'buy':case 'auction':{
      if(r.pending===null)err('Δεν υπάρχει διαθέσιμο ακίνητο');
      const i=r.pending;
      if(a.type==='buy'){
        if(p.cash<prices[i])err('Δεν επαρκούν τα χρήματα');
        p.cash-=prices[i];r.owners[i]=p.id;notify(r,'🏠 '+p.name+' αγόρασε '+names[i]);
      }else{
        const bids=r.players.filter(q=>q.alive&&q.cash>0).map(q=>({q,b:crypto.randomInt(1,Math.min(q.cash,prices[i])+1)})).sort((x,y)=>y.b-x.b);
        if(bids.length){const {q,b}=bids[0];q.cash-=b;r.owners[i]=q.id;notify(r,'🔨 '+q.name+' κέρδισε '+names[i]+' για '+b+'€')}
        else notify(r,'🔨 Κανείς δεν έκανε προσφορά για '+names[i]);
      }
      r.pending=null;finishTurnIfReady(r);return;
    }
    case 'skip':
      if(r.pending===null)err('Δεν υπάρχει εκκρεμής αγορά');
      notify(r,'⏭️ '+p.name+' δεν αγόρασε '+names[r.pending]);r.pending=null;finishTurnIfReady(r);return;
    case 'bail':
      if(!p.jail||r.rolled)err('Δεν μπορείς να πληρώσεις τώρα');
      if(p.heldCards.length){const kind=p.heldCards.pop();r.decks[kind].push(kind==='chance'?7:4);notify(r,'🎴 '+p.name+' χρησιμοποίησε κάρτα αποφυλάκισης')}
      else{pay(r,p,50);if(p.alive)notify(r,'🔓 '+p.name+' πλήρωσε 50€ και βγήκε από τη φυλακή')}
      if(p.alive){p.jail=false;p.attempts=0}else{r.rolled=true;r.extra=false;finishTurnIfReady(r)}
      return;
    case 'end':
      if(!r.rolled||r.extra||r.pending!==null)err('Δεν έχει ολοκληρωθεί η σειρά');
      r.rolled=false;r.extra=false;r.doubles=0;r.turnId=(r.turnId||0)+1;nextPlayer(r);return;
  }
  err('Άγνωστη ενέργεια');
}
function newRoom(){
  const c=randomCode();
  return {code:c,started:false,players:[],turn:0,turnId:0,parkingPot:0,parkingEvent:null,rolled:false,extra:false,doubles:0,pending:null,winner:null,
    owners:{},buildings:{},mortgages:{},log:[],lastDice:null,lastCard:null,cardSequence:0,decks:{chance:shuffled(15),chest:shuffled(16)},
    seq:0,prev:null,flowStep:0,flowAt:Date.now(),touched:Date.now(),clients:new Set()};
}

/* ---------- http ---------- */
const page=f=>(req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});fs.createReadStream(path.join(__dirname,f)).pipe(res)};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&url.pathname==='/local.html')return page('local.html')(req,res);
  if(req.method==='GET'&&['/','/index.html'].includes(url.pathname))return page('index.html')(req,res);
  if(req.method==='GET'&&url.pathname==='/events'){
    const r=rooms.get(roomCode(url.searchParams.get('code')));
    if(!r||!r.players.some(p=>p.token===url.searchParams.get('token')))return send(res,403,{error:'Μη εξουσιοδοτημένη πρόσβαση'});
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});
    res.write('retry: 1500\n\ndata: connected\n\n');r.clients.add(res);req.on('close',()=>r.clients.delete(res));return;
  }
  if(req.method==='GET'&&url.pathname==='/state'){
    const r=rooms.get(roomCode(url.searchParams.get('code'))),t=url.searchParams.get('token');
    return r&&r.players.some(p=>p.token===t)?send(res,200,state(r,t)):send(res,403,{error:'Δεν βρέθηκε η συνεδρία'});
  }
  if(req.method!=='POST'||url.pathname!=='/api')return send(res,404,{error:'Not found'});
  try{
    let body='';for await(const chunk of req){body+=chunk;if(body.length>10000)err('Πολύ μεγάλο αίτημα')}
    const a=JSON.parse(body);let r;
    if(a.type==='create'){r=newRoom();rooms.set(r.code,r);saveRooms();a.type='join';a.code=r.code}
    if(a.type==='join'){
      r=r||rooms.get(roomCode(a.code));
      if(!r)err('Ο κωδικός δεν βρέθηκε');
      if(r.started||r.players.length>=4)err('Το δωμάτιο δεν δέχεται άλλους παίκτες');
      const name=String(a.name||'').trim().slice(0,24);if(!name)err('Συμπλήρωσε όνομα');
      const taken=new Set(r.players.map(p=>p.tokenChoice));
      const tokenChoice=TOKENS.includes(a.tokenChoice)&&!taken.has(a.tokenChoice)?a.tokenChoice:TOKENS.find(t=>!taken.has(t));
      const p={id:r.players.length,token:token(),name,pos:0,cash:1500,alive:true,jail:false,attempts:0,tokenChoice,heldCards:[]};
      r.players.push(p);notify(r,name+' συνδέθηκε');return send(res,200,{code:r.code,token:p.token});
    }
    r=rooms.get(roomCode(a.code));if(!r)err('Δεν βρέθηκε το δωμάτιο');
    const p=r.players.find(q=>q.token===a.token);if(!p)err('Δεν επιτρέπεται');
    if(a.type==='start'){
      if(p.id!==0||r.started||r.players.length<2)err('Χρειάζονται 2–4 παίκτες και οικοδεσπότης');
      r.started=true;r.prev=null;r.seq++;r.flowStep=0;r.flowAt=Date.now();notify(r,'🚀 Το παιχνίδι ξεκίνησε');return send(res,200,{ok:true});
    }
    if(a.type==='step'){
      /* shared cursor of the on-screen message sequence: only the player who acted may advance it
         (anyone after a long silence, so a dropped player cannot freeze the table) */
      if(r.prev&&Number(a.seq)===r.seq){
        const n=Number(a.n),actor=r.prev.turn,stale=Date.now()-(r.flowAt||0)>FLOW_STALE_MS;
        if(!Number.isInteger(n)||n<0||n>50)err('Άκυρο βήμα');
        if(p.id!==actor&&!stale)err('Μόνο ο παίκτης που έπαιξε προχωρά τα μηνύματα');
        if(n>r.flowStep){r.flowStep=n;r.flowAt=Date.now();notify(r,'')}
      }
      return send(res,200,{ok:true});
    }
    const before=pub(r);
    action(r,p,a);
    r.prev=before;r.seq=(r.seq||0)+1;r.flowStep=0;r.flowAt=Date.now();notify(r,'');
    return send(res,200,{ok:true});
  }catch(e){return send(res,400,{error:e.message})}
});
setInterval(()=>{const now=Date.now();let removed=false;for(const [c,r] of rooms){
  if(now-(r.touched||0)>ROOM_TTL_MS){for(const res of r.clients)try{res.end()}catch{}rooms.delete(c);removed=true;continue}
  for(const res of [...r.clients])try{res.write(': ping\n\n')}catch{r.clients.delete(res)}}
  if(removed)saveRooms()},20000).unref();
loadRooms();
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{saveRooms();process.exit(0)});
server.listen(PORT,'0.0.0.0',()=>console.log('Hellas Monopoly PRO running at http://localhost:'+PORT));
