const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

let customerW = new Set();
let customerR = new Set();

data.smf1415.forEach(r => {
    if (r.dataset_name === 'CUSTOMER.DB.PROD') {
        if (r.open_type === 'OUTPUT') customerW.add(r.job_name);
        else customerR.add(r.job_name);
    }
});

console.log("CUSTOMER.DB.PROD Writers:", Array.from(customerW));
console.log("CUSTOMER.DB.PROD Readers:", Array.from(customerR));
