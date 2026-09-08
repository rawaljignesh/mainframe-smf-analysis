const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));
console.log("SMF 30:", data.smf30.length);
console.log("SMF 1415:", data.smf1415.length);
console.log("SMF 64:", data.smf64.length);

console.log("\nSMF 1415 Jobs:");
const j1415 = new Set();
data.smf1415.forEach(r => j1415.add(r.job_name));
console.log(Array.from(j1415));

console.log("\nSMF 64 Jobs:");
const j64 = new Set();
data.smf64.forEach(r => j64.add(r.job_name));
console.log(Array.from(j64));

console.log("\nDependencies:");
const jobToDs = new Map();
const dsAccess = new Map();

data.smf1415.forEach(r => {
    const ds = r.dataset_name;
    const job = r.job_name;
    const type = r.open_type === 'INPUT' ? 'R' : 'W';
    if (!dsAccess.has(ds)) dsAccess.set(ds, {r: new Set(), w: new Set()});
    if (type === 'R') dsAccess.get(ds).r.add(job);
    else dsAccess.get(ds).w.add(job);
});

data.smf64.forEach(r => {
    const ds = r.vsam_cluster_name;
    const job = r.job_name;
    const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
    if (!dsAccess.has(ds)) dsAccess.set(ds, {r: new Set(), w: new Set()});
    if (type === 'R') dsAccess.get(ds).r.add(job);
    else dsAccess.get(ds).w.add(job);
});

dsAccess.forEach((access, ds) => {
    access.r.forEach(r => {
        access.w.forEach(w => {
            if (r !== w) console.log(`${r} depends on ${w} via ${ds}`);
        });
    });
});
