// Offline decision engine. No signer, network, or transaction execution.
export function evaluate({gross, costs, riskApproved=false, evidenceVerified=false, independentRevenue=false}={}) {
  if (![gross,costs].every(x=>typeof x==='bigint' && x>=0n)) return {decision:'HOLD',reason:'invalid amounts'};
  if (evidenceVerified !== true || riskApproved !== true || independentRevenue !== true) return {decision:'HOLD',reason:'unverified prerequisites'};
  const net=gross-costs;
  if(net<=0n) return {decision:'HOLD',reason:'nonpositive net'};
  return {decision:'PROPOSE_ONLY',net:net.toString(),settlement:'UNVERIFIED'};
}
