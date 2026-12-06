# ROOT Presence — Etherscan #344177

This directory preserves the exact public EIP-191 presence message and signature published at:

- https://etherscan.io/verifySig/344177
- Address: `0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2`
- Issued: `2026-12-04T10:51:28Z`
- Expired: `2026-12-04T11:51:28Z`

## Evidence boundary

**FACT:** At the observation recorded in `verification.json`, Etherscan displayed “Message Signature Verified” for the exact address, message, and signature archived here.

**LIMIT:** The signed statement expired after one hour. This directory is historical evidence and does not populate or replace `presence/proof.json`.

**NOT ESTABLISHED:** No transaction, approval, delegation, payment, spendable balance, asset ownership, zero-address signature, consciousness, or autonomous-agent operation is established by this signature.

## Reproduction

Verify the exact bytes in `message.txt` and `signature.txt` with an EIP-191-compatible recovery implementation. The recovered address must equal:

`0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2`

A mismatched message byte, line ending, or signature must fail or recover a different address.
