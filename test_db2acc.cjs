const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));
console.log("SMF101 fields:", Object.keys(data.smf101[0] || {}));
console.log("Sample SMF101:", data.smf101.slice(0, 2));
