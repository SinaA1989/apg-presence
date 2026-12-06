import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { verifyMessage } from 'ethers';

const ROOT = '0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2';
const evidenceDir = new URL(
  '../evidence/root-presence-2026-12-04-344177/',
  import.meta.url,
);

test('Etherscan #344177 exact archived EIP-191 signature recovers ROOT', () => {
  const message = fs
    .readFileSync(new URL('message.txt', evidenceDir), 'utf8')
    .replace(/\n$/, '');
  const signature = fs
    .readFileSync(new URL('signature.txt', evidenceDir), 'utf8')
    .trim();

  const recovered = verifyMessage(message, signature);

  assert.equal(recovered.toLowerCase(), ROOT.toLowerCase());
});

test('Etherscan #344177 signature fails for a modified message', () => {
  const message = fs
    .readFileSync(new URL('message.txt', evidenceDir), 'utf8')
    .replace(/\n$/, '');
  const signature = fs
    .readFileSync(new URL('signature.txt', evidenceDir), 'utf8')
    .trim();

  const recovered = verifyMessage(`${message}\nmodified`, signature);

  assert.notEqual(recovered.toLowerCase(), ROOT.toLowerCase());
});
