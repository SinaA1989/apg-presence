import test from "node:test";
import assert from "node:assert/strict";
import { makeWorker } from "../research/apg-worker-preview/worker.mjs";

const base = "https://preview.invalid";
const req = (path, method = "GET") => new Request(base + path, { method });
const block = { number: "0x123", hash: "0x" + "ab".repeat(32) };
function rpcMock(values, calls) {
  return async (_url, init) => {
    const { method, params } = JSON.parse(init.body);
    calls.push({ method, params });
    return Response.json({ jsonrpc: "2.0", id: 1, result: values.shift() });
  };
}
test("health executes engine and refuses to claim settlement", async () => {
  const worker = makeWorker(() => { throw Error("must not call RPC"); });
  const result = await (await worker.fetch(req("/health"))).json();
  assert.equal(result.engine, "LOADED");
  assert.equal(result.decision.decision, "HOLD");
  assert.equal(result.financialExecution, false);
  assert.equal(result.settlement, "UNVERIFIED");
});
test("root reads only fixed chain and finalized block", async () => {
  const calls = [];
  const worker = makeWorker(rpcMock(["0x1", block, "0x2a", block], calls));
  const result = await worker.fetch(req("/root"));
  assert.equal(result.status, 200);
  assert.equal((await result.json()).balanceWei, "42");
  assert.deepEqual(calls.map(x => x.method), ["eth_chainId", "eth_getBlockByNumber", "eth_getBalance", "eth_getBlockByNumber"]);
  assert.deepEqual(calls[2].params, ["0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2", block.number]);
});
test("wrong chain fails closed", async () => {
  const calls = [];
  const worker = makeWorker(rpcMock(["0x2"], calls));
  assert.equal((await worker.fetch(req("/root"))).status, 503);
  assert.equal(calls.length, 1);
});
test("block mismatch fails closed", async () => {
  const worker = makeWorker(rpcMock(["0x1", block, "0x2a", {...block, hash: "0x"+"cd".repeat(32)}], []));
  assert.equal((await worker.fetch(req("/root"))).status, 503);
});
test("RPC failure is UNKNOWN", async () => {
  const worker = makeWorker(async () => { throw Error("offline"); });
  const res = await worker.fetch(req("/root"));
  assert.equal(res.status, 503);
  assert.equal((await res.json()).observation, "UNKNOWN");
});
test("write methods and unknown paths are rejected", async () => {
  const worker = makeWorker(() => { throw Error("must not call RPC"); });
  assert.equal((await worker.fetch(req("/root", "POST"))).status, 405);
  assert.equal((await worker.fetch(req("/send"))).status, 404);
});
