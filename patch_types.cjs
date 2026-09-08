const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const newInterfaces = `
export interface SMF30Record {
  record_type: 30;
  record_subtype: number;
  system_id: string;
  event_timestamp: string;
  job_name: string;
  step_name: string;
  cpu_time: number;
  memory_peak: number;
}

export interface SMF102Record {
  record_type: 102;
  system_id: string;
  event_timestamp: string;
  db2_subsystem: string;
  plan_name: string;
  statement_type: string;
}
`;

code = code.replace('export type AnySMFRecord =', newInterfaces + '\nexport type AnySMFRecord =');
code = code.replace('| SMF116Record;', '| SMF116Record\n  | SMF30Record\n  | SMF102Record;');

code = code.replace('smf116: SMF116Record[];', 'smf116: SMF116Record[];\n  smf30?: SMF30Record[];\n  smf102?: SMF102Record[];');
code = code.replace('smf116: number;', 'smf116: number;\n    smf30?: number;\n    smf102?: number;');

fs.writeFileSync('src/types.ts', code);
