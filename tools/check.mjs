// Checks every question file. Run from the repo folder: node tools/check.mjs
// To list earlier questions with the same answers as one day's: node tools/check.mjs --repeats 2027-01-03
import fs from 'fs';
const dir='questions/',norm=s=>s.toLowerCase().normalize('NFD').replace(/-/g,' ').replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').replace(/ +/g,' ').trim();
const read=f=>{const[a,b='',c='']=fs.readFileSync(dir+f,'utf8').replace(/\r/g,'').split(/^===.*===$/m).map(x=>x.trim());return{cats:a.split(/\n\s*\n/).map(x=>{const[n,...l]=x.trim().split('\n');return{n,q:l.map(l=>l.split('|').map(x=>x.trim()))}}),finals:b.split('\n').filter(Boolean).map(l=>l.split('|').map(x=>x.trim())),guesses:c.split(/[,\n]/).map(norm).filter(Boolean)}};
const days=fs.readdirSync(dir).filter(f=>/^\d{4}-\d\d-\d\d\.txt$/.test(f)).sort(),err=[],texts=new Map(),lastAns=new Map(),lastCat=new Map(),n=d=>Date.parse(d)/864e5;
const one=(q,e)=>{const[c,...a]=q;if(!c||!a[0])return e(`missing answer: ${c}`);if(c.length>95)e(`question over 95 characters: ${c}`);if(a[0].length>24)e(`answer over 24 characters: ${a[0]}`);if(/[\u2014\u2013]/.test(c+a.join('')))e(`uses a dash: ${c}`);const k=norm(a[0]);if(!/^\d+$/.test(k)&&k.length>3&&` ${norm(c)} `.includes(` ${k} `))e(`question gives away its answer: ${c}`)};
const back=read('backup.txt');{const e=m=>err.push(`backup: ${m}`),names=new Set();for(const c of back.cats){if(c.q.length!==5)e(`${c.n} needs 5 questions`);if(names.has(norm(c.n)))e(`${c.n} is there twice`);names.add(norm(c.n));c.q.forEach(q=>one(q,e))}back.finals.forEach(f=>one(f.slice(1),e))}
const ask=process.argv.indexOf('--repeats');if(ask>0){const d=process.argv[ask+1];if(!days.includes(d+'.txt')){console.log(`no file for ${d}`);process.exit(1)}
const every=f=>{const D=read(f);return[...D.cats.flatMap(c=>c.q),...D.finals.map(x=>x.slice(1))]},key=q=>q.slice(1).map(a=>norm(a).replace(/s$/,'')),old=[...days.filter(f=>f<d+'.txt'),'backup.txt'].flatMap(f=>every(f).map(q=>[f.slice(0,-4),q,key(q)]));let n=0;
for(const q of every(d+'.txt')){const mine=key(q);for(const[f,o,k]of old)if(k.some(x=>mine.includes(x))){n++;console.log(`${q[0]} (${q[1]})\n   ${f}: ${o[0]} (${o[1]})`)}}
console.log(`${n} to look at.`);process.exit(0)}
let was=null;for(const f of days){const d=f.slice(0,10),D=read(f),e=m=>err.push(`${d}: ${m}`);
if(was!=null&&n(d)-was!==1)e('the day before has no file');was=n(d);
if(D.cats.length!==25)e(`${D.cats.length} categories, needs 25`);if(new Set(D.cats.map(c=>norm(c.n))).size!==D.cats.length)e('two categories have the same name');if(D.finals.length!==1)e(`${D.finals.length} final questions, needs 1`);if(D.guesses.length<300)e(`${D.guesses.length} wrong guesses, needs 300 or more`);
const all=[];for(const c of D.cats){if(c.n.length>24||c.n.includes('|'))e(`category name too long or has a bar: ${c.n}`);if(c.q.length!==5)e(`${c.n} has ${c.q.length} questions, needs 5`);const p=lastCat.get(norm(c.n));if(p&&n(d)-n(p)<5)e(`category ${c.n} was used on ${p}`);lastCat.set(norm(c.n),d);all.push(...c.q)}
D.finals.forEach(f=>{if(f[0].length>24)e(`final category name too long: ${f[0]}`);all.push(f.slice(1))});const good=new Set(),seen=new Set();
for(const q of all){one(q,e);const[c,...a]=q,k=norm(a[0]||''),t=texts.get(norm(c));if(t)e(`question repeats ${t}: ${c}`);texts.set(norm(c),d);if(!/^\d+$/.test(k)){if(seen.has(k))e(`answer ${a[0]} is there twice`);seen.add(k);const p=lastAns.get(k);if(p&&p!==d&&n(d)-n(p)<5)e(`answer ${a[0]} was used on ${p}`);lastAns.set(k,d)}a.forEach(x=>good.add(norm(x)))}
for(const g of D.guesses)if(good.has(g))e(`wrong guess is a right answer: ${g}`)}
if(err.length){console.log(err.join('\n'));process.exit(1)}console.log(`${days.length} days ready, ${days[0]?.slice(0,10)} to ${days.at(-1)?.slice(0,10)}. ${back.cats.length} backup categories.`);
