const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

const dataset = data;

const jobToDs = new Map();
const dsAccess = new Map();

const addAccess = (job, ds, type) => {
if (!jobToDs.has(job)) jobToDs.set(job, new Set());
jobToDs.get(job).add(ds);

if (!dsAccess.has(ds)) dsAccess.set(ds, { readers: new Set(), writers: new Set() });
if (type === 'R') dsAccess.get(ds).readers.add(job);
else dsAccess.get(ds).writers.add(job);
};

if (dataset.smf1415) {
dataset.smf1415.forEach(r => {
    if (r.job_name && r.dataset_name) {
        addAccess(r.job_name, r.dataset_name, r.open_type === 'INPUT' ? 'R' : 'W');
    }
});
}

if (dataset.smf64) {
dataset.smf64.forEach(r => {
    if (r.job_name && r.vsam_cluster_name) {
        const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
        addAccess(r.job_name, r.vsam_cluster_name, type);
    }
});
}

      const allJobs = new Set();
      if (dataset.smf30) {
        dataset.smf30.forEach(r => {
          if (r.record_subtype === 5 && r.job_name) allJobs.add(r.job_name);
        });
      }
      Array.from(jobToDs.keys()).forEach(j => allJobs.add(j));

      // Rule 1: Build Strong Bindings (Write/Read or Write/Write)
      // Discard Read-Only connections
      const strongDeps = new Map();
      allJobs.forEach(j => strongDeps.set(j, new Set()));

      const jobWriters = new Map();
      const jobReaders = new Map();

      dsAccess.forEach((access, ds) => {
          const readers = Array.from(access.readers);
          const writers = Array.from(access.writers);

          writers.forEach(w => {
              if (!jobWriters.has(w)) jobWriters.set(w, new Set());
              jobWriters.get(w).add(ds);
          });
          readers.forEach(r => {
              if (!jobReaders.has(r)) jobReaders.set(r, new Set());
              jobReaders.get(r).add(ds);
          });

          // Write/Read
          writers.forEach(w => {
              readers.forEach(r => {
                  if (w !== r) {
                      strongDeps.get(w).add(r);
                      strongDeps.get(r).add(w); // Undirected for connected components
                  }
              });
              // Write/Write
              writers.forEach(w2 => {
                  if (w !== w2) {
                      strongDeps.get(w).add(w2);
                      strongDeps.get(w2).add(w);
                  }
              });
          });
      });

      // Find connected components based on strong bindings
      const visited = new Set();
      const components = [];

      allJobs.forEach(job => {
          if (!visited.has(job)) {
              // Rule 3: Anomalies - Jobs with no strong bindings
              if (strongDeps.get(job).size === 0) {
                  // We'll handle orphans separately
                  return; 
              }

              const comp = [];
              const q = [job];
              visited.add(job);
              while (q.length > 0) {
                  const curr = q.shift();
                  comp.push(curr);
                  strongDeps.get(curr).forEach(neighbor => {
                      if (!visited.has(neighbor)) {
                          visited.add(neighbor);
                          q.push(neighbor);
                      }
                  });
              }
              components.push(comp);
          }
      });

      // Rule 4: Wave Sizing - Split large waves and identify cross-wave bridges
      const waves = [];
      const crossWaveReplication = [];
      const orphans = [];
      
      allJobs.forEach(job => {
          if (!visited.has(job)) {
              let isReader = jobReaders.has(job) && jobReaders.get(job).size > 0;
              let isWriter = jobWriters.has(job) && jobWriters.get(job).size > 0;
              
              if (isReader && !isWriter) {
                  orphans.push({ job, reason: "Read-only access. Migrate last, as reference data can be replicated." });
              } else {
                  orphans.push({ job, reason: "No strong data dependencies. Independent migration candidate." });
              }
          }
      });

      let waveCounter = 1;
      const jobToWave = new Map();

      const getFunction = (jobs) => {
          const names = jobs.join('');
          if (names.includes('PAY')) return 'Payroll & HR';
          if (names.includes('DB2') || names.includes('CICS') || names.includes('IMS')) return 'Core Transactional DB';
          if (names.includes('FIN')) return 'Finance Ledger';
          return 'General Batch Processing';
      };

      components.forEach(comp => {
          // Rule 4: Split wave if it's too large (e.g. > 2 jobs for our 5-job demo, normally > 20)
          const MAX_WAVE_SIZE = 2; // Artificial limit for the demo to force bridges
          if (comp.length > MAX_WAVE_SIZE) {
              for (let i = 0; i < comp.length; i += MAX_WAVE_SIZE) {
                  const chunk = comp.slice(i, i + MAX_WAVE_SIZE);
                  const wName = `Wave ${waveCounter++}`;
                  
                  const waveDss = new Set();
                  chunk.forEach(j => {
                      jobToWave.set(j, wName);
                      if (jobToDs.has(j)) jobToDs.get(j).forEach(d => waveDss.add(d));
                  });
                  
                  waves.push({
                      name: wName,
                      jobs: chunk,
                      datasets: Array.from(waveDss).slice(0, 3), // Primary bounding datasets
                      func: getFunction(chunk)
                  });
              }
          } else {
              const wName = `Wave ${waveCounter++}`;
              const waveDss = new Set();
              comp.forEach(j => {
                  jobToWave.set(j, wName);
                  if (jobToDs.has(j)) jobToDs.get(j).forEach(d => waveDss.add(d));
              });
              
              waves.push({
                  name: wName,
                  jobs: comp,
                  datasets: Array.from(waveDss).slice(0, 3),
                  func: getFunction(comp)
              });
          }
      });

      // Find cross-wave bridges
      dsAccess.forEach((access, ds) => {
          const writers = Array.from(access.writers);
          const readers = Array.from(access.readers);
          
          writers.forEach(w => {
              readers.forEach(r => {
                  if (w !== r) {
                      const waveW = jobToWave.get(w);
                      const waveR = jobToWave.get(r);
                      if (waveW && waveR && waveW !== waveR) {
                          // It's a cross-wave bridge!
                          crossWaveReplication.push({
                              dataset: ds,
                              writerJob: w,
                              writerWave: waveW,
                              readerJob: r,
                              readerWave: waveR,
                              strategy: `Requires replication from ${waveW} to ${waveR} (e.g., CDC or daily sync)`
                          });
                      }
                  }
              });
          });
      });

console.log(crossWaveReplication);
