import {ZamaSDK} from '@zama-fhe/sdk';
import {bscTestnet as chain} from '@zama-fhe/sdk/chains';import {web} from '@zama-fhe/sdk/web';
import {createConfig} from '@zama-fhe/sdk/viem';
import {createWalletClient,createPublicClient,http,getContractAddress} from 'viem';
import {bscTestnet} from 'viem/chains';
import {generatePrivateKey,privateKeyToAccount} from 'viem/accounts';
const fresh=()=>privateKeyToAccount(generatePrivateKey()).address;
const contractAddress='0xc1ed631f2f45ae2b91446473e595a2ae7b849886';
const rpc='https://bsc-testnet-rpc.publicnode.com';
const publicClient=createPublicClient({chain:bscTestnet,transport:http(rpc)});
export async function encrypt(total){

const sdk=new ZamaSDK(createConfig({chains:[{...chain,network:rpc}],publicClient,walletClient:createWalletClient({chain:bscTestnet,transport:http(rpc),account:fresh()}),relayers:{97:web({offloadEncrypt:true})}}));
if(await publicClient.getChainId()!==97) throw Error('wrong network');

try{const row=[10n,8000n,total];
 const values=row.map((value,i)=>({value,type:i===2?'euint64':'euint32'}));
 const {encryptedValues,inputProof}=await sdk.encrypt({values,contractAddress,userAddress:fresh()});
 if(encryptedValues.length!==row.length||!inputProof||inputProof==='0x')throw Error('empty result');

return 'PASS · Encrypted in a browser worker. Three handles and a '+((inputProof.length-2)/2)+' byte proof. No invoice submitted. '+encryptedValues[2]
}finally{sdk.dispose()}
}
