const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldLogicStart = "// Include ALL batch jobs";
const oldLogicEnd = "let descriptionContent: React.ReactNode =";

const beforeLogic = code.substring(0, code.indexOf(oldLogicStart));
const afterLogic = code.substring(code.indexOf(oldLogicEnd));

const waveLogic = `
      // Include ALL batch jobs
      const allJobs = new Set<string>();
      if (dataset.smf30) {
        dataset.smf30.forEach(r => {
          if (r.record_subtype === 5 && r.job_name) allJobs.add(r.job_name);
        });
      }
      Array.from(jobToDs.keys()).forEach(j => allJobs.add(j));

      // Rule 1: Build Strong Bindings (Write/Read or Write/Write)
      // Discard Read-Only connections
      const strongDeps = new Map<string, Set<string>>();
      allJobs.forEach(j => strongDeps.set(j, new Set()));

      const jobWriters = new Map<string, Set<string>>();
      const jobReaders = new Map<string, Set<string>>();

      dsAccess.forEach((access, ds) => {
          const readers = Array.from(access.readers);
          const writers = Array.from(access.writers);

          writers.forEach(w => {
              if (!jobWriters.has(w)) jobWriters.set(w, new Set());
              jobWriters.get(w)!.add(ds);
          });
          readers.forEach(r => {
              if (!jobReaders.has(r)) jobReaders.set(r, new Set());
              jobReaders.get(r)!.add(ds);
          });

          // Write/Read
          writers.forEach(w => {
              readers.forEach(r => {
                  if (w !== r) {
                      strongDeps.get(w)!.add(r);
                      strongDeps.get(r)!.add(w); // Undirected for connected components
                  }
              });
              // Write/Write
              writers.forEach(w2 => {
                  if (w !== w2) {
                      strongDeps.get(w)!.add(w2);
                      strongDeps.get(w2)!.add(w);
                  }
              });
          });
      });

      // Find connected components based on strong bindings
      const visited = new Set<string>();
      const components: string[][] = [];

      allJobs.forEach(job => {
          if (!visited.has(job)) {
              // Rule 3: Anomalies - Jobs with no strong bindings
              if (strongDeps.get(job)!.size === 0) {
                  // We'll handle orphans separately
                  return; 
              }

              const comp: string[] = [];
              const q = [job];
              visited.add(job);
              while (q.length > 0) {
                  const curr = q.shift()!;
                  comp.push(curr);
                  strongDeps.get(curr)!.forEach(neighbor => {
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
      const waves: { name: string, jobs: string[], datasets: string[], func: string }[] = [];
      const crossWaveReplication: { dataset: string, writerJob: string, writerWave: string, readerJob: string, readerWave: string, strategy: string }[] = [];
      const orphans: { job: string, reason: string }[] = [];
      
      allJobs.forEach(job => {
          if (!visited.has(job)) {
              let isReader = jobReaders.has(job) && jobReaders.get(job)!.size > 0;
              let isWriter = jobWriters.has(job) && jobWriters.get(job)!.size > 0;
              
              if (isReader && !isWriter) {
                  orphans.push({ job, reason: "Read-only access. Migrate last, as reference data can be replicated." });
              } else {
                  orphans.push({ job, reason: "No strong data dependencies. Independent migration candidate." });
              }
          }
      });

      let waveCounter = 1;
      const jobToWave = new Map<string, string>();

      const getFunction = (jobs: string[]) => {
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
                  const wName = \`Wave \${waveCounter++}\`;
                  
                  const waveDss = new Set<string>();
                  chunk.forEach(j => {
                      jobToWave.set(j, wName);
                      if (jobToDs.has(j)) jobToDs.get(j)!.forEach(d => waveDss.add(d));
                  });
                  
                  waves.push({
                      name: wName,
                      jobs: chunk,
                      datasets: Array.from(waveDss).slice(0, 3), // Primary bounding datasets
                      func: getFunction(chunk)
                  });
              }
          } else {
              const wName = \`Wave \${waveCounter++}\`;
              const waveDss = new Set<string>();
              comp.forEach(j => {
                  jobToWave.set(j, wName);
                  if (jobToDs.has(j)) jobToDs.get(j)!.forEach(d => waveDss.add(d));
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
                              strategy: \`Requires replication from \${waveW} to \${waveR} (e.g., CDC or daily sync)\`
                          });
                      }
                  }
              });
          });
      });

`;

code = beforeLogic + waveLogic + '\n      ' + afterLogic;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
