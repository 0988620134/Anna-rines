import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, report } from './src/charm.js';
import { existsSync, readFileSync } from 'node:fs';

const examples=[
 [11,3,3,'POISE'],[3,11,3,'RESONANCE'],[3,3,11,'FLUX'],
 [8,7,2,'GRACE'],[8,1,8,'VANGUARD'],[1,8,8,'MUSE'],[6,6,5,'HARMONY']
];
const fields=(Power,Warmth,Freedom)=>({Power,Warmth,Freedom});
test('all seven official outcomes and all possible 17-answer score totals',()=>{
 for(const [p,w,f,id] of examples)assert.equal(classify(fields(p,w,f)),id);
 const modes=new Set(examples.map(x=>x[3]));
 let cnt=0;
 for(let p=0;p<=17;p++)for(let w=0;w<=17-p;w++){
  assert.ok(modes.has(classify(fields(p,w,17-p-w))));cnt++;
 }
 assert.equal(cnt,171);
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
