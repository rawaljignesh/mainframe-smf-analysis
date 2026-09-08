const fs = require('fs');
let code = fs.readFileSync('src/data.ts', 'utf8');

// Patch line 10 (PRELOADED_DATASET)
code = code.replace(
  "export const PRELOADED_DATASET: MainframeTelemetryDataset = {",
  "export const PRELOADED_DATASET: MainframeTelemetryDataset = {\n  smf116: [],"
);

// Patch parseTelemetryJSONL
code = code.replace(
  "    smf64: [],\n    consoleLogs: []",
  "    smf64: [],\n    smf116: [],\n    consoleLogs: []"
);

code = code.replace(
  "      } else if (record.record_type === 64) {\n        result.smf64.push(record as SMF64Record);\n      }",
  "      } else if (record.record_type === 64) {\n        result.smf64.push(record as SMF64Record);\n      } else if (record.record_type === 116) {\n        result.smf116.push(record as any);\n      }"
);

// Patch generateMockDataset or any other occurrence
code = code.replace(
  "  return {\n    smf110,\n    smf101,\n    smf119,\n    smf80,\n    smf1415,\n    smf64,\n    consoleLogs\n  };",
  "  return {\n    smf110,\n    smf101,\n    smf119,\n    smf80,\n    smf1415,\n    smf64,\n    smf116: [],\n    consoleLogs\n  };"
);

fs.writeFileSync('src/data.ts', code);
