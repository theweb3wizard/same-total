const assert=require('node:assert/strict');
const {ethers,fhevm,network}=require('hardhat');
const {FhevmType:T}=require('@fhevm/hardhat-plugin');
const max=4294967295n;
const valid=[10n,8000n,10n,10n,8000n,80000n];
function schema(a){
 if(a.length!==6 || a.some((v,i)=>typeof v!=='bigint'||v<0n||v>(i===5?2n**64n-1n:max)))throw Error('invalid');
}
function cents(x){
 if(typeof x!=='string'||!/^\d+\.\d{2}$/.test(x))throw Error('cents');
 return BigInt(x.replace('.',''));
}
describe('Same Total | Zama Hardhat MOCK ONLY',function(){
 this.timeout(120000);
 let owner,buyer,producer,supplier,reviewer,stranger,c,address,roles,seq=0;
 before(async()=>{
  assert.equal(network.name,'hardhat');
  [owner,buyer,producer,supplier,reviewer,stranger]=await ethers.getSigners();
  roles=[buyer,producer,supplier,reviewer].map(x=>x.address);
  c=await ethers.deployContract('SameTotal');await c.waitForDeployment();address=await c.getAddress();
  await fhevm.assertCoprocessorInitialized(c,'SameTotal');
 });
 const deadline=async()=> (await ethers.provider.getBlock('latest')).timestamp+3600;
 async function open(r=roles){let id=ethers.id(String(++seq));await(await c.open(id,r,await deadline())).wait();return id}
 async function encode(w,vals){
  const x=fhevm.createEncryptedInput(address,w.address);
  vals.forEach((v,i)=>i===2?x.add64(v):x.add32(v));
  const z=await x.encrypt();return [...z.handles,z.inputProof]
 }
 async function run(a,r=roles){
  schema(a);const id=await open(r);
  const calls=[[supplier,'invoice',a.slice(3)],[buyer,'order',a.slice(0,2)],[producer,'delivery',[a[2]]]];
  for(const [w,fn,v] of calls)await (await c.connect(w)[fn](id,...await encode(w,v))).wait();
  return [id,await c.decision(id)]
 }
 const read=(h,w)=>fhevm.userDecryptEbool(h,address,w);
 const deny=async task=>assert.rejects(task,/not allowed|not authorized|not authorized to decrypt|not ACL|does not have permission/i);
 it('rejects invalid cents, fractions, negative, out-of-range and missing fields',()=>{
  assert.equal(cents('800.01'),80001n);
  for(const x of ['800.001','1e9','-1.00','',null])assert.throws(()=>cents(x),/cents/);
  for(const x of [[],[...valid.slice(0,5),2n**64n],...[null,-1n,0.1,max+1n].map(v=>[v,...valid.slice(1)])])assert.throws(()=>schema(x),/invalid/);
 });
 for(const [name,a,expected] of [
  ['correct',valid,true],['same total changed terms',[10n,8000n,10n,8n,10000n,80000n],false],
  ['one cent inflated',[...valid.slice(0,5),80001n],false],['underclaim',[...valid.slice(0,5),79999n],false],
  ['short delivery',[10n,8000n,9n,...valid.slice(3)],false],['rate only',[10n,8000n,10n,10n,8001n,80000n],false],['units only',[10n,8000n,10n,9n,8000n,80000n],false],
  ['2^32 product',[65536n,65536n,65536n,65536n,65536n,4294967296n],true],
  ['truncated to zero',[65536n,65536n,65536n,65536n,65536n,0n],false],['zero units',[0n,8000n,0n,0n,8000n,0n],false],
  ['zero rate',[10n,0n,10n,10n,0n,0n],false],['wide product',[max,max,max,max,max,max*max],true],
  ['truncated product',[max,max,max,max,max,1n],false]]){
  it(name+' => '+(expected?'match':'hold'),async()=>{const [,h]=await run(a);assert.equal(await read(h,reviewer),expected)})
 }
 it('denies 5 non-reviewers and all 6 raw fields to reviewer',async()=>{
  const [id,h]=await run(valid);
  for(const w of [buyer,supplier,producer,stranger,owner])await deny(read(h,w));
  for(const [i,v] of (await c.handles(id)).entries())await deny(fhevm.userDecryptEuint(i===5?T.euint64:T.euint32,v,address,reviewer));
  assert.equal(await read(h,reviewer),true);
 });
 it('new job reviewer cannot read old result and vice versa',async()=>{
  const [,a]=await run(valid),[,b]=await run(valid,[...roles.slice(0,3),stranger.address]);
  await deny(read(a,stranger));await deny(read(b,reviewer));assert.equal(await read(b,stranger),true);
 });
 it('rejects duplicate jobs, role collision, wrong caller, incomplete, reused slot and cross-job replay',async()=>{
  const id=await open(),next=await open(),x=await encode(buyer,[10n,8000n]);
  await assert.rejects(c.open(id,roles,await deadline()),/job/);
  await assert.rejects(c.open(ethers.id('bad'),roles.map(()=>roles[0]),await deadline()),/distinct/);
  await assert.rejects(c.connect(stranger).order(id,...x),/role/);
  await assert.rejects(c.decision(id),/incomplete/);
  await(await c.connect(buyer).order(id,...x)).wait();
  await assert.rejects(c.connect(buyer).order(id,...x),/duplicate/);
  await assert.rejects(c.connect(buyer).order(next,...x),/reuse/);
 });
 it('rejects proof bound to another signer',async()=>{
  const id=await open();await assert.rejects(c.connect(buyer).order(id,...await encode(stranger,[10n,8000n])),/InvalidSigner|InvalidUser|invalid.*proof/i);
 });
 it('expired job never yields decision',async()=>{
  const id=await open();await network.provider.send('evm_increaseTime',[3601]);
  await assert.rejects(c.connect(producer).delivery(id,...await encode(producer,[10n])),/expired/);
  await assert.rejects(c.decision(id),/incomplete/);
 });
});
