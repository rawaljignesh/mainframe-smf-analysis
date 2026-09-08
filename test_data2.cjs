const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

console.log("SMF 30 jobs (subtype 5):");
const j30 = new Set();
data.smf30.forEach(r => {
    if (r.record_subtype === 5) j30.add(r.job_name);
});
console.log(Array.from(j30).slice(0, 10), "...", "total:", j30.size);
