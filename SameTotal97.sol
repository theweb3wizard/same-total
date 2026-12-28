// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {FHE, externalEuint32, externalEuint64, euint32, euint64, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {CoprocessorConfig} from "@fhevm/solidity/lib/Impl.sol";

// Synthetic single-line invoices only. No settlement or admin override.
contract SameTotal {
    address immutable issuer;
    struct Job {
        address[4] roles;
        uint64 end;
        uint8 slots;
        euint32 ordered;
        euint32 price;
        euint32 delivered;
        euint32 billed;
        euint32 rate;
        euint64 total;
        ebool result;
    }
    mapping(bytes32=>Job) private jobs;
    mapping(bytes32=>bool) private consumed;
    constructor() { issuer=msg.sender; 
require(block.chainid==97);
FHE.setCoprocessor(CoprocessorConfig(
0x9Adac873Ae2f737AF011f0778305Cff0B220ac36,
0x24f6bBCd97E2FE90E43cb9C32B89A9828d8Ece08,
0x1F7CAD0c05fDED5F988683AdfDB4F242b310cdcB)); }
    function open(bytes32 id,address[4] calldata roles,uint64 end) external {
        require(msg.sender==issuer && id!=0 && jobs[id].end==0 && end>block.timestamp,"job");
        for(uint i; i<4; i++){
            require(roles[i]!=address(0),"zero");
            for(uint k;k<i;k++) require(roles[i]!=roles[k],"distinct");
        }
        jobs[id].roles=roles;
        jobs[id].end=end;
    }
    function enter(bytes32 id,uint8 role) private returns(Job storage j){
        j=jobs[id];
        require(block.timestamp<j.end,"expired");
        require(msg.sender==j.roles[role],"role");
        uint8 bit=uint8(1)<<role;
        require(j.slots & bit == 0,"duplicate");
        j.slots |= bit;
    }
    function take(bytes32 h) private {
        require(!consumed[h],"reuse");
        consumed[h]=true;
    }
    function read32(externalEuint32 a, bytes calldata proof) private returns(euint32 x){
        take(externalEuint32.unwrap(a));
        x=FHE.fromExternal(a,proof);
        FHE.allowThis(x);
    }
    function order(bytes32 id,externalEuint32 n,externalEuint32 p,bytes calldata proof) external {
        Job storage j=enter(id,0);
        j.ordered=read32(n,proof);
        j.price=read32(p,proof);
        finish(j);
    }
    function delivery(bytes32 id,externalEuint32 n,bytes calldata proof) external {
        Job storage j=enter(id,1);
        j.delivered=read32(n,proof);
        finish(j);
    }
    function invoice(bytes32 id,externalEuint32 n,externalEuint32 p,externalEuint64 t,bytes calldata proof) external {
        Job storage j=enter(id,2);
        j.billed=read32(n,proof);
        j.rate=read32(p,proof);
        take(externalEuint64.unwrap(t));
        j.total=FHE.fromExternal(t,proof);
        FHE.allowThis(j.total);
        finish(j);
    }
    function finish(Job storage j) private {
        if(j.slots!=7) return;
        ebool ok=FHE.and(FHE.gt(j.ordered,0),FHE.gt(j.price,0));
        ok=FHE.and(ok,FHE.eq(j.ordered,j.delivered));
        ok=FHE.and(ok,FHE.eq(j.ordered,j.billed));
        ok=FHE.and(ok,FHE.eq(j.price,j.rate));
        euint64 expected=FHE.mul(FHE.asEuint64(j.billed),FHE.asEuint64(j.rate));
        j.result=FHE.and(ok,FHE.eq(expected,j.total));
        FHE.allowThis(j.result);
        FHE.allow(j.result,j.roles[3]);
    }
    function decision(bytes32 id) external view returns(ebool){
        require(jobs[id].slots==7,"incomplete");
        return jobs[id].result;
    }
    // A ciphertext handle is not a plaintext. Expose it to exercise access checks.
    function handles(bytes32 id) external view returns(euint32,euint32,euint32,euint32,euint32,euint64){
        Job storage j=jobs[id];
        return (j.ordered,j.price,j.delivered,j.billed,j.rate,j.total);
    }
}
