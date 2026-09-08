const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));
console.log("SMF102 fields:", Object.keys(data.smf102[0] || {}));
console.log("Sample SMF102:", data.smf102.slice(0, 2));
