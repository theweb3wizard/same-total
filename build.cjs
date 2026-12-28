const fs=require('node:fs'),solc=require('solc'),src=fs.readFileSync('SameTotal97.sol','utf8');
function compile(source){
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{'SameTotal.sol':{content:source}},settings:{evmVersion:'cancun',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}}),{import:s=>({contents:fs.readFileSync('node_modules/'+s,'utf8')})}));
for(const e of out.errors||[])if(e.severity==='error')throw Error(e.formattedMessage);
const a=out.contracts['SameTotal.sol'].SameTotal;
return {abi:a.abi,bytecode:'0x'+a.evm.bytecode.object}
}
module.exports={src,compile};
if(require.main===module)console.log('chain 97 creation bytecode bytes',(compile(src).bytecode.length-2)/2);
