/* Read-only observation; two provider responses are not a cryptographic state proof. */
export async function observeRoot({readRpc, root, sources, now=Date.now()}){
  const q=/^0x(?:0|[1-9a-f][0-9a-f]*)$/i, h=/^0x[0-9a-f]{64}$/i;
  const unknown=reason=>({observation:"UNKNOWN",reason,independentRevenue:"UNKNOWN",financialExecution:false,settlement:"UNVERIFIED"});
  try{
    if(!Array.isArray(sources)||sources.length!==2||new Set(sources).size!==2||!/^0x[0-9a-f]{40}$/i.test(root))return unknown("INVALID_CONFIGURATION");
    const chains=await Promise.all(sources.map(s=>readRpc(s,"eth_chainId",[])));
    if(chains.some(c=>c!=="0x1"))return unknown("WRONG_CHAIN");
    const valid=b=>b&&q.test(b.number)&&h.test(b.hash)&&q.test(b.timestamp);
    const tips=await Promise.all(sources.map(s=>readRpc(s,"eth_getBlockByNumber",["finalized",false])));
    if(!tips.every(valid))return unknown("INVALID_FINALIZED_BLOCK");
    const heights=tips.map(b=>BigInt(b.number));
    if((heights[0]>heights[1]?heights[0]-heights[1]:heights[1]-heights[0])>128n)return unknown("FINALITY_LAG");
    const height="0x"+(heights[0]<heights[1]?heights[0]:heights[1]).toString(16);
    const blocks=await Promise.all(sources.map(s=>readRpc(s,"eth_getBlockByNumber",[height,false])));
    if(!blocks.every(b=>valid(b)&&b.number===height)||blocks[0].hash.toLowerCase()!==blocks[1].hash.toLowerCase()||BigInt(blocks[0].timestamp)!==BigInt(blocks[1].timestamp))return unknown("BLOCK_DISAGREEMENT");
    const age=now-Number(BigInt(blocks[0].timestamp))*1000;
    if(!Number.isFinite(age)||age<0||age>3600000)return unknown("STALE_BLOCK");
    const blockHash=blocks[0].hash;
    const balances=await Promise.all(sources.map(s=>readRpc(s,"eth_getBalance",[root,{blockHash,requireCanonical:true}])));
    if(!balances.every(b=>typeof b==="string"&&q.test(b))||BigInt(balances[0])!==BigInt(balances[1]))return unknown("BALANCE_DISAGREEMENT");
    const checks=await Promise.all(sources.map(s=>readRpc(s,"eth_getBlockByNumber",[height,false])));
    if(!checks.every(b=>valid(b)&&b.number===height&&b.hash.toLowerCase()===blockHash.toLowerCase()))return unknown("BLOCK_CHANGED");
    return {observation:"TWO_RPC_AGREEMENT",chainId:1,root,block:height,blockHash,balanceWei:BigInt(balances[0]).toString(),sources:[...sources],independentRevenue:"UNKNOWN",financialExecution:false,settlement:"UNVERIFIED"};
  }catch{return unknown("RPC_FAILURE")}
}
