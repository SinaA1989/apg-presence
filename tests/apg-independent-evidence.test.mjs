import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Wallet} from 'ethers';
import {openChallengeStore} from '../research/apg-omega-execution/live-challenge.mjs';
import {observeRoot} from '../research/apg-omega-execution/independent-observation.mjs';
import {makeWorker} from '../research/apg-worker-preview/worker.mjs';

test('fresh exact signature accepted once, persistent replay rejected, wrong signer and expired rejected',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'apg-challenge-'));
  try{
    const wallet=Wallet.createRandom(),wrong=Wallet.createRandom();
    let now=1700000000000;
    const options={expectedAddress:wallet.address,clock:()=>now};
    let store=openChallengeStore(dir,options);
    const ch=store.issue(),other=store.issue();
    const proof={schema:'apg-presence-proof/v1',message:ch.message,signature:await wallet.signMessage(ch.message)};
    assert.equal(store.verify(other.nonce,proof).reason,'CHALLENGE_MISMATCH');
    assert.equal(store.verify(ch.nonce,{...proof,signature:await wrong.signMessage(ch.message)}).status,'REJECTED');
    assert.equal(store.verify(ch.nonce,proof).status,'VERIFIED_FRESH_WALLET_CONTROL');
    store=openChallengeStore(dir,options);
    assert.equal(store.verify(ch.nonce,proof).reason,'REPLAY');
    assert.equal(store.verify('../x',proof).reason,'INVALID_NONCE');
    const late={schema:proof.schema,message:other.message,signature:await wallet.signMessage(other.message)};
    now+=300000;
    assert.equal(store.verify(other.nonce,late).status,'REJECTED');
  }finally{rmSync(dir,{recursive:true,force:true});}
});

const root='0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2',sources=['A','B'],now=1700000000000;
function mock(mode={}){
  let reads=0;
  return async(s,m,p)=>{
    if(mode.fail)throw Error('offline');
    if(m==='eth_chainId')return s==='B'&&mode.chain?mode.chain:'0x1';
    if(m==='eth_getBalance'){assert.equal(p[1].requireCanonical,true);return s==='B'&&mode.balance?mode.balance:'0x10';}
    if(m==='eth_getBlockByNumber'){
      if(s==='B'&&p[0]!=='finalized')reads++;
      return {number:p[0]==='finalized'?(s==='B'&&mode.lag?'0x200':'0x100'):p[0],hash:s==='B'&&(mode.hash||mode.reorg&&reads>1)?mode.hash||'0x'+'b'.repeat(64):'0x'+'a'.repeat(64),timestamp:'0x'+(Math.floor(now/1000)-(mode.stale?4000:800)).toString(16)};
    }
    throw Error('unexpected method');
  };
}
for(const [name,mode,expected] of [
 ['agreement',{},'TWO_RPC_AGREEMENT'],['wrong chain',{chain:'0x2'},'WRONG_CHAIN'],['balance mismatch',{balance:'0x11'},'BALANCE_DISAGREEMENT'],['hash mismatch',{hash:'0x'+'b'.repeat(64)},'BLOCK_DISAGREEMENT'],['stale',{stale:true},'STALE_BLOCK'],['offline',{fail:true},'RPC_FAILURE'],['lag',{lag:true},'FINALITY_LAG'],['changed block',{reorg:true},'BLOCK_CHANGED'],['duplicate source',{duplicate:true},'INVALID_CONFIGURATION']
]){
 test('observation: '+name,async()=>{
   const out=await observeRoot({root,sources:mode.duplicate?['A','A']:sources,readRpc:mock(mode),now});
   assert.equal(out.reason||out.observation,expected);
   assert.equal(out.financialExecution,false);
   assert.equal(out.independentRevenue,'UNKNOWN');
   assert.equal(out.settlement,'UNVERIFIED');
 });
}
test('worker independent route fails closed when sources unavailable',async()=>{
 const worker=makeWorker(async()=>{throw Error('offline');});
 const response=await worker.fetch(new Request('https://preview.invalid/root/independent'));
 assert.equal(response.status,503);
 const out=await response.json();
 assert.equal(out.observation,'UNKNOWN');
 assert.equal(out.decision,'HOLD');
 assert.equal(out.financialExecution,false);
});
