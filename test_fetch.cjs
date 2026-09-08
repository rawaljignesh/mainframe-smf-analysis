const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  const table = 'cics_performance';
  const tableId = `g4-generic-use.smf_analysis.${table}`;
  const countQuery = `SELECT COUNT(*) as total FROM \`${tableId}\``;
  try {
     const [countResult] = await bq.query(countQuery);
     console.log(table, countResult[0].total);
  } catch(e) {
     console.log(e);
  }
}
run();
