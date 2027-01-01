# APG Ω read-only Worker preview

This is an isolated integration prototype built on the offline proposal engine in PR #24. It does not replace the live Hello World Worker. No wallet access, signature, approval, transaction broadcast, scheduler, or settlement is implemented.

- GET /health: invokes the actual engine with unverified prerequisites; HOLD is intentional.
- GET /root: checks Ethereum chain ID, reads native ETH balance at a finalized block from one public RPC, and rechecks the block hash. This is a single-source observation, not proof of independent revenue or spendability. RPC failure returns UNKNOWN.
- All non-GET methods and other paths are rejected.

Run `node --test tests/apg-worker-preview.test.mjs` locally. Test RPC responses are fixtures, not live financial evidence.

Separate Worker name: apg-omega-readonly-preview. Before deployment, review the build settings, authorization, traffic exposure, and RPC limits; this draft does not configure or deploy production. The nested Wrangler config intentionally avoids modifying the existing root production build configuration. Keep existing main and production unchanged until review.
