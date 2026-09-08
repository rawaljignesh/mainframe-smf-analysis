const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));
console.log("SMF30:", Object.keys(data.smf30[0] || {}));
console.log("SMF110:", Object.keys(data.smf110[0] || {}));
