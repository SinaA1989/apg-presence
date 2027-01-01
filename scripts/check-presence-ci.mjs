// Repository integrity check only. Never grants current authorization.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { presenceStatus, verifyPresence, ROOT } from './verify-presence.mjs';

export function committedProofStatus(manifest, proof, {expectedAddress=ROOT, now=Date.now()}={}) {
  if (!Number.isFinite(now)) throw Error('Invalid verification clock');
  try {
    return presenceStatus(manifest, proof, {expectedAddress, now});
  } catch (error) {
    if (error.message !== 'Proof expired or not yet valid') throw error;
    const issued = Date.parse(/^Issued At: (.+)$/m.exec(proof.message)?.[1] ?? '');
    const expires = Date.parse(/^Expires At: (.+)$/m.exec(proof.message)?.[1] ?? '');
    if (!Number.isFinite(issued) || !Number.isFinite(expires) || now < expires) throw error;
    // The existing strict verifier checks canonical message, time window, and
    // recovered signer. This historical reference is only for integrity,
    // never a claim of present control or trusted timestamp of signing.
    verifyPresence(manifest, proof, {expectedAddress, now: issued});
    return 'EXPIRED';
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const manifest = JSON.parse(readFileSync('presence/manifest.json', 'utf8'));
    const proof = JSON.parse(readFileSync('presence/proof.json', 'utf8'));
    const status = committedProofStatus(manifest, proof);
    console.log(JSON.stringify({check:'COMMITTED_PROOF_INTEGRITY',status,currentPresenceVerified:status==='VERIFIED',financialAuthorization:false}));
    if (status !== 'VERIFIED') console.log('CURRENT PRESENCE NOT VERIFIED; owner signature required for fresh proof.');
  } catch (error) {
    console.error('INVALID COMMITTED PROOF:',error.message);
    process.exitCode = 1;
  }
}
