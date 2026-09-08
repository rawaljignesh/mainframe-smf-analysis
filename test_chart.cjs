const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

const bins = {};

data.smf110.forEach((r) => {
    if (!r.event_timestamp) return;
    const timeStr = r.event_timestamp.substring(11, 13) + ':00'; // Group by hour to see distribution
    if (!bins[timeStr]) {
    bins[timeStr] = { cp: 0, ziip: 0, txCount: 0, sumResponse: 0, countResponse: 0 };
    }
    bins[timeStr].cp += r.CPUTONCP || 0;
    bins[timeStr].ziip += r.CPZPUTI || 0;
    bins[timeStr].txCount += 1;
    bins[timeStr].sumResponse += r.response_time_ms || 0;
    bins[timeStr].countResponse += 1;
});

console.log(Object.entries(bins).map(([time, value]) => ({
    time,
    StandardCP: parseFloat(value.cp.toFixed(2)),
    zIIP: parseFloat(value.ziip.toFixed(2)),
    transactions: value.txCount
})).sort((a,b) => a.time.localeCompare(b.time)));
