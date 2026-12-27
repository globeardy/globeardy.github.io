'use strict';
{
/* ---- today's board ----
   Everyone in the world gets the same five categories in the same order, and the same final question. They come from the day's
   file in questions/. At midnight it all starts over. If a day's file is missing, the date picks a board from backup.txt, so
   it's still the same for everyone. */
let ALL=[],CATS={},FINALS={},DAY='',EXTRA=[],BOARD=[],LAST='';/* Test mode: unlimited games on random boards, nothing saved to the world ranking. Tap Tester password on
   the home screen and enter it (only its SHA-256 is kept here), or use #test. */
const TESTER='0a4346f806b28b3ce94905c3ac56fcd5ee2337d8613161696aba52eb0c3551cc',flag=v=>{try{if(v===undefined)return localStorage.getItem('globeardy.tester')===TESTER;v?localStorage.setItem('globeardy.tester',TESTER):localStorage.removeItem('globeardy.tester')}catch(e){}return false};
const TEST=location.hash==='#test'||flag()||!!window.GLOBEARDY?.testMode;
const PERDAY=TEST?1e9:1,today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const readDay=t=>{const[a,b='',c='']=t.replace(/\r/g,'').split(/^===.*===$/m).map(x=>x.trim()),q=l=>{const[c,...a]=l.split('|').map(x=>x.trim());return{c,a}};
return{cats:a.split(/\n\s*\n/).map(x=>{const[n,...l]=x.trim().split('\n');return{n,q:l.map(q)}}),finals:b.split('\n').filter(Boolean).map(l=>{const[n,...r]=l.split('|');return Object.assign({n},q(r.join('|')))}),guesses:c.split(/[,\n]/).map(x=>x.trim()).filter(Boolean)}};
const MENU=25;/* five categories to pick from in each of the five rounds */
const getDay=async n=>{const r=await fetch(`questions/${n}.txt`,{cache:'no-cache'});if(!r.ok)throw new Error('no file for '+n);const d=readDay(await r.text());if(d.cats.length<(n==='backup'?5:MENU)||!d.finals.length||d.cats.some(c=>c.q.length!==5||c.q.some(q=>!q.a[0]))||d.finals.some(q=>!q.a[0]))throw new Error('bad file '+n);return d};
async function loadDay(){const n=today(),names=[n,'backup'],files=await Promise.all(names.map(x=>getDay(x).catch(()=>null)));if(!files[0]&&!files[1])throw new Error('no questions');if(G&&G.phase!=='end')return;/* never swap questions under a live game */
ALL=[];CATS={};FINALS={};EXTRA=[];files.forEach((f,k)=>{if(!f)return;const id=names[k];EXTRA.push(...f.guesses);f.cats.forEach((c,i)=>{c.id=id+':'+i;CATS[c.id]=c;ALL.push(c)});f.finals.forEach((q,i)=>FINALS[id+':'+i]=q)});
if(DAY!==n)WORLD=YDAY=null;DAY=n;DICT=null;setBoard();if(store.day!==n){store.day=n;store.played=0;store.game=null;keep()}}
const seeded=t=>{let s=0;for(const c of t)s=Math.imul(s^c.charCodeAt(0),16777619)+7|0;return()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
const mix=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function setBoard(){const mine=ALL.filter(c=>c.id.startsWith(DAY)),f=Object.keys(FINALS),own=f.filter(x=>x.startsWith(DAY)),r=seeded(DAY),spare=f.filter(x=>x.startsWith('backup'));
BOARD=(mine.length>=MENU?mine:mix(ALL.filter(c=>c.id.startsWith('backup')),r)).slice(0,MENU).map(c=>c.id);LAST=own[0]||spare[Math.floor(r()*spare.length)]}
/* test mode only: a random board that isn't today's */
const randomBoard=()=>{const p=mix(ALL.filter(c=>!BOARD.includes(c.id)),Math.random).slice(0,MENU).map(c=>c.id),f=Object.keys(FINALS).filter(x=>x!==LAST);return[p,f[Math.floor(Math.random()*f.length)]]};
const untilNew=()=>{const n=new Date(),m=Math.max(1,Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/6e4));return m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`};
const LOGO=document.querySelector('.logo').outerHTML;
const V=[200,400,600,800,1000],ROUNDS=5,TOTAL=6,SECS=15,KEY='globeardy.v3'+(TEST?'.test':''),app=document.getElementById('app'),$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-CA');
let store={day:'',played:0,game:null,hist:[],days:[],pend:[],me:null};
try{const had=localStorage.getItem(KEY);if(had)store=Object.assign(store,JSON.parse(had));else if(!TEST){/* first visit since the new rules: keep the streak and who you are */const o=JSON.parse(localStorage.getItem('globeardy.v2')||'{}');store.me=o.me||null;store.days=[...new Set((o.hist||[]).map(x=>x.d))]}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}},save=()=>{store.game=G;keep()};

/* Stand-in crowd: 10,000 simulated players, used until enough real games exist or if the database is unreachable. */
const FIELD=(()=>{let s=7;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},n=()=>r()+r()+r()+r()+r()+r()-3,sg=x=>1/(1+Math.exp(-x));
const ease=[2.3,1.4,.6,-.1,-.9],out=Array.from({length:TOTAL},()=>[]);
for(let i=0;i<1e4;i++){const skill=n()*1.1;let left=[0,1,2,3,4],t=0;for(let k=0;k<ROUNDS;k++){const know=n()*1.2,want=2+know*1.5+n()*.8;let v=left[0];for(const x of left)if(Math.abs(x-want)<Math.abs(v-want))v=x;left=left.filter(x=>x!==v);if(r()<sg(ease[v]+skill+know))t+=V[v];out[k].push(t)}
if(!t){out[ROUNDS].push(0);continue}
const m=Math.min(1000,t),f=n()*1.2,bet=Math.round(m*Math.max(0,Math.min(1,.5+f*.4+n()*.25))/100)*100;out[ROUNDS].push(t+(r()<sg(skill+f-.5)?bet:-bet))}
return out.map(a=>a.sort((x,y)=>x-y))})();
const tally=a=>{const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return[...m]},SIM=FIELD.map(tally);
/* Real scores. setup.sql creates the two database functions this calls. */
const CFG=Object.assign({url:'',key:'',site:'',showEndingButton:false},window.GLOBEARDY),online=!!(CFG.url&&CFG.key);if(!CFG.site&&online)CFG.site=location.origin+location.pathname.replace(/index\.html$/,'');
let WORLD=null,YDAY=null;/* The live site only ever ranks against real games. The simulated crowd is for copies with no database in config.js. */
const crowd=round=>{if(!online)return SIM[round-1];if(!WORLD)return[];const l=WORLD.rounds[round-1];/* you don't count as one of your own rivals */return round===TOTAL&&WORLD.mine!=null?l.map(([x,c])=>[x,x===WORLD.mine?c-1:c]).filter(x=>x[1]>0):l},played=()=>online?(WORLD?WORLD.games:0):1e4;
/* How you did against everyone else today. Until FEW others have played it's yesterday's players, if there were enough. */
function rank(sc){let l=crowd(TOTAL),when='today';const count=l=>l.reduce((a,x)=>a+x[1],0);if(online&&count(l)<FEW&&YDAY?.games>=FEW){l=YDAY.rounds[TOTAL-1];when='yesterday'}
const n=count(l),below=l.reduce((a,x)=>a+(x[0]<sc?x[1]:0),0),same=l.reduce((a,x)=>a+(x[0]===sc?x[1]:0),0),pc=x=>Math.max(1,Math.min(99,Math.round(x/n*100)));
if(!n)return{l,n,lead:'',num:0,big:online&&WORLD?'First today':fmt(sc),tail:online&&WORLD?'':'Your score'};
if(below===n)return{l,n,lead:'Better than',num:0,big:'everyone',tail:when==='today'?'so far today':'yesterday'};
if(!below)return{l,n,lead:same?'Tied with':'Better than',num:same?pc(same):0,big:(same?pc(same):0)+'%',tail:'of players '+when};
return{l,n,lead:'Better than',num:pc(below),big:pc(below)+'%',tail:'of players '+when}}
/* The curve of everyone's scores with you on it. Real scores, smoothed. */
function curve(l,sc){const top=4000,all=[...l,[sc,1]],n=all.reduce((a,x)=>a+x[1],0),m=all.reduce((a,x)=>a+x[0]*x[1],0)/n,sd=Math.sqrt(all.reduce((a,x)=>a+x[1]*(x[0]-m)**2,0)/n),h=Math.max(190,Math.min(420,1.06*sd*n**-.2)),k=(x,c)=>Math.exp(-(((x-c)/h)**2)/2),at=x=>all.reduce((a,[v,c])=>a+c*(k(x,v)+k(x,-v)+k(x,2*top-v)),0),N=100,ys=Array.from({length:N+1},(_,i)=>at(i/N*top)),mx=Math.max(...ys);
return{y:x=>at(x)/mx,line:ys.map((y,i)=>`${i?'L':'M'}${(i/N*1000).toFixed(1)} ${(100-y/mx*98).toFixed(2)}`).join('')}}
/* The world you race: the middle score after each question. Until FEW people have played today it's yesterday's, and if
   yesterday was quiet too, you fly alone. It's fixed when your game starts so the target doesn't move. */
const FEW=5,middle=l=>{let n=0;for(const x of l)n+=x[1];let k=0;for(const[x,c]of[...l].sort((a,b)=>a[0]-b[0])){k+=c;if(k>=n/2)return x}return 0};
const rival=()=>{const w=online?(WORLD?.games>=FEW?WORLD:YDAY?.games>=FEW?YDAY:null):{rounds:SIM};return w?w.rounds.map(middle):null};
/* how much of the world got a question right, once enough people have tried it */
/* which row of the day's stats a pick counts toward */
const slot=p=>p.f!=null?TOTAL:G.cats.length>ROUNDS?10+G.cats.indexOf(p.c):G.cats.indexOf(p.c)+1;
const share=(round,t)=>{if(!online)return'';const a=WORLD?.asked?.find(x=>x[0]===round&&x[1]===t);return a&&a[2]>=10?Math.round(a[3]/a[2]*100)+'% of the world got this right':''};
const rpc=async(fn,body)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(`${CFG.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify(body||{}),signal:c.signal});if(!r.ok){const e=new Error('status '+r.status);e.status=r.status;throw e}return await r.json()}finally{clearTimeout(t)}};
const okStats=w=>w&&Number.isFinite(w.games)&&Array.isArray(w.asked)&&Array.isArray(w.rounds)&&w.rounds.length===TOTAL&&w.rounds.every(r=>Array.isArray(r)&&r.every(x=>Number.isFinite(x[0])&&Number.isFinite(x[1])));
const dayBefore=(d,n=1)=>new Date(Date.parse(d+'T12:00Z')-n*864e5).toISOString().slice(0,10);
const uid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
async function loadWorld(){if(!online)return;try{const d=DAY,w=await rpc('play_stats',{p_day:d});if(!okStats(w)||d!==DAY)return;w.mine=store.pend.length?null:store.hist.filter(x=>x.d===d).at(-1)?.s??null;WORLD=w;if(w.games<=FEW&&!YDAY){const y=await rpc('play_stats',{p_day:dayBefore(d)});if(okStats(y)&&d===DAY)YDAY=y}
if(G&&!G.picks.length&&!G.world){G.world=rival();if(G.world)FLIGHT.rf=FLIGHT.rt=0;save()}if(!$('#tp')&&!G)render()}catch(e){}}
/* Finished games wait in store.pend until the database has them, so a dropped connection doesn't lose a score. */
let sending=null;function sendGames(){if(!online||!store.pend.length)return Promise.resolve();return sending||(sending=(async()=>{while(store.pend.length){const g=store.pend[0];try{const w=await rpc('submit_play',{p_game:g.id,p_player:store.me,p_day:g.day||DAY,p_picks:g.picks});if(okStats(w)&&(g.day||DAY)===DAY)WORLD=w}catch(e){if(e.status!==400&&e.status!==422)break}store.pend.shift();keep()}})().finally(()=>sending=null))}
const beat=(sc,round)=>{let lo=0,eq=0,n=0;for(const[x,c]of crowd(round)){n+=c;if(x<sc)lo+=c;else if(x===sc)eq+=c}return n?Math.max(1,Math.min(99,Math.round((lo+eq/2)/n*100))):50};

/* Autocorrect. DICT is every answer in the game plus everyday words, so a real wrong answer stays wrong
   and a suggestion isn't a giveaway. Returns the corrected text, or the text unchanged. */
const WORDS=`titan callisto europa phobos styx acheron rembrandt vermeer einstein newton hopper babbage superior tanganyika victoria nero augustus romeo elba corsica cleopatra ramses tutankhamun singularity nepal bhutan sasuke kakashi sakura goku vegeta zoro nami ichigo bleach squirtle bulbasaur raichu mew eevee geodude charizard nyan doge jason freddy michael myers leatherface ghostface spock picard kirk nimoy tupac biggie nas lil wayne future travis scott popeyes subway mcdonalds taco bell kraken loch ness brachiosaurus ankylosaurus luke leia yoda chewbacca hoth naboo endor alderaan boba fett asia skechers fila risk clue scrabble sorry stone cold triple h batista edge jericho mars twix snickers aero starburst nerds taffy tiger shark bull shark mako china north korea westlife hanson five kraken parrot shark whale kidd bass trout pike perch walleye muskrat poodle beagle pug boxer terrier jafar hades gaston hook casino heat sopranos new york apple lemon lime zune blackberry nokia paris limewire kazaa bachelor big brother khloe kourtney kim kendall kylie mile file bike mike wine line nine fine pump food word fort bars cars mark irish nail rain hair tail cake lake snake sale prize price bride green heat earth chin kings rings later metal ground round found rubber reply wood tarzan antonym homonym acronym copper silver gold iron lead zinc tin helium hydrogen oxygen nitrogen carbon volt watt amp joule newton proton neutron electron atom cell jupiter saturn uranus neptune pluto earth moon sun andromeda apollo explorer buzz aldrin toronto vancouver calgary ottawa halifax winnipeg edmonton ontario alberta manitoba nova scotia new brunswick yukon spain portugal greece germany austria australia russia china india japan korea mexico brazil peru chile cuba canada england scotland ireland wales monaco malta switzerland bhutan tibet amazon congo danube london paris berlin rome madrid new york chicago boston detroit denver seattle philadelphia utah texas wyoming nevada arizona kansas epee foil rapier french open us open tennis hockey soccer eagle bogey par albatross touchdown tyson foreman frazier halladay buzz jesse rex scorsese lucas cameron nolan kubrick tarantino guitar violin drums organ harp flute beatles abba kiss drake kanye jay nas snoop bach mozart beethoven handel chopin haydn cobain novoselic homer bart marge pearl saul jesse pinkman central tiger lion leopard horse eagle emu penguin albatross pack herd flock hedgehog echidna wario toad yoshi peach roblox fortnite tetris halo doom quake portal silent hill link lincoln jefferson adams franklin nefertiti isis troy athens sparta donuts toonie nickel dime best burger king wendys wayfair adidas reebok converse vans goodyear bridgestone pirelli lung liver kidney brain muscle pupil retina cornea femur tibia scapula sternum patrick squidward pluto goofy sylvester garfield disney pixar toei montana ramen tempura kimbap bibimbap risotto gazpacho naan pita roti consonants letters rhyme claustrophobia agoraphobia palindrome accent metropolis asgard genosha vibranium steel silver hammer stormbreaker durmstrang poirot watson marple bilbo samwise gandalf huxley bradbury hemingway nemo hook toyota honda mazda dodge chevy bmw mercedes ferrari maserati fiat saab shorts khakis nike vans gucci chanel tweed flannel cotton nylon polyester easter christmas thanksgiving candle dreidel holi eid cinco de mayo burns night wide world twitter facebook tumblr quora poodle corgi husky akita tiktok snapchat program page peso euro dollar franc won yuan ruble krona dinar cloud snow sleet core cumulus cirrus stratus richter saffir beaufort celsius vodka whisky gin brandy vermouth soju shochu cherry blackberry poseidon hades ares apollo athena hera siren unicorn centaur cyclops satyr hydra mega bloks duplo max kirby lincoln logs uno yoyo furby bop it`.split(' ');
const osa=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:99):j}return d[a.length][b.length]};
/* close to an answer but wrong: these must never be corrected into it */
const NEAR='henry vii|henry vi|henry v|henry iv|louis xvi|louis xv|louis xiii|mauna loa|bucharest|triton|mario|monkey|tahiti|haiti|ipad|ipod|bluebeard|great white shark|white shark|hurling|curling|switch|twitch|rice|mice|venice|venus|ronaldinho|spin|creep|park|hansel|gretel'.split('|');
let DICT=null;const dict=()=>{if(!DICT){DICT=new Map();for(const w of [...WORDS,...NEAR])DICT.set(w,w);for(const w of EXTRA)if(!/^\d/.test(w))DICT.set(norm(w),w);for(const q of [...ALL.flatMap(c=>c.q),...Object.values(FINALS)])for(const a of q.a)if(!/^\d/.test(a))DICT.set(norm(a),norm(a)===norm(q.a[0])?q.a[0].replace(/^The /,''):a)}return DICT};
const sound=w=>w.replace(/ph/g,'f').replace(/ck|qu|q/g,'k').replace(/c(?=[eiy])/g,'s').replace(/c/g,'k').replace(/x/g,'ks').replace(/z/g,'s').replace(/^[aeiou]+/,'0').replace(/[aeiouyhw ]/g,'').replace(/(.)\1+/g,'$1');
function fix(raw,buzzer,want=[]){if(right(raw,want))return raw;/* already right, leave it alone */const ok=new Set(want.map(a=>single(norm(a)))),win=l=>l.length===1?l[0]:l.find(v=>ok.has(single(norm(v))));const g=norm(raw);if(g.length<3||/^\d/.test(g))return raw;const d=dict();if(d.has(g))return raw;const z=g.replace(/ /g,'');for(const k of d.keys())if(k.replace(/ /g,'')===z)return d.get(k);
const L=g.length;if(buzzer&&L>=4){const m=[...new Set([...d].filter(([k])=>k.startsWith(g)&&L>=k.length*.55).map(x=>x[1]))];if(m.length===1)return m[0]}
const max=L<4?0:L<6?1:L<9?2:3;let best=[],bs=9;
for(const[k,v]of d){if(Math.abs(k.length-L)>max||k.length<4)continue;const s=osa(g,k);if(s>max||s>1&&k[0]!==g[0])continue;if(s<bs){bs=s;best=[v]}else if(s===bs&&!best.includes(v))best.push(v)}
if(win(best))return win(best);
/* Nothing close by letters, so try by sound: tekila, lunie, criptonite */
if(L>=5){const h=sound(g);best=[];bs=L/2+.1;for(const[k,v]of d){if(k.length<4||sound(k)!==h)continue;const s=osa(g,k);if(s<bs){bs=s;best=[v]}else if(s===bs&&!best.includes(v))best.push(v)}if(win(best))return win(best)}
return raw}

/* G: cats[5 category ids], picks[{c,t,g,ok}], world[score after each question], phase board|wager|clue|res|end */
let G=null,tick=0;
const worth=p=>p.f!=null?p.bet:V[p.t],
/* a wrong answer pays nothing and costs nothing. Only the bet on the last question can be lost. */
paid=p=>p.ok==null?0:p.ok?worth(p):p.f!=null?-worth(p):0,score=()=>G.picks.reduce((s,p)=>s+paid(p),0),item=p=>p.f!=null?FINALS[p.f]:CATS[p.c].q[p.t];
const NUMS='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),digits=s=>{const i=NUMS.indexOf(s);return i<0?s:String(i)};
const norm=s=>digits(s.toLowerCase().normalize('NFD').replace(/-/g,' ').replace(/[^a-z0-9 ]/g,'').replace(/^(what|who|where) (is|are|was|were) /,'').replace(/^(the|a|an) /,'').replace(/ +/g,' ').trim());
/* one or many counts the same: bugle for Bugles, strawberries for Strawberry */
const single=s=>s.split(' ').map(w=>w.length<4||/(ss|us|is)$/.test(w)?w:w.replace(/ies$/,'y').replace(/(ch|sh|x|ss|o)es$/,'$1').replace(/s$/,'')).join('');
const right=(g,as)=>{g=norm(g);return !!g&&as.some(a=>{a=norm(a);return g.replace(/ /g,'')===a.replace(/ /g,'')||single(g)===single(a)})};
let starting=false;
async function start(){if(starting)return;SND.play('btn');starting=true;if(DAY!==today())try{await loadDay()}catch(e){}starting=false;if(store.played>=PERDAY||!BOARD.length){G=null;render();return}
const[cats,final]=TEST?randomBoard():[BOARD,LAST];G={day:DAY,cats,picks:[],phase:'board',final,world:rival()};store.played++;loadWorld();save();render();SND.play('deal')}
/* ---- sound: everything is synthesized here, no audio files ---- */
const SND=(()=>{let A=null,out=null,nb=null,cp=null,verb=null,ir=null,on=true;try{on=localStorage.getItem('globeardy.mute')!=='1'}catch(e){}
const setup=c=>{A=c;cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;const lg=c.createGain(),ws=c.createWaveShaper(),cv=new Float32Array(2049);lg.gain.value=1/3;for(let i=0;i<2049;i++)cv[i]=Math.tanh((i/1024-1)*3)*.95;ws.curve=cv;cp.connect(lg);lg.connect(ws);ws.connect(c.destination);ir=c.createBuffer(2,c.sampleRate*3.2,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.6)}bus();nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
const bus=()=>{out=A.createGain();out.gain.value=1.5;out.connect(cp);verb=A.createConvolver();verb.buffer=ir;const w=A.createGain();w.gain.value=.55;verb.connect(w);w.connect(out)};
const env=(g,t,d,v,a)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
const tone=(f,at,d,o={})=>{const t=A.currentTime+at,s=A.createOscillator(),g=A.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);env(g,t,d,o.v||.2,o.a||.004);s.connect(g);g.connect(out);if(o.rv)g.connect(verb);s.start(t);s.stop(t+d+.02)};
const hiss=(at,d,o={})=>{const t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||.8;env(g,t,d,o.v||.2,o.a||.01);s.connect(f);f.connect(g);g.connect(out);if(o.rv)g.connect(verb);s.start(t,Math.random());s.stop(t+d+.02)};
const coin=(at,v=.12,p=1)=>{tone(1976*p,at,.09,{type:'square',v:v*.5});tone(2637*p,at+.06,.38,{type:'square',v:v*.5});tone(5274*p,at+.06,.2,{v:v*.4})},rnd=(a,b)=>a+Math.random()*(b-a);
const chord=(fs,at,d,v,type='triangle')=>fs.forEach(f=>tone(f,at,d,{type,v,a:.01})),till=at=>{hiss(at,.05,{f:3500,v:.3});hiss(at+.09,.06,{f:2400,v:.3});tone(2093,at+.16,.9,{v:.16});tone(3136,at+.16,.9,{v:.12});tone(4186,at+.18,.7,{v:.07})};
const K={
key(){hiss(0,.035,{f:rnd(2300,3000),v:.5,q:1.2});tone(rnd(300,340),0,.05,{v:.14})},
del(){tone(260,0,.06,{to:170,v:.13,type:'triangle'})},
fix(){tone(880,0,.08,{v:.12});tone(1320,.06,.14,{v:.12})},
btn(){tone(330,0,.09,{to:520,type:'triangle',v:.22})},
deal(){for(let i=0;i<9;i++)hiss(i*.028,.05,{f:900+i*170,v:.12,q:2})},
pick(t){const f=[294,370,440,554,659][t];tone(f,0,.13,{type:'triangle',v:.26});tone(f*1.5,.07,.24,{type:'triangle',v:.2});if(t===4)tone(82,0,.6,{to:55,v:.35})},
tick(n){tone(n<=3?1240:930,0,.06,{type:'square',v:n<=3?.13:.08});if(n<=3)tone(1240,.13,.05,{type:'square',v:.08})},
soft(){hiss(0,.03,{f:1700,v:.35,q:3})},
buzz(){tone(155,0,.55,{type:'sawtooth',v:.16});tone(147,0,.55,{type:'square',v:.1})},
win(t){if(t===0){coin(.1,.11,.8);coin(.75,.08,.72);tone(392,1.15,.28,{type:'triangle',v:.1,to:370});return}
till(0);const n=[0,7,16,24,44][t],s=[0,.9,1.3,1.8,3.2][t];for(let i=0;i<n;i++)coin(.15+rnd(0,s),rnd(.03,.09),rnd(.85,1.25));
const m=[523,659,784,1047,1319,1568];for(let i=0;i<t+2;i++)tone(m[i],.1+i*.09,.35,{type:'triangle',v:.17});if(t>2)chord([523,659,784,1047],.1+(t+2)*.09,1.1,.1);if(t>1)for(let i=0;i<t*4;i++)hiss(.2+i*.13,.12,{f:rnd(2500,5000),v:.05});if(t===4){till(.75);till(1.5);chord([698,880,1047,1397],1.3,.5,.09);chord([784,988,1175,1568],1.75,1.5,.1)}},
lose(t){const f=[[311,294],[311,294,277],[311,294,277],[294,277,262,247],[294,277,262,233]][t];f.forEach((x,i)=>{const l=i===f.length-1;tone(x,i*.27,l?.95:.25,{type:'sawtooth',v:.13,to:l?x*.86:x*.985,a:.02});tone(x/2,i*.27,l?.95:.25,{type:'triangle',v:.12,to:l?x*.43:x*.49,a:.02})});
const s=[.7,1.1,1.8,2.4,3.4][t],v=[.05,.08,.14,.2,.28][t];hiss(0,s,{type:'lowpass',f:500,to:260,v,a:.12});hiss(0,.5,{f:300,to:1500,v:v*.8,a:.1});for(let i=0;i<8+t*16;i++)hiss(rnd(.05,s),rnd(.012,.035),{f:rnd(1200,4500),v:rnd(.06,.1+t*.06),q:3});if(t>2)tone(75,0,.7,{to:34,v:.5})},
fly(d,ok){d/=1000;hiss(.35,d,{f:ok?280:900,to:ok?1100:240,v:.13,a:d*.35,q:.7});tone(ok?92:150,.35,d,{type:'sawtooth',to:ok?165:70,v:.055,a:d*.3});if(ok){tone(784,.35+d,.14,{v:.12});tone(1047,.45+d,.3,{v:.12})}else for(let i=0;i<Math.min(9,d*3.5);i++)hiss(.45+i*.28,.07,{type:'lowpass',f:420,v:.28})},
final(){tone(523,0,.13,{type:'triangle',v:.2});tone(784,.14,.26,{type:'triangle',v:.2})},
bet(p){tone(220*Math.pow(2,p*2),0,.07,{type:'triangle',v:.2})},
lock(all){tone(110,0,.3,{to:52,v:.5});hiss(0,.09,{f:1500,v:.3});if(all){coin(.08,.1);tone(82,.3,.9,{type:'sawtooth',to:78,v:.1})}},
rocket(){const L=1.7,pad=(fs,at,d,v,a=.8)=>fs.forEach(f=>{tone(f,at,d,{type:'sawtooth',v:v*.5,a,rv:1});tone(f*1.004,at,d,{type:'triangle',v,a,rv:1})});
for(let i=0;i<14;i++)tone(330*Math.pow(1.09,i),.1+i*.055,.16,{type:'triangle',v:.13,rv:1});tone(1760,.95,1.1,{v:.12,rv:1});
hiss(1.15,.6,{f:300,to:2600,v:.3,a:.5});tone(90,L,1.4,{to:28,v:.7});hiss(L,4.4,{type:'lowpass',f:220,to:900,v:.6,a:.15});tone(44,L,5.2,{to:88,type:'sawtooth',v:.2,a:.3});
pad([131,196,262,330],L+.9,2.3,.07);pad([147,220,294,370],L+2.9,2.1,.07);pad([165,247,330,415],L+4.7,2.6,.08);
[3.9,5.2,6.5,7.2].forEach((t,i)=>{hiss(L+t-.7,1.3,{f:240,to:1500-i*220,v:.36+i*.05,a:.7,rv:1});tone(150-i*22,L+t-.2,.8,{to:48,v:.25,a:.2})});
hiss(L+7.3,2.1,{f:300,to:7000,v:.5,a:1.9});tone(80,L+7.3,2.1,{to:950,type:'sawtooth',v:.16,a:1.9});for(let i=0;i<22;i++)tone(440+i*55,L+7.5+i*.085,.07,{type:'square',v:.02+i*.0022});
tone(75,L+9.4,2.2,{to:24,v:.75,rv:1});hiss(L+9.4,1.8,{type:'lowpass',f:2600,to:120,v:.5,a:.004,rv:1});
pad([131,196,294,392],L+9.6,2.4,.05);pad([147,220,330,440],L+11.8,2.3,.06);const ar=[784,988,1175,1480,1568,1976,2349,2960];for(let i=0;i<26;i++)tone(ar[i%8]*(i>17?1.0595:1),L+9.9+i*.155,.5,{v:.035+i*.0022,rv:1});hiss(L+12.7,1.3,{type:'highpass',f:2500,to:8000,v:.22,a:1.2});
const H=L+14;tone(98,H,3,{to:24,v:.95,rv:1});tone(55,H,1.4,{type:'square',to:28,v:.25});hiss(H,2.8,{type:'lowpass',f:5200,to:120,v:.75,a:.004,rv:1});hiss(H,3.2,{type:'highpass',f:6000,v:.13,a:.01,rv:1});
pad([131,196,262,330,392,523],H+.05,5.2,.1,.05);[1047,1319,1568,2093,2637,3136].forEach((f,i)=>{tone(f,H+.1+i*.07,3.2,{v:.09,rv:1});tone(f*2.76,H+.1+i*.07,1.2,{v:.02,rv:1})});
[[523,0],[523,.32],[523,.48],[784,.64],[1047,1.12],[988,1.6],[1047,1.76],[1319,2.08]].forEach(([f,t],i)=>{const d=i===7?2.6:.34;tone(f,H+.7+t,d,{type:'sawtooth',v:.09,a:.02,rv:1});tone(f/2,H+.7+t,d,{type:'triangle',v:.13,a:.02,rv:1})});for(let i=0;i<34;i++)coin(H+1.4+rnd(0,3.4),rnd(.03,.07),rnd(.8,1.3))},
end(b){const up=b>=50,n=b>=95?6:b>=75?5:b>=50?4:3,m=up?[392,523,659,784,1047,1319]:[392,349,294];for(let i=0;i<n;i++)tone(m[i],i*.11,i===n-1?.9:.2,{type:'triangle',v:.2});if(b>=75)chord([523,659,784],n*.11,1.2,.09);if(b>=95)for(let i=0;i<10;i++)coin(.8+i*.09,.05,rnd(.9,1.3))},
boost(d,m){d/=1000;const L=.35,a=m?d*.62:d,b=L+d*.74;tone(90,0,.35,{to:40,v:.5});hiss(0,.4,{f:500,to:3000,v:.3,a:.3});tone(784,.02,.12,{type:'triangle',v:.2});tone(1175,.1,.3,{type:'triangle',v:.2,rv:1});
hiss(L,a,{f:350,to:4200,v:.34,a:a*.7});tone(70,L,a,{to:300,type:'sawtooth',v:.13,a:a*.5});tone(140,L,a,{to:620,type:'triangle',v:.1,a:a*.6});const sc=[523,587,659,784,880,1047];for(let i=0;i<6;i++)tone(sc[i],L+a*(.3+i*.115),.16,{type:'triangle',v:.13,rv:1});
if(m){tone(1047,b-.32,.2,{type:'square',v:.07});tone(1397,b-.2,.3,{type:'square',v:.08,rv:1});tone(110,b,.7,{to:38,v:.6});hiss(b,d*.26,{f:900,to:7000,v:.45,a:.05});[1175,1319,1568,1760,2093].forEach((f,i)=>tone(f,b+i*.07,.22,{type:'triangle',v:.13,rv:1}))}
const e=L+d;tone(120,e,1.1,{to:30,v:.7,rv:1});hiss(e,1,{type:'lowpass',f:3500,to:150,v:.45,a:.004,rv:1})},
badge(t){const m=[392,523,659,784,1047,1319,1568,2093],n=t+3;for(let i=0;i<n;i++)tone(m[i],i*.085,.32,{type:'triangle',v:.2,rv:t>1});const e=n*.085;tone(m[n-1],e,1+t*.25,{type:'triangle',v:.2,rv:1});if(t>1)[523,659,784].forEach(f=>tone(f,e,1.1+t*.3,{type:'sawtooth',v:.05,a:.03,rv:1}));if(t>2){hiss(0,e,{f:500,to:6000,v:.2,a:e*.9});for(let i=0;i<t*4;i++)coin(e+i*.07,.05,rnd(.9,1.4))}if(t>3)tone(82,e,1.6,{to:40,v:.5,rv:1})},
copy(){coin(0,.1)},toggle(){tone(660,0,.12,{v:.18});tone(990,.08,.2,{v:.18})}};
const play=(k,...a)=>{if(!on||!A)return;try{K[k](...a)}catch(e){}};
const unlock=()=>{if(!on)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!A)try{setup(new C())}catch(e){return}if(A.state!=='running')A.resume?.().catch(()=>{})};
for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,unlock,true);document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():on&&A.resume()});
return{play,setup,K,hush(){if(A&&out){const o=out;o.gain.setTargetAtTime(0,A.currentTime,.08);setTimeout(()=>o.disconnect(),700);bus()}},isOn:()=>on,toggle(){on=!on;try{localStorage.setItem('globeardy.mute',on?'0':'1')}catch(e){}if(on){unlock();play('toggle')}else if(A)A.suspend();document.querySelectorAll('[data-mute]').forEach(b=>b.outerHTML=muteBtn())}}})();
const muteBtn=()=>`<button class="mute" data-mute aria-label="${SND.isOn()?'Turn sound off':'Turn sound on'}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${SND.isOn()?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg></button>`;
/* The plane follows the score. Positions run from 0 at the South Pole to 5000 at the North Pole: see route(). rf and rt are the
   same for the world's plane, or null when there isn't one. */
const FLIGHT=window.FLIGHT={rf:null,rt:null,from:0,to:0,t0:0,dur:1,win:0,idle:0,big:false,mid:0,ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},x(n){return Math.max(0,Math.min(1,(n-this.t0)/this.dur))},
k(n){return this.ease(this.x(n))},boost(n){const x=this.x(n);return this.big&&this.t0&&x<1?Math.min(1,(n-this.t0+350)/450):0},at(n){return this.from+(this.to-this.from)*this.k(n)},rival(n){return this.rt==null?null:this.rf+(this.rt-this.rf)*(this.t0?this.ease(this.x(n)):1)},busy(n){return n>=this.t0&&n<this.t0+this.dur},
crash:false,set(v,c){this.from=this.to=v;this.t0=0;this.dur=1;this.crash=!!c;this.big=false;this.mid=0},fly(a,b,c,big,mid){this.big=!!big;this.mid=big&&mid||0;this.from=a;this.to=b;this.crash=!!c;this.t0=performance.now()+350;this.dur=calm?1:big?(mid?4000:3300):Math.min(5200,(c?1900:900)+Math.abs(b-a)*1.7)}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* The trip: South Pole to North Pole. The big stops are the badges, five stops apart. All five rounds right is $3,000, the North
   Pole. Going past it takes a perfect game: five right, then everything on the final question.
   Moving a stop means changing its spot on the globe too: see ROUTE in world.js. */
const STOPS=['the South Pole','Argentina','Chile','Buenos Aires','Uruguay','Rio de Janeiro','Recife','the Atlantic','Ghana','the Sahara','the Pyramids','Petra','Dubai','Mumbai','the Taj Mahal','Mount Everest','Thailand','Vietnam','Hong Kong','the Great Wall','Tokyo','Hokkaido','Kamchatka','Alaska','the Arctic Ocean','the North Pole'];
const TIERS=window.TIERS=[{at:200,r:'Common',n:'Argentina',c:'#7f9aa5'},{at:800,r:'Uncommon',n:'Rio de Janeiro',c:'#1f9d5c'},{at:1400,r:'Rare',n:'The Pyramids',c:'#1f7ae0'},{at:2000,r:'Epic',n:'Mount Everest',c:'#8a3ffc'},{at:2600,r:'Legendary',n:'Tokyo',c:'#e67700'},{at:3000,r:'Mythic',n:'The North Pole',c:'#d4184a'}].map((t,i)=>Object.assign(t,{u:i||.2}));/* u: how far along the route, 0 to 5 */
const SPACE={r:'Perfect game',n:'The galaxy',c:'#ffb31a'},tierOf=s=>TIERS.filter(t=>s>=t.at).pop(),nextTier=s=>TIERS.find(t=>s<t.at);
/* score to place on the route: straight lines between the badges, so a badge's city is only named once it's earned */
const route=s=>{if(s>=TIERS[5].at)return 5000;let a=0,u=0;for(const t of TIERS){if(s<t.at)return(u+(t.u-u)*Math.max(0,s-a)/(t.at-a))*1000;a=t.at;u=t.u}return 5000};
const stop=v=>STOPS[Math.max(0,Math.min(25,Math.floor(v/200+1e-6)))],where=s=>stop(route(s));
const track=s=>`<div class="track" aria-hidden="true">${TIERS.map((t,i)=>{const a=i?TIERS[i-1].at:0;return `<i style="--c:${t.c};--f:${Math.max(0,Math.min(100,(s-a)/(t.at-a)*100))}%"></i>`}).join('')}</div>`;
/* the highest the score got, after n questions. A badge counts once you reach it, even if you drop back later. */
const peak=(n=G.picks.length)=>{let t=0,m=0;for(const p of G.picks.slice(0,n)){t+=paid(p);m=Math.max(m,t)}return m};
const perfect=()=>G.picks.length===TOTAL&&G.picks.every(p=>p.ok)&&score()===4000;
const MAXBET=1000;/* the last bet. setup.sql has the same limit */
const FINAL='Final question',pos=()=>route(score()),heat=b=>b>=800?4:b>=600?3:b>=400?2:b>=200?1:0;
let hold=0,shown='';const locked=()=>performance.now()<hold;
function render(){clearInterval(tick);const n=G?G.picks.filter(p=>p.ok!=null).length:0;if(!FLIGHT.t0||performance.now()>=FLIGHT.t0+FLIGHT.dur)FLIGHT.rf=FLIGHT.rt=G&&G.world?route(n?G.world[n-1]:0):null;const k=G?G.phase+G.picks.length:view;if(k!==shown){shown=k;hold=performance.now()+(G?.phase==='res'?600:350)}document.body.className=FLIGHT.win?document.body.className:'';app.className=G?G.phase:view;scrollTo(0,0);G?({board,wager,clue,res,end})[G.phase]():view==='stats'?stats():home()}
const top_=()=>{const n=G.picks.filter(x=>x.ok!=null).length;return `<div class="bar"><div class="dots" aria-label="${n} of ${TOTAL} questions played">${Array.from({length:TOTAL},(_,i)=>{const p=G.picks[i];return `<i class="${i===ROUNDS?'fin ':''}${p&&p.ok!=null?(p.ok?'y':'n'):i===n?'now':''}"></i>`}).join('')}</div>${homeBtn}${muteBtn()}<b id="tot">${fmt(score())}</b></div>`};
const homeBtn='<button class="mute" data-home aria-label="Home"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/></svg></button>';
/* Browsers keep old copies of the site's files for ten minutes. On the home screen, compare the copies in use with the ones
   on the server, and reload if anything changed. */
let checking=false,checked=0;
async function freshSite(){if(checking||G||window.GLOBEARDY?.testMode||Date.now()-checked<3e4)return;checking=true;checked=Date.now();try{const had=+sessionStorage.getItem('globeardy.reload')||0;
const get=(f,cache)=>fetch(f,{cache}).then(r=>r.ok?r.text():Promise.reject(r.status));
const news=await Promise.all(['./',...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(u=>!/^http/.test(u))].map(async f=>{const old=await get(f,'force-cache');return old!==await get(f,'no-cache')}));
if(news.some(Boolean)&&!G&&!$('#tp')&&Date.now()-had>6e4){sessionStorage.setItem('globeardy.reload',Date.now());location.reload()}}catch(e){}checking=false}
/* past midnight: load the new day wherever the player is, as long as they aren't mid-game */
const freshDay=()=>{if(DAY!==today()&&!G)loadDay().then(()=>{if(!G)render();loadWorld()}).catch(()=>{})};document.addEventListener('visibilitychange',()=>{if(!document.hidden){freshDay();freshSite()}});
function tester(){if(window.GLOBEARDY?.testMode)return;const d=document.createElement('div');d.className='tester';app.append(d);
if(TEST){d.innerHTML='<button class="alt">Leave test mode</button>';d.firstChild.onclick=()=>{flag(false);history.replaceState(null,'',location.pathname+location.search);location.reload()};return}
d.innerHTML='<button class="alt">Tester password</button>';d.firstChild.onclick=()=>{d.innerHTML='<form><input id="tp" type="password" aria-label="Tester password" autocomplete="off" autocapitalize="none" placeholder="Password"><button class="big">Go</button></form><p class="small mid" role="status"></p>';$('#tp').focus();
d.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode($('#tp').value.trim().toLowerCase()));if([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===TESTER){flag(true);location.reload()}else d.querySelector('p').textContent='Wrong password'}}}
/* tap to skip ahead */
addEventListener('pointerdown',()=>{if(document.body.classList.contains('boost')&&FLIGHT.x(performance.now())>.12&&FLIGHT.x(performance.now())<1){SND.hush();FLIGHT.t0=performance.now()-FLIGHT.dur}});
addEventListener('online',()=>sendGames());
addEventListener('hashchange',()=>{if(location.hash==='#test'&&!TEST)location.reload();else if(!G)render()});
const streak=()=>{const by=new Set([...store.days,...store.hist.map(x=>x.d)]);let n=0,k=by.has(DAY)?DAY:dayBefore(DAY);while(by.has(k)){n++;k=dayBefore(k)}return n};
function home(){freshDay();freshSite();FLIGHT.win=0;FLIGHT.idle=1;FLIGHT.set(0);const g=store.game,going=g&&g.phase!=='end',done=!TEST&&!going&&store.played>=PERDAY,run=streak();
app.innerHTML=`${LOGO}<p class="mid sub">Global trivia against the world</p><div class="win" data-pad="24">${muteBtn().replace('class="mute"','class="mute" style="top:0;right:-8px"')}</div>
<p class="mid lead">${done?`New questions in ${untilNew()}`:'How far can you make it?'}</p>
${going?'<button class="big" id="cont">Keep playing</button>':done?(g?'<button class="big" id="cont">See your result</button>':'<div class="big done">Done for today</div>'):'<button class="big" id="go">Play</button>'}<button class="alt" id="st">Your stats</button>${run?`<p class="mid lead">${run} day streak</p>`:''}${TEST?'<p class="mid small">Test mode. Unlimited games on random boards. Nothing is saved.</p>':''}${CFG.showEndingButton?'<button class="alt" id="peek">Watch the perfect ending</button>':''}`;tester();if($('#go'))$('#go').onclick=start;$('#st').onclick=()=>{SND.play('btn');view='stats';render()};tick=setInterval(freshDay,2e4);
if($('#peek'))$('#peek').onclick=demo;if($('#cont'))$('#cont').onclick=()=>{if(store.game?.day!==today()){freshDay();return}G=store.game;SND.play('btn');render()}}
/* Plays the perfect ending without a perfect game. Turn the button on or off in config.js, or open the site with #ending on the end of the address. */
/* Your own history, kept on this device. The world ranking wipes daily, this doesn't. */
let view='home';
function stats(){FLIGHT.win=0;const H=store.hist,by={};for(const x of H)(by[x.d]=by[x.d]||[]).push(x);const days=Object.keys(by).sort().reverse(),T=x=>x.pf?SPACE:tierOf(x.hi),name=d=>d===DAY?'Today':new Date(d+'T12:00').toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'});
const run=streak();
const top=x=>x.hi,best=H.reduce((a,x)=>!a||x.pf>a.pf||x.pf===a.pf&&top(x)>top(a)?x:a,null),right=H.reduce((a,x)=>a+x.ok,0);
const row=x=>{const t=T(x);return `<div class="srow" style="--c:${t?t.c:'#5d7580'}"><span class="chip">${t?t.r:'No badge'}</span><b>${fmt(x.s)}</b><span class="small">${x.ok} of 6 right${x.w==null||x.w===x.s?'':`<br>${x.s>x.w?'Beat the world':'The world won'}`}</span></div>`};
app.innerHTML=`<div class="bar">${LOGO}${homeBtn}${muteBtn()}</div><h2>Today</h2>${by[DAY]?by[DAY].map(row).join(''):'<p>Nothing yet. Go play.</p>'}<p class="small">New questions in ${untilNew()}.</p>
${H.length?`<h2>All time</h2><div class="nums"><div><b>${H.length}</b>${H.length===1?'game':'games'}</div><div><b>${run}</b>day streak</div><div><b>${Math.round(right/H.length/6*100)}%</b>right</div></div><p>Best trip: <strong>${T(best)?T(best).n:'the South Pole'}</strong>, ${fmt(top(best))}</p>
<h2>Badges</h2><div class="badges">${[...TIERS,SPACE].map(t=>{const n=H.filter(x=>T(x)===t).length;return `<div class="${n?'':'off'}" style="--c:${t.c}"><b>${n}</b><span>${t.r}<br><small>${t.n}</small></span></div>`}).join('')}</div>
${days.filter(d=>d!==DAY).length?`<h2>Past days</h2>${days.filter(d=>d!==DAY).slice(0,30).map(d=>`<h3>${name(d)}</h3>${by[d].map(row).join('')}`).join('')}`:''}`:''}<p class="small">Saved on this device only.</p>`}
function demo(){const spare=ALL.filter(c=>c.id.startsWith('backup')).slice(0,5).map(c=>c.id);/* never today's questions */G={demo:1,day:DAY,old:3000,cats:spare,world:null,picks:[...spare.map((c,t)=>({c,t,ok:true,g:'x',raw:'x'})),{f:'backup:0',bet:1000,t:4,ok:true,g:'x',raw:'x'}],phase:'res'};FLIGHT.idle=0;FLIGHT.fly(4000,5000);render();SND.play('win',4);SND.play('fly',FLIGHT.dur,true);money(true,4)}
/* One category a round. Pick how much it's worth to you: each amount works once a game. */
/* five new categories every round. Pick one, then an amount that's left. */
function board(){FLIGHT.idle=0;const r=G.picks.length,of=c=>G.picks.find(p=>p.c===c),used=t=>G.picks.find(p=>p.t===t),left=(G.cats.length>ROUNDS?G.cats.slice(r*5,r*5+5):G.cats).filter(c=>!of(c));if(!left.includes(G.sel))G.sel=left.length===1?left[0]:null;if(!FLIGHT.busy(performance.now()))FLIGHT.set(pos());
app.innerHTML=top_()+`<div class="win"></div><div class="sheet dark choose"><div class="shead"><span id="ask"></span>${G.world&&r?`<span>The world has ${fmt(G.world[r-1])}</span>`:''}</div>
<div class="cats">${left.map((c,i)=>`<button class="catb" data-c="${i}" style="animation-delay:${120+i*50}ms"><span>${esc(CATS[c].n)}</span></button>`).join('')}</div>
<div class="tiles">${V.map((v,t)=>{const u=used(t);return u?`<div class="tile gone ${u.ok?'y':'n'}" aria-label="${fmt(v)}, already used">${fmt(v)}</div>`:`<button class="tile t${t}" data-t="${t}">${fmt(v)}</button>`}).join('')}</div></div>`;
const show=()=>{const on=G.sel!=null;$('#ask').textContent=on?'Pick an amount':'Pick a category';app.querySelectorAll('[data-c]').forEach(b=>{const y=left[b.dataset.c]===G.sel;b.classList.toggle('sel',y);b.setAttribute('aria-pressed',y)});$('.tiles').classList.toggle('wait',!on);app.querySelectorAll('[data-t]').forEach(b=>b.disabled=!on)};show();
app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{G.sel=left[b.dataset.c];SND.play('btn');save();show()});
app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=+b.dataset.t,c=G.sel;if(c==null)return;G.sel=null;G.picks.push({c,t,g:'',ok:null});SND.play('pick',t);G.t0=Date.now();G.typed='';G.phase='clue';save();render()})}
/* The last question. The game picks the category, you pick how much to risk before you see it. */
function wager(){FLIGHT.idle=0;const sc=score(),m=Math.min(sc,MAXBET),f=FINALS[G.final],broke=sc<=0;if(!FLIGHT.busy(performance.now()))FLIGHT.set(pos());G.bet=Math.min(m,G.bet??Math.round(m/200)*100);
app.innerHTML=top_()+`<div class="win"></div><div class="sheet dark wag"><h2 class="mid">${FINAL}</h2><div class="fcat">${esc(f.n)}</div>${broke?'<p class="mid">You have $0, so there\'s no bet this time.</p><button class="big" id="lock">Answer it</button></div>':`
<p class="mid">How much will you bet?</p><div class="betv" id="bv" aria-live="polite"></div><input type="range" id="bet" min="0" max="${m}" step="100" value="${G.bet}" aria-label="Your bet">
<div class="odds"><div class="y">Right, you end with<b id="oy"></b></div><div class="n">Wrong, you end with<b id="on"></b></div></div><button class="big" id="lock"></button></div>`}`;
const go=(bet,o)=>{SND.play('lock',!broke&&bet===m);G.picks.push(Object.assign({f:G.final,bet,t:heat(bet),g:'',ok:null},o));G.t0=Date.now();G.typed='';G.phase='clue';save();render()};
if(broke){$('#lock').onclick=()=>go(0,{rescue:1});return}
const up=()=>{$('#bv').textContent=fmt(G.bet);$('#oy').textContent=fmt(sc+G.bet);$('#on').textContent=fmt(sc-G.bet);$('#bet').style.setProperty('--p',G.bet/m*100+'%');$('#lock').textContent=G.bet?'Bet':'Play without a bet';save()};
$('#bet').oninput=e=>{G.bet=+e.target.value;up();SND.play('bet',G.bet/m)};up();
$('#lock').onclick=()=>go(G.bet)}
let lastT=0;
function clue(){lastT=0;FLIGHT.idle=0;const p=G.picks.at(-1),it=item(p),num=/^\d+$/.test(it.a[0]);if(!FLIGHT.busy(performance.now()))FLIGHT.set(pos());
const k=c=>`<button data-k="${c}">${c}</button>`,row=s=>`<div class="row">${[...s].map(k).join('')}`;
app.innerHTML=top_()+`<div class="win"></div><div class="sheet ask ${p.f!=null?'fin':'t'+p.t}"><div id="time"><i></i></div><div class="q"><p>${label(p)}</p><h2>${esc(it.c)}</h2></div><div class="mini"><div id="sug"></div><div id="sec" role="timer"></div></div><div id="ans" aria-live="off"></div><div class="keys${num?' pad':''}">${num?row('123')+'</div>'+row('456')+'</div>'+row('789')+'</div><div class="row"><button class="w" data-k="del">Del</button>'+k('0')+'<button class="w go" data-k="enter">Enter</button></div>'
:row('QWERTYUIOP')+'</div>'+row('ASDFGHJKL')+'</div>'+row('ZXCVBNM')+'<button class="w" data-k="del">Del</button></div><div class="row"><button class="sp" data-k=" ">Space</button><button class="w go" data-k="enter">Enter</button></div>'}</div></div>`;
show();const run=()=>{const s=(Date.now()-G.t0)/1000;$('#time i').style.width=Math.max(0,100-s/SECS*100)+'%';const L=Math.max(0,Math.ceil(SECS-s));if(L!==lastT){lastT=L;if(L>0&&L<SECS){SND.play(L<=5?'tick':'soft',L)}}$('#sec').textContent=L;if(s>=SECS)answer(1)};
if(Date.now()-G.t0>=SECS*1000)return answer(1);run();tick=setInterval(run,100)}
function key(c){if(G?.phase!=='clue')return;if(c.length===1)c=c.normalize('NFD')[0];
if(c==='enter'){if(G.typed.trim())answer();return}
SND.play(c==='del'?'del':'key');
if(c==='del')G.typed=G.typed.slice(0,-1);else if(G.typed.length<24&&/^[A-Za-z0-9 ]$/.test(c)&&(c!==' '||G.typed))G.typed+=c.toUpperCase();save();show()}
function show(){$('#ans').textContent=G.typed;const f=fix(G.typed),b=$('#sug');b.innerHTML=f!==G.typed?`<button data-fix="1">${esc(f)}</button>`:''}
function answer(buzzer){if(G.phase!=='clue')return;const p=G.picks.at(-1),old=score(),from=pos();p.raw=G.typed.trim();p.g=p.raw&&fix(p.raw,buzzer,item(p).a);p.buzzer=!!buzzer;p.ok=right(p.g,item(p).a);G.typed='';G.phase='res';
if(G.picks.length===TOTAL){store.me=store.me||uid();if(!TEST)store.hist=[...store.hist,{d:G.day,s:score(),hi:peak(),ok:G.picks.filter(p=>p.ok).length,pf:perfect()?1:0,w:G.world?G.world[ROUNDS]:null}].slice(-800);store.pend.push({id:uid(),day:G.day,picks:G.picks.map(p=>p.f!=null?{ok:p.ok,bet:p.rescue?0:p.bet}:{t:p.t,[G.cats.length>ROUNDS?'k':'c']:G.cats.indexOf(p.c),ok:p.ok})});if(online&&!TEST)sendGames();else store.pend=[]}G.old=old;if(G.world){const n=G.picks.length;FLIGHT.rf=route(n>1?G.world[n-2]:0);FLIGHT.rt=route(G.world[n-1])}const big=p.ok&&p.t===4&&pos()>from&&!calm&&!!window.THREE;FLIGHT.fly(from,pos(),false,big);save();render();if(buzzer)SND.play('buzz');if(big)SND.play('boost',FLIGHT.dur,FLIGHT.mid);else{SND.play(p.ok?'win':'lose',!p.ok&&p.f==null?0:p.t);if(from!==pos())SND.play('fly',FLIGHT.dur,p.ok);if(worth(p)&&(p.ok||p.f!=null))money(p.ok,p.t)}}
const label=p=>p.f!=null?FINAL+(p.rescue||!p.bet?'':' for '+fmt(p.bet)):`${esc(CATS[p.c].n)} for ${fmt(V[p.t])}`;
const said=p=>p.raw?`${p.buzzer?'Time ran out on':'You said'} ${esc(p.raw.toLowerCase())}`:'Out of time';
function res(){FLIGHT.idle=0;const p=G.picks.at(-1),it=item(p),last=G.picks.length===TOTAL,sc=score(),pf=perfect(),miss=!p.ok&&!worth(p)||p.f==null&&!p.ok,pc=share(slot(p),p.f!=null?0:p.t),live=FLIGHT.t0>0,big=live&&FLIGHT.big&&FLIGHT.x(performance.now())<1;if(!live)FLIGHT.set(pos());$('#boost').innerHTML=big?`<small>Correct</small><b>+${fmt(worth(p))}</b><p></p>`:'';if(big){document.body.classList.add('boost');rush=1;wakeFx()}
app.innerHTML=top_()+`<div class="win" data-pad="${p.ok?160:118}"><div class="pop ${p.ok?'y':'n'}"><b>${miss?'Wrong':!worth(p)?'Right':p.ok?'+'+fmt(worth(p)):'-'+fmt(worth(p))}</b><p></p></div></div>
<div class="card"><div class="tot"><span>Total</span><b id="tot2"></b></div>${G.world?`<div class="tot them"><span>The world</span><b>${fmt(G.world[G.picks.length-1])}</b></div>`:''}<div id="trk">${track(G.old??sc)}</div><div class="ansr"><span>${esc(it.c)}</span><h2>${esc(it.a[0])}</h2>${G.demo||p.ok?'':`<span>${said(p)}</span>`}${pc?`<span class="small">${pc}</span>`:''}</div><button class="big" id="nx">${last?'See where you landed':G.picks.length===ROUNDS?FINAL:'Round '+(G.picks.length+1)}</button></div>`;$('#nx').onclick=next;
let at='';const fast=n=>{const s=stop(FLIGHT.at(n)),e=$('#boost');if(e.firstChild&&s!==at){at=s;e.querySelector('p').innerHTML=`<span>${esc(s[0].toUpperCase()+s.slice(1))}</span>`}};
let done=0;const count=()=>{const n=performance.now(),f=n>=FLIGHT.t0+FLIGHT.dur,was=G.old??sc,v=Math.round((was+(sc-was)*FLIGHT.k(n))/10)*10;$('#tot').textContent=$('#tot2').textContent=fmt(f?sc:v);if(big&&!f)fast(n);if(f&&!done){done=1;
const T0=tierOf(peak(G.picks.length-1)),T1=tierOf(sc),up=T1&&(!T0||T1.at>T0.at)&&sc>was;$('#trk').innerHTML=track(sc);
document.body.classList.remove('boost');rush=0;const here=where(sc);
if(T1&&sc>was&&!pf){const i=TIERS.indexOf(T1);$('.pop p').innerHTML=`<span class="arrive${up?' new':''}" style="--c:${T1.c}"><small>${up?'New badge: ':''}${T1.r}</small>${up?T1.n:esc(here[0].toUpperCase()+here.slice(1))}</span>`;if(live){if(up)SND.play('badge',i);sparkle(T1.c,up?i:0)}}
if(big){hold=performance.now()+400;FLIGHT.hit=n;SND.play('win',4);money(true,4);app.classList.add('shake');setTimeout(()=>app.classList.remove('shake'),500)}
if(pf&&!FLIGHT.win){const fin=()=>{$('.pop').className='pop g';$('.pop b').textContent='Perfect game';$('.pop p').textContent='Past the North Pole and all the way out.';$('#tot2').classList.add('goldt')};FLIGHT.win=live?n:n-6e4;if(!live)fin();else{SND.play('rocket');const g=G,w=n,at=(ms,fn)=>setTimeout(()=>{if(G===g&&FLIGHT.win&&!FLIGHT.skipped)fn()},ms);FLIGHT.skipped=0;FLIGHT.finish=()=>{fin();money(true,4)};if(window.THREE&&!calm){at(1900,()=>{P=[]});at(17000,FLIGHT.finish)}else FLIGHT.finish()}}clearInterval(tick)}};count();if(!done)tick=setInterval(count,40)}
function next(){const toEnd=G.picks.length===TOTAL,g0=G;if(toEnd&&!G.demo&&online&&sending){const b=$('#nx');b.disabled=true;b.textContent='Ranking you';Promise.race([sending,new Promise(r=>setTimeout(r,4000))]).then(()=>{if(G===g0&&G.phase==='res')leave()});return}leave()}
function leave(){G.phase=G.picks.length===TOTAL?'end':G.picks.length===ROUNDS?'wager':'board';for(const m of P)m.life=Math.min(m.life,.45);fire=null;if(!G.demo)save();render();SND.play(G.phase==='end'?'end':G.phase==='wager'?'final':'deal',G.phase==='end'?beat(score(),TOTAL):0)}
let endFor=null;
function end(){FLIGHT.idle=0;const sc=score(),R=rank(sc),pf=perfect(),fresh=endFor!==G;endFor=G;if(!FLIGHT.busy(performance.now()))FLIGHT.set(pos());if(pf&&!FLIGHT.win)FLIGHT.win=performance.now()-6e4;
const C=R.n>=FEW?curve(R.l,sc):null,px=sc/4000*100;
const t=pf?SPACE:tierOf(peak()),n=nextTier(Math.max(sc,peak())),low=t&&!pf&&tierOf(sc)!==t;
app.innerHTML=`<div class="bar">${LOGO}${homeBtn}${muteBtn()}<b>${fmt(sc)}</b></div><div class="win" data-fit="1"></div><div class="rank"><h1>${R.lead?`<span>${R.lead}</span> `:''}<b class="${/^\d+%$/.test(R.big)?'pc':''}" id="pc">${R.big}</b>${R.tail?` <span>${R.tail}</span>`:''}</h1></div>
${C?`<div class="curve" role="img" aria-label="Everyone's scores, with yours at ${fmt(sc)}"><div class="plot"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><defs><clipPath id="upto"><rect id="cut" x="0" y="-5" width="${px*10}" height="110"/></clipPath><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58c8f0"/><stop offset="1" stop-color="#58c8f0" stop-opacity=".25"/></linearGradient></defs><path class="rest" d="${C.line}L1000 100L0 100Z"/><path fill="url(#sky)" clip-path="url(#upto)" d="${C.line}L1000 100L0 100Z"/><path class="ln" d="${C.line}"/></svg><div class="me" id="me" style="left:${px}%;height:${C.y(sc)*98}%"><b>You</b></div></div><div class="ax">${[0,1000,2000,3000,4000].map(x=>`<span>${fmt(x)}</span>`).join('')}</div></div>`:''}<div class="award${pf?' gold':''}${t?'':' none'}" style="--c:${t?t.c:'#5d7580'}"><small>${pf?t.r:t?t.r+' badge':'No badge'}</small><b>${t?t.n:'The South Pole'}</b><span>${low?`Then back to ${where(sc)}. `:''}${pf?'You went past the North Pole.':n?`${fmt(n.at-sc)} short of ${n.n.replace(/^The /,'the ')}.`:low?'':'Only a perfect game goes further.'}</span></div>
<section>${G.demo?'<p class="small mid">This was a preview, so it didn\'t count.</p>':'<button class="big" id="sh">Copy result</button>'}${TEST?'<button class="alt" id="ag">Play again</button>':`<p class="lead mid under">${streak()} day streak. New questions in ${untilNew()}.</p>`}</section>
${G.demo?'':`<section>${G.picks.map(p=>{const pc=share(slot(p),p.f!=null?0:p.t);return `<div class="rev"><b class="cell ${p.ok?'y':'n'}">${p.f!=null?(p.bet?(p.ok?'+':'-')+fmt(p.bet):p.ok?'Right':'Wrong'):p.ok?'+'+fmt(V[p.t]):fmt(V[p.t])}</b><div><span class="small">${p.f!=null?FINAL+': '+esc(item(p).n):esc(CATS[p.c].n)}</span><br>${esc(item(p).c)}<strong>${esc(item(p).a[0])}</strong>${p.ok?'':`<span class="small">${said(p)}</span><br>`}${pc?`<span class="small">${pc}</span>`:''}</div></div>`}).join('')}</section>`}`;
if(fresh&&!calm&&(C||R.num)){const g=G,t0=performance.now(),me=$('#me'),cut=$('#cut'),pc=$('#pc'),go=()=>{if(G!==g||!pc.isConnected)return;const u=Math.min(1,Math.max(0,(performance.now()-t0-250)/1300)),e=1-(1-u)**3;if(R.num)pc.textContent=Math.round(R.num*e)+'%';if(C){me.style.left=px*e+'%';me.style.height=C.y(sc*e)*98+'%';cut.setAttribute('width',px*10*e)}if(u<1)requestAnimationFrame(go)};go()}
if($('#ag'))$('#ag').onclick=()=>{FLIGHT.win=0;start()};if($('#sh'))$('#sh').onclick=async()=>{const said_=R.lead?`${pf?R.lead.toLowerCase():R.lead} ${R.big} ${R.tail}`:'',f=G.picks[ROUNDS],box=p=>p.ok?'🟩':'🟥',text=`Globeardy, ${new Date(G.day+'T12:00').toLocaleDateString('en-CA',{month:'short',day:'numeric'})}\n${pf?'Perfect game'+(R.lead?', '+said_:''):said_||fmt(sc)}\n\n${G.picks.slice(0,ROUNDS).map(p=>`${box(p)} ${fmt(V[p.t])}`).join('\n')}\n${box(f)} Final${f.bet?', bet '+fmt(f.bet):''}\n\n${fmt(sc)}, ${pf?'past the North Pole':where(sc)}${streak()>1&&!TEST?`\n${streak()} day streak`:''}${CFG.site?'\n'+CFG.site.replace(/^https?:\/\/(www\.)?|\/$/g,''):''}`;let m='Copied';SND.play('copy');try{await navigator.clipboard.writeText(text)}catch(e){m='Copy was blocked here'}const o=$('#toast');o.textContent=m;o.hidden=false;setTimeout(()=>o.hidden=true,2000)}}

/* ---- money: coins and bills for wins, burning bills for losses. Swipe through it. ---- */
const fx=$('#fx'),cx=fx.getContext('2d');let P=[],fire=null,fxOn=0,fl=0,ptr=null;const rr=(a,b)=>a+Math.random()*(b-a);
function money(ok,t){if(calm)return;const W=innerWidth,H=innerHeight;const add=o=>P.push(o),bill=(x,y,o)=>add(Object.assign({k:'b',x,y,vx:rr(-40,40),vy:rr(60,160),r:rr(0,6.3),vr:rr(-2,2),f:rr(0,6.3),vf:rr(2,6),s:rr(.8,1.25),life:9},o)),coin=(x,y,o)=>add(Object.assign({k:'c',x,y,vx:rr(-30,30),vy:rr(-100,0),f:rr(0,6.3),vf:rr(5,12),s:rr(.8,1.15),b:0,life:4},o));
if(P.length>260)P=[];
if(ok){if(t===0){coin(W/2-14,-20,{vx:-18});coin(W/2+20,-90,{vx:14})}
else if(t===1)for(let i=0;i<14;i++)coin(rr(W*.2,W*.8),rr(-260,-20));
else if(t===2){for(let i=0;i<26;i++)coin(W/2,H*.45,{vx:rr(-260,260),vy:rr(-900,-420)});for(let i=0;i<8;i++)bill(rr(0,W),rr(-300,-20))}
else if(t===3){for(let i=0;i<30;i++)coin(rr(0,W),rr(-500,-20));for(let i=0;i<32;i++)bill(rr(0,W),rr(-700,-20))}
else{for(let i=0;i<115;i++)bill(rr(-20,W+20),rr(-1900,-20),{vy:rr(150,280)});for(let i=0;i<40;i++)coin(rr(0,W),rr(-1500,-20))}}
else{const n=[1,3,8,16,30][t];for(let i=0;i<n;i++)bill(n<4?W/2+(i-(n-1)/2)*80:rr(20,W-20),n<4?H*.3:rr(-250,H*.45),{vy:rr(30,80),burn:-rr(.1,n<4?.3:.9),life:7,s:n<4?1.5:rr(.9,1.3)});if(t>1)fire={t:[0,0,1.3,1.9,2.8][t],rate:[0,0,40,80,150][t],h:[0,0,260,360,560][t]};if(t>2){app.classList.add('shake');setTimeout(()=>app.classList.remove('shake'),500)}}
if(!fxOn){fxOn=1;fl=performance.now();requestAnimationFrame(fxf)}}
/* a burst in the tier's colour when you reach a new one */
let rush=0;const wakeFx=()=>{if(!fxOn){fxOn=1;fl=performance.now();requestAnimationFrame(fxf)}};
function sparkle(c,t){if(calm)return;const W=innerWidth;for(let i=0;i<14+t*16;i++){const a=rr(0,6.3),v=rr(120,300+t*90);P.push({k:'s',x:W/2,y:170,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,c:Math.random()<.3?'#ffffff':c,s:rr(4,9),r:rr(0,6),vr:rr(-9,9),life:rr(.9,1.7)})}if(!fxOn){fxOn=1;fl=performance.now();requestAnimationFrame(fxf)}}
addEventListener('pointermove',e=>{ptr={x:e.clientX,y:e.clientY,vx:e.movementX||0,vy:e.movementY||0,t:performance.now()}},{passive:true});addEventListener('pointerdown',e=>{ptr={x:e.clientX,y:e.clientY,vx:0,vy:-14,t:performance.now()}},{passive:true});
function fxf(n){const dt=Math.min(.04,(n-fl)/1000);fl=n;const W=innerWidth,H=innerHeight,q=Math.min(2,devicePixelRatio||1);if(fx.width!==Math.round(W*q)||fx.height!==Math.round(H*q)){fx.width=Math.round(W*q);fx.height=Math.round(H*q)}cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,W,H);
const flame=(x,y,s,vy)=>P.push({k:'f',x,y,vx:rr(-20,20),vy,s,life:1,d:rr(.9,1.6)});
if(rush){const a0=H*.52;for(let i=Math.floor(150*dt+Math.random());i>0;i--){const a=rr(0,6.3),d=rr(90,Math.max(W,H)*.45),v=rr(900,1900);P.push({k:'l',x:W/2+Math.cos(a)*d,y:a0+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:rr(1.5,4),life:.55,c:Math.random()<.35?'#ffd21f':'#ffffff'})}}
if(fire){fire.t-=dt;for(let i=Math.floor(fire.rate*dt+Math.random());i>0;i--)flame(rr(0,W),H+10,rr(16,38),-rr(fire.h*.5,fire.h));if(fire.t<=0)fire=null}
const hot=ptr&&n-ptr.t<120;
for(const p of P){if(hot&&p.k!=='f'){const dx=p.x-ptr.x,dy=p.y-ptr.y,d=Math.hypot(dx,dy);if(d<90){const f=(1-d/90);p.vx+=(ptr.vx*9+dx*2)*f;p.vy+=(ptr.vy*9+dy*2)*f;if(p.k==='b')p.vr+=rr(-4,4)*f}}
if(p.k==='c'){p.vy+=1500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.f+=p.vf*dt;p.life-=dt;if(p.y>H-14&&p.vy>0){p.y=H-14;p.vy*=-.48;p.vx*=.8;p.vf*=.6;if(++p.b>4){p.vy=0;p.life=Math.min(p.life,.8)}}
const w=13*p.s*Math.max(.18,Math.abs(Math.cos(p.f))),h=13*p.s;cx.globalAlpha=Math.min(1,Math.max(0,p.life*2));cx.fillStyle='#a86b00';cx.beginPath();cx.ellipse(p.x+2,p.y+1,w,h,0,0,7);cx.fill();cx.fillStyle='#ffd21f';cx.beginPath();cx.ellipse(p.x,p.y,w,h,0,0,7);cx.fill();cx.fillStyle='#f0a800';cx.beginPath();cx.ellipse(p.x,p.y,w*.62,h*.62,0,0,7);cx.fill();cx.globalAlpha=1}
else if(p.k==='l'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;cx.globalAlpha=Math.max(0,Math.min(1,p.life*2.4));cx.strokeStyle=p.c;cx.lineWidth=p.s;cx.lineCap='round';cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);cx.stroke();cx.globalAlpha=1}
else if(p.k==='s'){p.vy+=520*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.life-=dt;cx.save();cx.globalAlpha=Math.min(1,Math.max(0,p.life*2));cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/2,p.s,p.s);cx.restore()}
else if(p.k==='b'){p.vx*=1-1.4*dt;p.vy+=((p.burn!=null?70:210)-p.vy)*1.6*dt;p.x+=(p.vx+Math.sin(p.f)*46)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.vr*=1-.8*dt;p.f+=p.vf*dt*(p.burn!=null?.35:1);p.life-=dt;
const w=62*p.s,h=28*p.s,sq=p.burn!=null?1:.35+.65*Math.abs(Math.cos(p.f));cx.save();cx.globalAlpha=Math.min(1,Math.max(0,p.life*2.5));cx.translate(p.x,p.y);cx.rotate(p.burn!=null?Math.sin(p.f)*.35:p.r);cx.scale(1,sq);
if(p.burn!=null){p.burn+=dt*.62;const e=-w/2+w*Math.max(0,p.burn);if(p.burn>=1)p.life=0;if(p.burn>0){cx.beginPath();cx.moveTo(w/2,-h/2);cx.lineTo(w/2,h/2);for(let i=6;i>=0;i--)cx.lineTo(e+Math.sin(i*2.3+p.f)*4,-h/2+h*i/6);cx.closePath();cx.clip()}}
cx.fillStyle='#2f9e5b';cx.fillRect(-w/2,-h/2,w,h);cx.strokeStyle='#d8f5c8';cx.lineWidth=2*p.s;cx.strokeRect(-w/2+4*p.s,-h/2+4*p.s,w-8*p.s,h-8*p.s);cx.fillStyle='#d8f5c8';cx.beginPath();cx.arc(0,0,7.5*p.s,0,7);cx.fill();cx.fillStyle='#1c6b3b';cx.font=`700 ${12*p.s}px Figtree,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('$',0,1);
if(p.burn>0){const e=-w/2+w*p.burn;cx.fillStyle='#ff9440';cx.fillRect(e-5,-h/2,10,h);cx.fillStyle='rgba(20,10,5,.75)';cx.fillRect(e+5,-h/2,7,h)}cx.restore();
if(p.burn>0&&p.burn<1&&Math.random()<dt*34){const a=Math.sin(p.f)*.35,e=-w/2+w*p.burn;flame(p.x+Math.cos(a)*e,p.y+Math.sin(a)*e+rr(-8,8),rr(8,15)*p.s,-rr(50,130))}}
else{p.life-=dt*p.d;p.x+=(p.vx+Math.sin(p.life*9+p.s)*26)*dt;p.y+=p.vy*dt;const s=p.s*Math.max(0,Math.sin(Math.max(0,p.life)*2.6+.35));if(s>0){for(const[c,m]of[[p.life>.45?'#ff9440':'#d4184a',1],[p.life>.6?'#ffe14d':'#ff6a4d',.55]]){const z=s*m;cx.fillStyle=c;cx.beginPath();cx.moveTo(p.x,p.y-z*1.7);cx.quadraticCurveTo(p.x+z*1.1,p.y,p.x+z*.7,p.y+z*.6);cx.quadraticCurveTo(p.x,p.y+z*1.2,p.x-z*.7,p.y+z*.6);cx.quadraticCurveTo(p.x-z*1.1,p.y,p.x,p.y-z*1.7);cx.fill()}}}}
P=P.filter(p=>p.life>0&&p.y<H+70);if(P.length||fire||rush)requestAnimationFrame(fxf);else{fxOn=0;cx.clearRect(0,0,W,H)}}
app.addEventListener('click',e=>{if(locked()&&e.detail){e.preventDefault();e.stopPropagation()}},true);
app.addEventListener('click',e=>{if(e.target.closest('[data-mute]')){SND.toggle();return}if(e.target.closest('[data-home]')){SND.play('btn');for(const m of P)m.life=Math.min(m.life,.45);fire=null;rush=0;$('#boost').innerHTML='';G=null;view='home';SND.hush();render();loadWorld();return}if(e.target.closest('[data-fix]')){G.typed=fix(G.typed).toUpperCase();SND.play('fix');save();show();return}const b=e.target.closest('[data-k]');if(b){key(b.dataset.k);if(e.detail)b.blur()}});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.activeElement?.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
if(G?.phase==='clue'){if(e.key==='Enter'){e.preventDefault();key('enter')}else if(e.key==='Backspace')key('del');else if(e.key.length===1){if(e.key===' ')e.preventDefault();key(e.key)}}
else if(G?.phase==='res'&&e.key==='Enter'&&!e.repeat){e.preventDefault();if(document.body.classList.contains('cine'))$('#skip').click();else if(!locked()&&!document.body.classList.contains('boost'))next()}});
$('#skip').onclick=()=>{if(!FLIGHT.win||FLIGHT.skipped)return;FLIGHT.skipped=1;FLIGHT.win=performance.now()-17.6e3;SND.hush();SND.play('end',99);FLIGHT.finish()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({G}));
const boot=async d=>{try{await loadDay()}catch(e){app.innerHTML=`${LOGO}<p class="mid lead">Today's questions didn't load. Check your connection and refresh.</p>`;return}
/* a refresh always lands on the home screen. A game in progress waits behind Keep playing. */
const g=d?.G&&!d.G.demo?d.G:store.game;store.game=g&&g.day===DAY&&g.cats?.every(c=>CATS[c])&&FINALS[g.final]?g:null;keep();render();hold=0;loadWorld();sendGames();window.booted=true;if(location.hash==='#ending'&&!G)demo();else if(window.early&&!G&&$('#go'))start()};hot?.ready?hot.ready(boot):boot(hot?.data);
}
