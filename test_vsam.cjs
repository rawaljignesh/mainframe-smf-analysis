const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));
let hasCI = false;
data.smf64.forEach(r => {
    if (r.ci_splits !== undefined) hasCI = true;
});
console.log("hasCI:", hasCI);
