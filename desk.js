import hashes from './journal.json'
import {createPublicClient,http,parseAbi,toHex} from 'viem'
import {bscTestnet} from 'viem/chains'
const $=id=>document.getElementById(id)
const cases=[[1,'Harbour','800.00'],[3,'Crossing','800.00'],[2,'Night bus','800.01']]
let version=0,current
const address='0xc1ed631f2f45ae2b91446473e595a2ae7b849886'
function show(c){
 current=c;version++
 const [id,name,sum]=c, match=id===1
 $('queue').replaceChildren(...cases.map(x=>{
 const b=document.createElement('button');b.className='bill';b.setAttribute('aria-pressed',x===c)
 b.innerHTML='<b>$'+x[2]+'</b>'+x[1]+'<span>ST–00'+x[0]+' · 3 records received</span>'
 b.onclick=()=>show(x);return b}))
 $('tag').textContent=name+' / Recorded reviewer decision'
 $('panel').innerHTML=match?'<h2>Match</h2><p>The submitted terms agree. Continue standard review before approving payment.</p>':'<h2 class="accent">Hold for review</h2><p>Ask the three record owners to reconcile privately. A hold can be a simple typo.</p>'
 $('panel').innerHTML+='<button id="action">'+(match?'Compare the other $800 bill →':'Copy clarification request')+'</button>'
 $('action').onclick=async()=>{if(match)return show(cases[1]);const t='Please reconcile the order, accepted clips and invoice for ST–00'+id+' privately. Confirm when resolved without posting rates here.';const b=$('action');try{await navigator.clipboard.writeText(t);b.textContent='Copied · nothing sent'}catch{b.textContent=t}}
 $('links').innerHTML=['order','delivery','invoice'].map((k,i)=>'<a target="_blank" rel="noopener noreferrer" href="https://testnet.bscscan.com/tx/'+hashes[k+id]+'">'+['Order','Delivery','Invoice'][i]+' ↗</a>').join('')
 $('rows').innerHTML='<tr><td>Buyer</td><td>10</td><td>$80</td><td>—</td></tr><tr><td>Producer</td><td>10</td><td>—</td><td>—</td></tr><tr><td>Editor</td>'+(id===3?'<td>8</td><td>$100</td>':'<td>10</td><td>$80</td>')+'<td>$'+sum+'</td></tr>'
 $('status').textContent='';$('check').disabled=false
}
show(cases[0])
$('check').onclick=async()=>{
 const v=version,id=toHex(current[0],{size:32}),out=$('status')
 $('check').disabled=true;out.textContent='Reading contract and access list…'
 try{
 const p=createPublicClient({chain:bscTestnet,transport:http('https://bsc-testnet-rpc.publicnode.com',{batch:true,retryCount:1,timeout:20000})})
 const abi=parseAbi(['function decision(bytes32) view returns (bytes32)','function handles(bytes32) view returns (bytes32,bytes32,bytes32,bytes32,bytes32,bytes32)'])
 const read=functionName=>p.readContract({address,abi,functionName,args:[id]})
 const [chain,h,raw]=await Promise.all([p.getChainId(),read('decision'),read('handles')])
 if(chain!==97)throw Error()
 const reviewer='0x762ff162211a334e1f18dcd51482baf276a1ff30'
 const allowed=(x,user)=>p.readContract({address:'0x9Adac873Ae2f737AF011f0778305Cff0B220ac36',abi:parseAbi(['function persistAllowed(bytes32,address) view returns (bool)','function isAllowedForDecryption(bytes32) view returns (bool)']),functionName:user?'persistAllowed':'isAllowedForDecryption',args:user?[x,user]:[x]})
 const [yes,...no]=await Promise.all([allowed(h,reviewer),allowed(h,'0x10695290A976c831bB2cf5ceE15A13C68fBF96DA'),allowed(h),...raw.flatMap(x=>[allowed(x,reviewer),allowed(x)])])
 if(!yes||no.some(Boolean))throw Error()
 if(version===v)out.textContent='Live · Reviewer can read the decision and 0 of 6 fields. Deployer lacks decision access. No public decryption grant on these 7 handles. Decision handle '+h
 }catch{if(version===v)out.textContent='Unverified · Could not confirm the expected permissions. Retry or inspect receipts.'}
 finally{if(version===v)$('check').disabled=false}
}
$('encrypt').onclick=async()=>{
 const x=$('amount').value,out=$('proof')
 if(!/^\d{1,7}\.\d{2}$/.test(x)||BigInt(x.replace('.',''))===0n){out.textContent='Enter a positive test amount with two decimal places.';return}
 $('encrypt').disabled=$('amount').disabled=true;out.textContent='Preparing the Zama worker…'
 try{const {encrypt}=await import('./workerproof.js');out.textContent=await encrypt(BigInt(x.replace('.','')))}
 catch{out.textContent='UNVERIFIED · Could not generate a proof. Check connectivity and worker support.'}
 finally{$('encrypt').disabled=$('amount').disabled=false}
}
