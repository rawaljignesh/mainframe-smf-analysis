const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const decoupleStart = "// 13. Decouple CICS Apps from Backend Data";
const decoupleEnd = "if (hasDb2PerfData && !hasCicsData) {"; // This might be the next section?

const beforeDecouple = code.substring(0, code.indexOf(decoupleStart));
let afterDecouple = code.substring(code.indexOf(decoupleStart));

// Need to find where the 13th section ends.
// Let's look for "14." or "if (hasDb2PerfData" or similar
