const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

console.log("SMF 30 ALL jobs:");
const j30 = new Set();
data.smf30.forEach(r => {
    j30.add(r.job_name);
});
console.log(Array.from(j30), "...", "total:", j30.size);
