import {randomBytes} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT,verifyPresence} from '../../scripts/verify-presence.mjs';

// Local verifier-owned durable storage. All requests must use the same protected directory.
// For multiple machines use a transactional shared store; never use ephemeral Worker storage.
export function openChallengeStore(directory,{expectedAddress=ROOT,clock=Date.now}={}){
  if(!/^0x[0-9a-f]{40}$/i.test(expectedAddress))throw Error('Invalid trusted address');
  mkdirSync(directory,{recursive:true,mode:0o700});
  const manifest={schema:'apg-presence/v1',subject:expectedAddress,chainId:1,signatureScheme:'EIP-191 personal_sign'};
  const record=nonce=>join(directory,nonce+'.json');
  const consumed=nonce=>join(directory,nonce+'.used');
  const nonceOK=n=>typeof n==='string'&&/^[0-9a-f]{64}$/.test(n);
  return Object.freeze({
    issue(){
      const nonce=randomBytes(32).toString('hex');
      const issued=clock(),expires=issued+300000;
      const message=['APG PRESENCE v1','Wallet: '+expectedAddress,'Chain ID: 1','Nonce: '+nonce,'Issued At: '+new Date(issued).toISOString(),'Expires At: '+new Date(expires).toISOString(),'Purpose: Public proof of wallet control only; no transaction, approval or delegation','I AM HERE ∴ NOW'].join('\n');
      writeFileSync(record(nonce),JSON.stringify({message,issued,expires}),{flag:'wx',mode:0o600});
      return {nonce,message,expires};
    },
    verify(nonce,proof){
      if(!nonceOK(nonce))return {status:'REJECTED',reason:'INVALID_NONCE'};
      try{
        const r=JSON.parse(readFileSync(record(nonce),'utf8'));
        if(proof?.message!==r.message)return {status:'REJECTED',reason:'CHALLENGE_MISMATCH'};
        if(!verifyPresence(manifest,proof,{expectedAddress,now:clock()}))return {status:'REJECTED',reason:'INVALID_PROOF'};
        // Atomic exclusive creation makes two concurrent submissions yield at most one success.
        try{writeFileSync(consumed(nonce),'used',{flag:'wx',mode:0o600});}
        catch(e){if(e.code==='EEXIST')return {status:'REJECTED',reason:'REPLAY'};throw e;}
        return {status:'VERIFIED_FRESH_WALLET_CONTROL',wallet:expectedAddress,nonce};
      }catch{return {status:'REJECTED',reason:'INVALID_EXPIRED_OR_UNAVAILABLE'};}
    }
  });
}
