const { BigQuery } = require("@google-cloud/bigquery");
const bqOptions = {};
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  bqOptions.credentials = credentials;
  bqOptions.projectId = credentials.project_id;
}
const bq = new BigQuery(bqOptions);
async function test() {
  try {
    const [datasets] = await bq.getDatasets();
    console.log("Datasets:");
    datasets.forEach(dataset => console.log(dataset.id));
  } catch (err) {
    console.error("Error:", err.message);
  }
}
test();
