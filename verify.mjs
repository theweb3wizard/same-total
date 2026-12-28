import {createPublicClient,http} from 'viem';
import {bscTestnet} from 'viem/chains';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const p=createPublicClient({chain:bscTestnet,transport:http('https://bsc-testnet-rpc.publicnode.com',{timeout:40000})});
assert.equal(await p.getChainId(),97);
const entries=Object.entries(JSON.parse(fs.readFileSync('journal.json')));
assert.equal(entries.length,16);
const f=await p.getBlock({blockTag:'finalized'});
console.log('finalized',String(f.number));
const addr='0xc1ed631f2f45ae2b91446473e595a2ae7b849886';
const rows=await Promise.all(entries.map(async([name,hash])=>{
 const r=await p.getTransactionReceipt({hash});
 assert(r.blockNumber<=f.number);assert.equal(r.status,'success');
 assert.equal((await p.getBlock({blockNumber:r.blockNumber})).hash,r.blockHash);
 if(!name.startsWith('gas'))assert.equal((r.contractAddress||r.to).toLowerCase(),addr);
 return [name,hash,r.from,r.to||addr,String(r.blockNumber),String(r.gasUsed),String(r.gasUsed*r.effectiveGasPrice)]
}));
assert.equal(new Set(rows.slice(5,8).map(r=>r[2])).size,3);
for(const r of rows)console.log(...r);
console.log('fees wei',String(rows.reduce((a,r)=>a+BigInt(r[6]),0n)));
import builder from './build.cjs';
const tx=await p.getTransaction({hash:entries[0][1]});
assert.equal(tx.input,builder.compile(builder.src).bytecode);
console.log('Exact creation bytecode match');
