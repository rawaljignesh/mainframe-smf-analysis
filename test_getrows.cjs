const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  const table = 'cics_performance';
  const tableId = `g4-generic-use.smf_analysis.${table}`;
  try {
     const [rows] = await bq.dataset('smf_analysis').table(table).getRows({ maxResults: 1 });
     console.log('Rows:', rows);
     const [metadata] = await bq.dataset('smf_analysis').table(table).get();
     console.log('Total Rows:', metadata.numRows);
  } catch(e) {
     console.log(e);
  }
}
run();
