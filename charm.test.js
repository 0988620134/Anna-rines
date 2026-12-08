import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, rankCharms, report } from './src/charm.js';
import { existsSync, readFileSync } from 'node:fs';

const examples=[
 [11,3,3,'POISE'],[3,11,3,'RESONANCE'],[3,3,11,'FLUX'],
 [8,7,2,'GRACE'],[8,1,8,'VANGUARD'],[1,8,8,'MUSE'],[6,6,5,'HARMONY']
];
const fields=(Power,Warmth,Freedom)=>({Power,Warmth,Freedom});
test('all seven official outcomes and all possible 17-answer score totals',()=>{
 for(const [p,w,f,id] of examples)assert.equal(classify(fields(p,w,f)),id);
 const modes=new Set(examples.map(x=>x[3]));
 const winners=new Set();
 const pairs=new Set();
 let cnt=0;
 for(let p=0;p<=17;p++)for(let w=0;w<=17-p;w++){
  const scores=fields(p,w,17-p-w);
  const ranking=rankCharms(scores);
  const profile=report(scores);
  assert.equal(ranking.length,7);
  assert.deepEqual(new Set(ranking.map(x=>x.id)),modes);
  assert.equal(new Set([profile.primary.id,profile.secondary.id]).size,2);
  assert.equal(profile.primary.id,ranking[0].id);
  assert.equal(profile.secondary.id,ranking[1].id);
  assert.deepEqual(rankCharms(scores),ranking);
  for(let i=0;i<ranking.length;i++){
   const x=ranking[i];
   assert.ok(x.tenths>=0 && x.tenths<=1000);
   assert.equal(Number(x.score),x.tenths/10);
   if(i===0)continue;
   assert.ok(ranking[i-1].tenths>=x.tenths);
   assert.equal(x.rank,ranking[i-1].tenths===x.tenths?ranking[i-1].rank:i+1);
  }
  winners.add(profile.primary.id);
  pairs.add(profile.primary.id+' '+profile.secondary.id);
  cnt++;
 }
 assert.equal(cnt,171);
 assert.equal(winners.size,7);
 assert.ok(pairs.size>=18);

});
test('all six collection picks have local photos and real store URLs; FLUX falls back to catalog',()=>{
 for(const [p,w,f,id] of examples){
  const x=report(fields(p,w,f),{20:'C',21:'B',22:'A',23:'B',24:'B',25:'C',26:'B',27:'A',28:'B',29:'C'});
  assert.equal(x.charmTitle,id);
  assert.equal(x.jewelry.line,'自然不規則');
  assert.equal(x.jewelry.shine,'柔和珍珠光');
  assert.equal(x.jewelry.avoid.length,4);
  if(id==='FLUX'){assert.equal(x.product,null);assert.equal(x.category,'https://wrines.com/category');}
  else{
   assert.ok(x.product.href.startsWith('https://wrines.com/item/'));
   assert.ok(x.category.startsWith('https://wrines.com/category/'));
   assert.ok(existsSync('public/images/picks/'+x.product.file));
  }
 }
});
test('only 27 core questions and no analytics or submission integration',()=>{
 const source=readFileSync('src/App.jsx','utf8');
 assert.equal([...source.matchAll(/\{ id: \d+, type:/g)].length,27);
 assert.doesNotMatch(source,/firebase|fetch\(|localStorage|\.submit\(|google\.com/);
});

test('the same two charm languages produce different advice when their scores are close or far apart',()=>{
 const answers={20:'A',21:'B',22:'A',23:'B',28:'A',29:'C'};
 const close=report(fields(10,5,2),answers);
 const lead=report(fields(12,3,2),answers);
 for(const result of [close,lead]){
  assert.equal(result.primary.name,'定勢');
  assert.equal(result.secondary.name,'溫定');
 }
 assert.equal(close.gap,'4.8');
 assert.equal(lead.gap,'21.0');
 assert.equal(close.closeness,'close');
 assert.equal(lead.closeness,'lead');
 assert.match(close.aboutYou,/很接近/);
 assert.match(lead.aboutYou,/較鮮明/);
 assert.notEqual(close.jewelry.stylingSuggestion,lead.jewelry.stylingSuggestion);
});
test('jewelry choices personalize concrete guidance without changing core ranks',()=>{
 const scores=fields(10,5,2);
 const a=report(scores,{20:'A',21:'B',22:'A',28:'A',29:'A'});
 const b=report(scores,{20:'C',21:'A',22:'C',28:'B',29:'C'});
 assert.deepEqual(a.ranking,b.ranking);
 assert.match(a.jewelry.stylingSuggestion,/日常配戴.*耳釘.*珍珠光.*小巧/);
 assert.match(b.jewelry.stylingSuggestion,/聚會.*戒指.*金屬光.*焦點/);
});
test('same displayed fit shares rank, and an unselected second-place tie is disclosed',()=>{
 const result=report(fields(11,3,3));
 assert.equal(result.secondary.rank,2);
 assert.equal(result.ranking[2].rank,2);
 assert.equal(result.ranking[2].score,result.secondary.score);
 assert.match(result.tieNote,/開界也同為第 2 名/);
 const tie=report(fields(3,68,129));
 assert.equal(tie.closeness,'tie');
 assert.equal(tie.primary.rank,1);
 assert.equal(tie.secondary.rank,1);
 assert.match(tie.tieNote,/並列第一/);
});
