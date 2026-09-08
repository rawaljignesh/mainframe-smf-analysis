const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  const [rows] = await bq.dataset("smf_analysis").table("mq_accounting").getRows({ maxResults: 1 });
  if (rows.length > 0) {
    console.log("MQ Fields:", Object.keys(rows[0]).join(', '));
  }
}
run();
