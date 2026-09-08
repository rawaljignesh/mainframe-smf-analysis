const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const vsamRegex = /const fetchVsamAccess = async \(\) => \{[\s\S]*?catch \(error\) \{[\s\S]*?return await fetchData\("vsam_dataset_activity"\); \/\/ fallback\s*\}\s*\};/m;

const newVsam = `const fetchVsamAccess = async () => {
        try {
          const [rows] = await bq.query('SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM \`smf_analysis.vsam_dataset_activity\` GROUP BY job_name, vsam_cluster_name');
          const [meta] = await bq.dataset('smf_analysis').table('vsam_dataset_activity').get();
          return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };
        } catch (error) {
          console.error("Error fetching vsam access:", error);
          return await fetchData("vsam_dataset_activity"); // fallback
        }
      };`;

if (code.match(vsamRegex)) {
  code = code.replace(vsamRegex, newVsam);
  fs.writeFileSync('server.ts', code);
  console.log("Replaced successfully");
} else {
  console.log("Regex not matched");
}
