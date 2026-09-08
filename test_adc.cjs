const { BigQuery } = require('@google-cloud/bigquery');
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) : undefined;
const bqOptions = { projectId: "g4-generic-use" };
if (credentials) bqOptions.credentials = credentials;
const bq = new BigQuery(bqOptions);
async function run() {
  try {
    const datasetId = "smf_analysis";
    const [tables] = await bq.dataset(datasetId).getTables();
    console.log("Tables:", tables.map(t => t.id));
  } catch (e) {
    console.error("ADC Failed:", e.message);
  }
}
run();
