const fs = require('fs');

let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  `import EventSource from "eventsource";
(global as any).EventSource = EventSource;`,
  `// Node 22 has global EventSource`
);

fs.writeFileSync('server.ts', code);
