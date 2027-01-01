import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../research/apg-omega-execution/engine.mjs';
const good={gross:100n,costs:10n,riskApproved:true,evidenceVerified:true,independentRevenue:true};
test('positive scenario proposes only',()=>assert.deepEqual(evaluate(good),{decision:'PROPOSE_ONLY',net:'90',settlement:'UNVERIFIED'}));
test('missing evidence holds',()=>assert.equal(evaluate({...good,evidenceVerified:false}).decision,'HOLD'));
test('principal return holds',()=>assert.equal(evaluate({...good,independentRevenue:false}).decision,'HOLD'));
test('loss holds',()=>assert.equal(evaluate({...good,costs:101n}).decision,'HOLD'));
test('missing approval holds',()=>assert.equal(evaluate({...good,riskApproved:false}).decision,'HOLD'));
test('invalid input holds',()=>assert.equal(evaluate({}).decision,'HOLD'));

test('all three gates reject non-boolean truthy inputs',()=>{
  const invalid=['false','true',1,-1,1n,[],{},new Boolean(true),null,undefined,0,false];
  for(const field of ['riskApproved','evidenceVerified','independentRevenue']){
    for(const value of invalid) assert.equal(evaluate({...good,[field]:value}).decision,'HOLD',field+': '+String(value));
  }
});
test('zero net is HOLD and never a settlement',()=>assert.equal(evaluate({...good,costs:100n}).decision,'HOLD'));
