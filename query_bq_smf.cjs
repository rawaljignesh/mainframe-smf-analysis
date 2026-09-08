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
  try {
    const [rows] = await bq.query('SELECT DISTINCT job_name FROM `smf_analysis.job_termination` WHERE record_subtype = 5');
    console.log("SMF30 Jobs:", rows.map(r => r.job_name));
    
    const [rows2] = await bq.query('SELECT DISTINCT job_name FROM `smf_analysis.sequential_dataset_activity`');
    console.log("SMF1415 Jobs:", rows2.map(r => r.job_name));
    
    const [rows3] = await bq.query('SELECT DISTINCT job_name FROM `smf_analysis.vsam_dataset_activity`');
    console.log("SMF64 Jobs:", rows3.map(r => r.job_name));
  } catch(e) {
    console.error(e);
  }
}
run();
