# Same Total
[Watch the captioned 30-second replay](replay.mp4) · [Testnet contract](https://testnet.bscscan.com/address/0xc1ed631f2f45ae2b91446473e595a2ae7b849886)

**Would you approve both $800 invoices?** A film grant reviewer needs to know whether an editor billed the agreed terms for the work accepted. Asking for every rate card creates another copy of commercially sensitive terms. Checking only the total misses a change from ten clips at $80 to eight at $100.

[Contract on BSC testnet](https://testnet.bscscan.com/address/0xc1ed631f2f45ae2b91446473e595a2ae7b849886) · [Changed terms receipt](https://testnet.bscscan.com/tx/0xa8ca2aba1ff8fda70849ab494deaf3103452a3c86004ab3fc3c9fa0b0e97c3c3) · [Zama protocol](https://docs.zama.org/protocol) · [BNB Chain](https://docs.bnbchain.org/)

## Run locally
Use Node 22.16+ and npm. Run the following commands.

    npm ci
    node verify.mjs
    npx vite build --base=./
    npx vite preview --host 127.0.0.1

Open the localhost URL printed by Vite. Serve the contents of dist over HTTPS for a hosted demo. Allow JS workers, WASM and outbound access to the Zama services and PublicNode. The worker is a large on-demand download. No wallet or secrets needed. To isolate the local mock, run bash test-mock.sh from a clean checkout. The mock uses the 31337 configuration and older library pinned in its own lockfile. The deployed version uses solc 0.8.30, Cancun, optimizer 200 and @fhevm/solidity 0.13.4. build.cjs compiles SameTotal97.sol using the original source unit name.

## Try the review
1. Open Harbour. Buyer ordered 10 × $80, producer accepted 10, editor billed 10 × $80 and claimed $800. Recorded match. Continue ordinary checks.
2. Compare Crossing. Same order and delivery, editor billed 8 × $100. Recorded hold. Copy a neutral clarification request. Nothing is sent.
3. Inspect Night bus. Correct quantities and rate, claimed $800.01. Recorded hold. Reveal the fictional fixtures to see why. A real reviewer would have no such reveal.
4. Check permissions. The browser reads chain 97, the selected decision and six encrypted handles, then queries the Zama ACL for the reviewer, deployer and public grants. Switching cases clears stale results. A network failure leaves access unverified.
5. Encrypt 800.01. Inspect the fresh invoice handle and proof length. Try 0.00 to check validation. This isolated worker exercise never writes to chain or changes a case. No live case creation or private signing in the public interface.

## How it works
An immutable issuer opens a job with a deadline and four distinct addresses. Order, delivery and invoice each accept one authorized submission. Zama validates external encrypted inputs. Consumed handles cannot be reused. The final arrival triggers encrypted positive-value checks, equality of all quantities and both prices, and multiplication widened to 64 bits before checking cents. The contract retains computation rights. Only the designated reviewer receives a user grant for the resulting bit. No payments or upgrades.

Signatures alone can establish authorship but checking signed plaintext centrally exposes all terms to that operator. FHE lets parties share one inspectable rule without giving that operator plaintext. A trusted internal team may prefer ordinary software. The strongest fit is independent organizations unwilling to pool records. Demand and willingness to pay remain hypotheses.

## What was measured
See chain.log and journal.json for 16 finalized receipts including deployment, three test gas transfers and four calls per case. verify.mjs checks canonical blocks, status, destination for contract calls, and exact creation bytecode. In access.log jobs 1, 2, 3 produced true, false, false. Each had one SDK denial for the issuer reading the bit and six for the reviewer reading fields. These are observations from controlled test identities. No signing material included. Receipt verification cannot reproduce a private decryption. See local.log for 19 mock tests and browser.log for Crossing in Chromium, with screenshots at 390 and 1280 pixels. The test harness pinned the environment proxy certificate. Repeat on the final HTTPS origin.

## Boundaries
Synthetic data only. All roles were operated by one tester. Distinct addresses do not establish independent people, valid delivery, correct currency or unique economic obligations. Participants can collude. Known totals and counts can reveal rates. Timing, senders, handles and service metadata remain observable. Trust includes the client, issuer role assignment, RPC, Zama infrastructure and key management. A reviewer can share results. New jobs can probe terms. Consumed handles do not bind fresh inputs to a business document. An absent party can stall completion. Expiry blocks further entries and cannot revoke a disclosed result.

Before real use, validate demand with independent reviewers, bind signed document versions and currency to each job, restrict retries, add cancellation and dispute controls, test recovery and secure signing, commission an audit and reassess network support. Scope today is one complete USD line without tax or adjustments.

## Walkthrough and disclosure
![Recorded Crossing case with live permission check and a separate fresh encryption test](desk1280.png)

[Pitch and submission checklist](SUBMISSION.md) · [Mobile screenshot](desk390.png) · [MIT license](LICENSE)

AI assistance was used for research, design, contract and frontend implementation, test execution and documentation. The transactions used synthetic records on chain 97. The review queue displays recorded observations. No customer data, real payments or live reviewer keys are included.
