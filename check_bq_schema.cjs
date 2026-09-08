require('dotenv').config();
const { BigQuery } = require('@google-cloud/bigquery');
const options = {};
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  options.credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
} else {
  options.projectId = process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use";
}
const bq = new BigQuery(options);
async function run() {
  const [m1] = await bq.dataset('smf_analysis').table('db2_performance').getMetadata();
  console.log("db2_performance", m1.schema.fields);
  const [m2] = await bq.dataset('smf_analysis').table('db2_accounting').getMetadata();
  console.log("db2_accounting", m2.schema.fields);
}
run();
