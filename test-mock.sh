set -eu
mkdir -p mock/contracts mock/test
cp mock-package.json mock/package.json
cp mock-package-lock.json mock/package-lock.json
cp hardhat.config.js mock/
cp SameTotal.sol mock/contracts/
cp proof.js mock/test/
cd mock && npm ci && npm test
