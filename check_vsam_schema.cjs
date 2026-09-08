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
  const [metadata] = await bq.dataset('smf_analysis').table('vsam_dataset_activity').getMetadata();
  console.log(metadata.schema.fields);
}
run();
