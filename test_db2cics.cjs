const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

console.log("SMF110 fields:", Object.keys(data.smf110[0] || {}));
console.log("Sample SMF110:", data.smf110.slice(0, 2));
