const { BigQuery } = require('@google-cloud/bigquery');
const bq = new BigQuery();
async function run() {
  const [rows] = await bq.query('SELECT DISTINCT job_name FROM `mainframe_export.job_termination` WHERE record_subtype = 5');
  console.log("SMF30 Jobs:", rows.map(r => r.job_name));
  
  const [rows2] = await bq.query('SELECT DISTINCT job_name FROM `mainframe_export.sequential_dataset_activity`');
  console.log("SMF1415 Jobs:", rows2.map(r => r.job_name));
  
  const [rows3] = await bq.query('SELECT DISTINCT job_name FROM `mainframe_export.vsam_dataset_activity`');
  console.log("SMF64 Jobs:", rows3.map(r => r.job_name));
}
run();
