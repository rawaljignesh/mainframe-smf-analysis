const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  const [rowsDb2] = await bq.dataset("smf_analysis").table("db2_accounting").getRows({ maxResults: 1 });
  if (rowsDb2.length > 0) {
    console.log("DB2 Fields:", Object.keys(rowsDb2[0]).join(', '));
  }
  const [rowsNet] = await bq.dataset("smf_analysis").table("network_topology").getRows({ maxResults: 5 });
  if (rowsNet.length > 0) {
    console.log("Net Fields:", Object.keys(rowsNet[0]).join(', '));
  }
}
run();
