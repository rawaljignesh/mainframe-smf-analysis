const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  "import { ConsoleLogsView } from './components/ConsoleLogsView';",
  "import { ConsoleLogsView } from './components/ConsoleLogsView';\nimport { RecommendationsView } from './components/RecommendationsView';"
);
fs.writeFileSync('src/App.tsx', code);
