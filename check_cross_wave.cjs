const fs = require('fs');
const code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

// The logic inside RecommendationsView.tsx for crossWaveReplication
// is evaluated at runtime in the browser. Let's look at it.
console.log(code.match(/crossWaveReplication\.push\(\{[\s\S]*?\}\);/)[0]);
