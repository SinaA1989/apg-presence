import { observeRoot } from "../apg-omega-execution/independent-observation.mjs";
import { evaluate } from "../apg-omega-execution/engine.mjs";

const ROOT = "0xC124e0B40d3AFA80836c146EB2919b617b4d6CB2";
const RPC = "https://ethereum-rpc.publicnode.com";
const POLICY = Object.freeze({ mode: "READ_ONLY", signing: false, financialExecution: false, settlement: "UNVERIFIED" });
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function readRpc(fetcher, method, params, source = RPC) {
  const response = await fetcher(source, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error("RPC unavailable");
  const data = await response.json();
  if (data.error || data.id !== 1 || !("result" in data)) throw new Error("RPC rejected request");
  return data.result;
}

const quantity = /^0x(?:0|[1-9a-f][0-9a-f]*)$/i;
const hash = /^0x[0-9a-f]{64}$/i;
export function makeWorker(fetcher = globalThis.fetch) {
  return {
    async fetch(request) {
      if (request.method !== "GET") return json({ error: "METHOD_NOT_ALLOWED", ...POLICY }, 405);
      const path = new URL(request.url).pathname;
      if (path === "/" || path === "/health") {
        const decision = evaluate({ gross: 0n, costs: 0n, independentRevenue: false, evidenceVerified: false, riskApproved: false });
        return json({ service: "APG_OMEGA", engine: "LOADED", decision, ...POLICY });
      }
      if (path === "/root/independent") {
        const observation = await observeRoot({root: ROOT, sources: [RPC, "https://eth.llamarpc.com"], readRpc: (source, method, params) => readRpc(fetcher, method, params, source)});
        return json({service: "APG_OMEGA", ...observation, ...POLICY, decision: "HOLD", reasonForHold: "NO_VERIFIED_INDEPENDENT_REVENUE"}, observation.observation === "UNKNOWN" ? 503 : 200);
      }
      if (path !== "/root") return json({ error: "NOT_FOUND", ...POLICY }, 404);
      try {
        const chain = await readRpc(fetcher, "eth_chainId", []);
        if (chain !== "0x1") throw new Error("wrong chain");
        const block = await readRpc(fetcher, "eth_getBlockByNumber", ["finalized", false]);
        if (!block || !quantity.test(block.number) || !hash.test(block.hash)) throw new Error("invalid block");
        const balance = await readRpc(fetcher, "eth_getBalance", [ROOT, block.number]);
        if (!quantity.test(balance)) throw new Error("invalid balance");
        const check = await readRpc(fetcher, "eth_getBlockByNumber", [block.number, false]);
        if (!check || check.hash !== block.hash || check.number !== block.number) throw new Error("block mismatch");
        return json({ service: "APG_OMEGA", chainId: 1, root: ROOT, source: RPC, block: block.number, blockHash: block.hash, balanceWei: BigInt(balance).toString(), observation: "SINGLE_RPC_READ", independentRevenue: "UNKNOWN", ...POLICY });
      } catch {
        return json({ service: "APG_OMEGA", observation: "UNKNOWN", independentRevenue: "UNKNOWN", ...POLICY }, 503);
      }
    }
  };
}
export default makeWorker();
