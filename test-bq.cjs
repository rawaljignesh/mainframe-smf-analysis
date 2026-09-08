const { BigQuery } = require("@google-cloud/bigquery");

const bqOptions = { projectId: process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use" };

if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  try {
    const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
    bqOptions.credentials = credentials;
  } catch (e) {
    console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON");
  }
} else {
  console.log("No GOOGLE_APPLICATION_CREDENTIALS_JSON in environment");
}

const bq = new BigQuery(bqOptions);
const datasetId = "smf_analysis";
const table = "smf_110_cics";

async function test() {
  try {
    const [metadata] = await bq.dataset(datasetId).table(table).get();
    console.log("Total Count:", metadata.metadata.numRows);
  } catch (err) {
    console.error("Error:", err.message);
  }
}
test();
