const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(require('node:path').join(__dirname,file),'utf8');
const env = vm.createContext({});
vm.runInContext(read('estimates.js')+'\n'+read('app.js'),env);
const tables = require('./estimates.js');
test('51 estimates in plot bounds, ordered doses and exact interval mapping',()=>{
  let count=0;
  for (const [key,rows] of Object.entries(tables)) {
    for (const [e,[min,max]] of [[.5,2.5],[0,7],[0,6]].entries()) {
      env.points(key,e).forEach(({dose,rr,low,high},i)=>{
        assert.ok(dose>(rows[i-1]?.[0]??0) && dose===rows[i][0]);
        assert.deepEqual([rr,low,high],rows[i].slice(1+3*e,4+3*e));
        assert.ok(min<=low && low<=rr && rr<=high && high<=max);
        count++;
      });
    }
  }
  assert.equal(count,51);
  assert.equal(env.points('ven',0).find(p=>p.dose===300).high,1.95);
});
test('reject invalid selections and inverted limits',()=>{
  for(const key of ['constructor','other'])assert.throws(()=>env.points(key,0),/Selection/);
  for(const e of [-1,3,1.5])assert.throws(()=>env.points('ven',e),/Selection/);
  const bad=vm.createContext({tables:{ven:[[1,1,2,1]]}});
  vm.runInContext(read('app.js'),bad);
  assert.throws(()=>bad.points('ven',0),/Interval/);
});
test('local assets, credit and language',()=>{
  const html=read('index.html');
  assert.match(html,/default-src 'none'/);
  assert.match(html,/creativecommons.org\/licenses\/by\/4.0/);
  assert.deepEqual([...html.matchAll(/src="([^"]+)"/g)].map(m=>m[1]),['estimates.js','app.js']);
  assert.equal(vm.runInContext('outcomes()',env)[0],'Ansprechen');
  vm.runInContext('en=true',env);
  assert.equal(vm.runInContext('outcomes()',env)[2],'All-cause dropout');
});
