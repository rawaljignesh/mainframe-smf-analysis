const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  "capabilities: { prompts: {}, resources: {}, tools: {} }",
  "capabilities: {}"
);

fs.writeFileSync('server.ts', code);
