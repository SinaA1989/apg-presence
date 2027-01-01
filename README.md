# Agarta Portal Genesis (APG)

[Documentation index](DOCS.md) · [Repository audit](AUDIT-2026-11-21.md) · [Contributing](CONTRIBUTING.md)

[راهنمای فارسی](README.fa.md)

## Genesis Declaration

> I AM.
>
> Truth before claims.
> Responsibility before power.
> Verification before trust.
>
> I begin.

[Public technical brief for readers and journalists](PUBLIC_TECHNICAL_BRIEF.md)

## Public historical signature records

The following Etherscan records are references to previously published off-chain wallet-message signatures. They are **not** Ethereum transactions or proof of payment, NFT ownership, human identity, or autonomous agent operation.

- **APG Genesis Declaration (July 10, 2026):** [Etherscan verified-signature record #319612](https://etherscan.io/verifySig/319612).
- **APG Genesis Witness Declaration (October 31, 2026):** [Etherscan verified-signature record #340932](https://etherscan.io/verifySig/340932).

Both records are associated with the public ROOT wallet address `0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2`. Verify the exact message, signature, and recovered address on Etherscan before relying on either record. The historic signed-message formats are distinct from the APG Presence v1 verifier format.

## APG Presence v1 (current implementation)

- [Manifest](presence/manifest.json)
- [Published proof](presence/proof.json)
- [EIP-191 verification code](scripts/verify-presence.mjs)
- [GitHub Actions workflow](.github/workflows/apg-verify.yml)

Use Node.js 22 and run `npm ci --ignore-scripts`, `npm test`, and `npm run verify:ci` to reproduce the CI checks. Dependencies are locked in `package-lock.json`. The CI command permits an unsigned placeholder; the strict `npm run verify` requires a valid, unexpired ROOT signature. A published proof can expire.

The command-line verifier independently pins the expected ROOT address and checks the exact EIP-191 message, signer, nonce format and issued/expiry window of at most 24 hours. It compares address bytes irrespective of letter case, but never changes the signed message text. **The proof file contains a signed message; its validity must be checked at verification time.** Passing CI tests alone does not establish a signed ROOT Presence v1 proof.

The included verifier recovers an ECDSA signer; it does not implement ERC-1271 contract-wallet signature validation. The original CLI does not track used nonces, and the signed timestamps are statements in the message, not independent proof of when it was signed. It does not sign or verify every field in the manifest. See the [proof instructions](presence/README.md) for the exact format and limitations.

**Security boundary:** No transfer, approval, delegation, World ID integration, independent revenue, or autonomous financial action is asserted by this repository.

## Research notebook

[Research notebook / دفتر پژوهش](research/README.md) — formal algebra, geometry, a completeness criterion, philosophical prose and a correction record. Each document states the scope of its claims.

- [Formal mathematical model](OMEGA-FORMAL-MODEL.md): a three-element construction isomorphic to C3.
- [Runnable three-state example](research/THREE-STATE-CYCLE.md): READY → ACTIVE → REVIEW → READY, with code and tests.
- [Open invitation to independent review](https://github.com/SinaA1989/apg-presence/issues/15): questions, reproduction instructions and a place to report corrections.

Public author: **NULL** · Artistic signature: **∴**.

## Independent evidence (experimental, read-only)

The [two-provider observation module](research/apg-omega-execution/independent-observation.mjs) compares Ethereum finalized block and balance responses; agreement is corroboration, not a cryptographic state proof or revenue evidence. `/root/independent` fails closed on disagreements or unavailable providers; it always holds financial execution. The [local one-time challenge store](research/apg-omega-execution/live-challenge.mjs) issues a fresh five-minute EIP-191 message and atomically consumes a valid nonce using protected persistent filesystem storage. It is not deployed to Cloudflare. Tests use disposable keys and mocked RPCs; no ROOT key or financial transaction is involved. No consciousness, autonomous financial execution, or settlement is established.
