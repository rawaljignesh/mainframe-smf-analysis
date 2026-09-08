require('dotenv').config();
const { BigQuery } = require('@google-cloud/bigquery');
const options = {};
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  options.credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  if (options.credentials.project_id) {
    options.projectId = options.credentials.project_id;
  }
} else {
  options.projectId = process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use";
}
const bq = new BigQuery(options);
async function run() {
  const [tables] = await bq.dataset('smf_analysis').getTables();
  console.log("Tables in dataset:", tables.map(t => t.id));
}
run();
