const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

console.log("SMF 30 sample:", data.smf30.slice(0, 2));
console.log("SMF 110 sample:", data.smf110.slice(0, 2));
