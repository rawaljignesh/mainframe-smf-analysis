const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldVsamQuery = "SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted FROM \\`smf_analysis.vsam_dataset_activity\\` GROUP BY job_name, vsam_cluster_name');";
const newVsamQuery = "SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM \\`smf_analysis.vsam_dataset_activity\\` GROUP BY job_name, vsam_cluster_name');";

code = code.replace(oldVsamQuery, newVsamQuery);
fs.writeFileSync('server.ts', code);
