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
    const [rows1] = await bq.query('SELECT DISTINCT job_name FROM `smf_analysis.job_termination` WHERE record_subtype = 5');
    console.log("SMF30 Jobs (Subtype 5):", rows1.length);
    
    const [rows2] = await bq.query('SELECT job_name, dataset_name, open_type FROM `smf_analysis.sequential_dataset_activity`');
    console.log("SMF 14/15 Rows:", rows2.length);
    
    const [rows3] = await bq.query('SELECT job_name, vsam_cluster_name, records_inserted, records_deleted FROM `smf_analysis.vsam_dataset_activity`');
    console.log("SMF 64 Rows:", rows3.length);

    // Let's do the exact rules logic on the raw data
    
    const jobWriters = new Map();
    const jobReaders = new Map();
    const allJobs = new Set(rows1.map(r => r.job_name));

    rows2.forEach(r => {
        allJobs.add(r.job_name);
        if (r.open_type === 'INPUT') {
            if (!jobReaders.has(r.job_name)) jobReaders.set(r.job_name, new Set());
            jobReaders.get(r.job_name).add(r.dataset_name);
        } else {
            if (!jobWriters.has(r.job_name)) jobWriters.set(r.job_name, new Set());
            jobWriters.get(r.job_name).add(r.dataset_name);
        }
    });

    rows3.forEach(r => {
        allJobs.add(r.job_name);
        const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
        if (type === 'R') {
            if (!jobReaders.has(r.job_name)) jobReaders.set(r.job_name, new Set());
            jobReaders.get(r.job_name).add(r.vsam_cluster_name);
        } else {
            if (!jobWriters.has(r.job_name)) jobWriters.set(r.job_name, new Set());
            jobWriters.get(r.job_name).add(r.vsam_cluster_name);
        }
    });

    console.log("Total unique jobs:", allJobs.size);
    
    // Check Strong Bindings
    let crossWaveCands = [];
    allJobs.forEach(w => {
        if (jobWriters.has(w)) {
            jobWriters.get(w).forEach(ds => {
                allJobs.forEach(r => {
                    if (w !== r && jobReaders.has(r) && jobReaders.get(r).has(ds)) {
                        crossWaveCands.push({ ds, w, r });
                    }
                });
                allJobs.forEach(w2 => {
                    if (w !== w2 && jobWriters.has(w2) && jobWriters.get(w2).has(ds)) {
                        crossWaveCands.push({ ds, w, w2, type: 'WW' });
                    }
                });
            });
        }
    });

    console.log("Strong bindings:", crossWaveCands);

  } catch(e) {
    console.error(e);
  }
}
run();
