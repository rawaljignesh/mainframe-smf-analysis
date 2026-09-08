const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const vsamQueryRegex = /SELECT job_name, vsam_cluster_name, SUM\(records_inserted\) as records_inserted, SUM\(records_deleted\) as records_deleted FROM `smf_analysis.vsam_dataset_activity` GROUP BY job_name, vsam_cluster_name/g;
const newQuery = "SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM `smf_analysis.vsam_dataset_activity` GROUP BY job_name, vsam_cluster_name";

code = code.replace(vsamQueryRegex, newQuery);

const vsamTotalCountRegex = /return \{ rows: rows, totalCount: rows\.length \};/g;
const newTotalCount = "const [meta] = await bq.dataset('smf_analysis').table('vsam_dataset_activity').get(); return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };";
// wait, I might have multiple of these. Let's just fix the VSAM fetch function entirely.
