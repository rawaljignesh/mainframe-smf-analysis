const fs = require('fs');
const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  const tables = ['cics_performance', 'db2_accounting', 'network_topology', 'racf_security', 'sequential_dataset_activity', 'vsam_dataset_activity', 'operator_console'];
  const datasetId = "smf_analysis";
  for (const table of tables) {
     const [rows] = await bq.dataset(datasetId).table(table).getRows({ maxResults: 1 });
     console.log(`\n--- ${table} ---`);
     if (rows.length > 0) {
        console.log(Object.keys(rows[0]).join(', '));
     }
  }
}
run();
