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
  try {
    const [rows] = await bq.query('SELECT job_name, dataset_name, open_type FROM `smf_analysis.sequential_dataset_activity` GROUP BY job_name, dataset_name, open_type');
    console.log("Query success:", rows.length);
  } catch (e) {
    console.error("Query failed:", e.message);
  }
}
run();
