const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

const allJobs = new Set();
data.smf30.forEach(r => allJobs.add(r.job_name));
data.smf1415.forEach(r => allJobs.add(r.job_name));
data.smf64.forEach(r => allJobs.add(r.job_name));
console.log(allJobs.size);
