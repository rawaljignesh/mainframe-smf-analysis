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
    const [tables] = await bq.dataset("smf_analysis").getTables();
    console.log("Tables in smf_analysis:");
    for (const table of tables) {
       const [metadata] = await table.get();
       console.log(table.id, "-", metadata.metadata.numRows, "rows");
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}
test();
