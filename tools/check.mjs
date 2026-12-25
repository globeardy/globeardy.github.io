// Checks every question file. Run from the repo folder: node tools/check.mjs
import fs from 'fs';
const dir='questions/',norm=s=>s.toLowerCase().normalize('NFD').replace(/-/g,' ').replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').replace(/ +/g,' ').trim();
const read=f=>{const[a,b='',c='']=fs.readFileSync(dir+f,'utf8').replace(/\r/g,'').split(/^===.*===$/m).map(x=>x.trim());return{cats:a.split(/\n\s*\n/).map(x=>{const[n,...l]=x.trim().split('\n');return{n,q:l.map(l=>l.split('|').map(x=>x.trim()))}}),finals:b.split('\n').filter(Boolean).map(l=>l.split('|').map(x=>x.trim())),guesses:c.split(/[,\n]/).map(norm).filter(Boolean)}};
const days=fs.readdirSync(dir).filter(f=>/^\d{4}-\d\d-\d\d\.txt$/.test(f)).sort(),err=[],texts=new Map(),lastAns=new Map(),lastCat=new Map(),n=d=>Date.parse(d)/864e5;
const back=read('backup.txt');for(const q of[...back.cats.flatMap(c=>c.q),...back.finals.map(f=>f.slice(1))])texts.set(norm(q[0]),'backup');
{const names=new Set();for(const c of back.cats){if(c.q.length!==5||c.q.some(q=>!q[0]||!q[1]))err.push(`backup: ${c.n} needs 5 questions with answers`);if(names.has(norm(c.n)))err.push(`backup: ${c.n} is there twice`);names.add(norm(c.n));for(const[q,a]of c.q){if((a||'').length>24)err.push(`backup: answer over 24 characters: ${a}`);const k=norm(a||'');if(!/^\d+$/.test(k)&&k.length>3&&` ${norm(q)} `.includes(` ${k} `))err.push(`backup: gives away its answer: ${q}`)}}}
for(const f of days){const d=f.slice(0,10),D=read(f),e=m=>err.push(`${d}: ${m}`);
if(D.cats.length!==50)e(`${D.cats.length} categories, needs 50`);if(new Set(D.cats.map(c=>norm(c.n))).size!==D.cats.length)e('two categories have the same name');if(D.finals.length<2)e(`${D.finals.length} last questions, needs 2`);if(D.guesses.length<150)e(`${D.guesses.length} wrong guesses, needs 150 or more`);
const all=[];for(const c of D.cats){if(c.n.length>24||c.n.includes('|'))e(`category name too long or has a bar: ${c.n}`);if(c.q.length!==5)e(`${c.n} has ${c.q.length} questions, needs 5`);const p=lastCat.get(norm(c.n));if(p&&p!==d&&n(d)-n(p)<3)e(`category ${c.n} was used on ${p}`);lastCat.set(norm(c.n),d);c.q.forEach(q=>all.push(q))}
D.finals.forEach(f=>all.push(f.slice(1)));const good=new Set();
for(const[c,...a]of all){if(!c||!a[0]){e(`missing answer: ${c}`);continue}if(c.length>95)e(`question over 95 characters: ${c}`);if(a[0].length>24)e(`answer over 24 characters: ${a[0]}`);
if(/[\u2014\u2013]/.test(c+a.join('')))e(`uses a dash: ${c}`);const k=norm(a[0]);if(/^\d+$/.test(a[0])===false&&k.length>3&&` ${norm(c)} `.includes(` ${k} `))e(`question gives away its answer: ${c}`);
const t=texts.get(norm(c));if(t)e(`question repeats ${t}: ${c}`);texts.set(norm(c),d);if(!/^\d+$/.test(k)){const p=lastAns.get(k);if(p&&n(d)-n(p)<5)e(`answer ${a[0]} was used on ${p}`);lastAns.set(k,d)}a.forEach(x=>good.add(norm(x)))}
}
if(err.length){console.log(err.join('\n'));process.exit(1)}console.log(`${back.cats.length} backup categories, ${days.length} days ready, up to ${days.at(-1)?.slice(0,10)}`);
