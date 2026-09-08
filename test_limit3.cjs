const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

let w = new Set();
let r = new Set();
data.smf64.forEach(r_row => {
    if (r_row.vsam_cluster_name === 'ACCOUNTS.VSAM.KSDS') {
        const type = (r_row.records_inserted > 0 || r_row.records_deleted > 0) ? 'W' : 'R';
        if (type === 'W') w.add(r_row.job_name);
        else r.add(r_row.job_name);
    }
});
console.log("ACCOUNTS.VSAM.KSDS W:", Array.from(w));
console.log("ACCOUNTS.VSAM.KSDS R:", Array.from(r));
