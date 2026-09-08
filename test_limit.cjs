const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

let wCount = 0;
let rCount = 0;
data.smf1415.forEach(r => {
    if (r.open_type === 'OUTPUT') wCount++;
    else if (r.open_type === 'INPUT') rCount++;
});
console.log("SMF 14/15 W:", wCount, "R:", rCount);

let vW = 0, vR = 0;
data.smf64.forEach(r => {
    const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
    if (type === 'W') vW++;
    else vR++;
});
console.log("SMF 64 W:", vW, "R:", vR);

