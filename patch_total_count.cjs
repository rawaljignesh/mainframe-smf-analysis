const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const seqSearch = "const [rows] = await bq.query('SELECT job_name, dataset_name, open_type FROM `smf_analysis.sequential_dataset_activity` GROUP BY job_name, dataset_name, open_type');\n          return { rows: rows, totalCount: rows.length };";
const seqReplace = "const [rows] = await bq.query('SELECT job_name, dataset_name, open_type FROM `smf_analysis.sequential_dataset_activity` GROUP BY job_name, dataset_name, open_type');\n          const [meta] = await bq.dataset('smf_analysis').table('sequential_dataset_activity').get();\n          return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };";

const vsamSearch = "const [rows] = await bq.query('SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM `smf_analysis.vsam_dataset_activity` GROUP BY job_name, vsam_cluster_name');\n          return { rows: rows, totalCount: rows.length };";
const vsamReplace = "const [rows] = await bq.query('SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM `smf_analysis.vsam_dataset_activity` GROUP BY job_name, vsam_cluster_name');\n          const [meta] = await bq.dataset('smf_analysis').table('vsam_dataset_activity').get();\n          return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };";

code = code.replace(seqSearch, seqReplace);
code = code.replace(vsamSearch, vsamReplace);

fs.writeFileSync('server.ts', code);
