const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldLogicStart = "// Include ALL batch jobs, even if they don't have dataset activity";
const oldLogicEnd = "// Identify High Risk Hub Datasets (accessed by multiple waves or many jobs)";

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

      // 1. Identify potential Hub Datasets (accessed by many jobs)
      // We will avoid using hub datasets to aggressively group jobs, 
      // instead using them to define inter-wave sequence dependencies.
      const hubDatasetsList = new Set<string>();
      dsAccess.forEach((access, ds) => {
         const totalAccess = access.readers.size + access.writers.size;
         if (totalAccess >= 3) {
             hubDatasetsList.add(ds);
         }
      });

      // 2. Build graph for clustering (excluding hub datasets)
      const adjList = new Map<string, Set<string>>();
      allJobs.forEach(j => adjList.set(j, new Set()));

      dsAccess.forEach((access, ds) => {
         if (!hubDatasetsList.has(ds)) {
             const jobsArr = Array.from(new Set([...Array.from(access.readers), ...Array.from(access.writers)]));
             for (let i = 0; i < jobsArr.length; i++) {
                 for (let j = i + 1; j < jobsArr.length; j++) {
                     adjList.get(jobsArr[i])!.add(jobsArr[j]);
                     adjList.get(jobsArr[j])!.add(jobsArr[i]);
                 }
             }
         }
      });

      // 3. Find Connected Components (Waves)
      const visited = new Set<string>();
      const rawWaves: { jobs: string[], datasets: string[] }[] = [];
      
      allJobs.forEach(startJob => {
          if (!visited.has(startJob)) {
              const waveJobs = new Set<string>();
              const q = [startJob];
              visited.add(startJob);
              waveJobs.add(startJob);
              
              while (q.length > 0) {
                  const curr = q.shift()!;
                  adjList.get(curr)!.forEach(neighbor => {
                      if (!visited.has(neighbor)) {
                          visited.add(neighbor);
                          waveJobs.add(neighbor);
                          q.push(neighbor);
                      }
                  });
              }
              
              const waveDss = new Set<string>();
              waveJobs.forEach(job => {
                  const dss = jobToDs.get(job);
                  if (dss) dss.forEach(d => waveDss.add(d));
              });
              
              rawWaves.push({ jobs: Array.from(waveJobs), datasets: Array.from(waveDss) });
          }
      });

      // 4. Group independent single-job waves to avoid clutter
      const finalRawWaves: typeof rawWaves = [];
      const independentJobs: string[] = [];
      
      rawWaves.forEach(w => {
          if (w.jobs.length === 1 && w.datasets.length === 0) {
              independentJobs.push(w.jobs[0]);
          } else {
              finalRawWaves.push(w);
          }
      });

      if (independentJobs.length > 0) {
          const chunkSize = 8;
          for (let i = 0; i < independentJobs.length; i += chunkSize) {
              const chunk = independentJobs.slice(i, i + chunkSize);
              const waveDss = new Set<string>();
              chunk.forEach(job => {
                  const dss = jobToDs.get(job);
                  if (dss) dss.forEach(d => waveDss.add(d));
              });
              finalRawWaves.push({ jobs: chunk, datasets: Array.from(waveDss) });
          }
      }

      // 5. Determine dependencies between waves via Hub Datasets
      // If Wave A has a writer to Hub X, and Wave B has a reader to Hub X, Wave B depends on Wave A.
      const waveDeps = new Map<number, Set<number>>();
      for (let i = 0; i < finalRawWaves.length; i++) waveDeps.set(i, new Set());

      for (let i = 0; i < finalRawWaves.length; i++) {
          for (let j = 0; j < finalRawWaves.length; j++) {
              if (i === j) continue;
              const waveI = finalRawWaves[i];
              const waveJ = finalRawWaves[j];
              
              // Does Wave I depend on Wave J? (i.e. Wave J writes, Wave I reads)
              let hasDep = false;
              waveI.jobs.forEach(jobI => {
                  waveJ.jobs.forEach(jobJ => {
                      dsAccess.forEach((access, ds) => {
                          if (access.readers.has(jobI) && access.writers.has(jobJ)) {
                              hasDep = true;
                          }
                      });
                  });
              });
              if (hasDep) {
                  waveDeps.get(i)!.add(j);
              }
          }
      }

      // 6. Topological Sort of Waves to order them sequentially
      const waveAssigned = new Set<number>();
      let waveCounter = 1;
      const waves: { name: string, jobs: string[], datasets: string[], risk: string, reason: string }[] = [];
      
      while (waveAssigned.size < finalRawWaves.length) {
          const readyWaves: number[] = [];
          for (let i = 0; i < finalRawWaves.length; i++) {
              if (!waveAssigned.has(i)) {
                  let ready = true;
                  waveDeps.get(i)!.forEach(dep => {
                      if (!waveAssigned.has(dep)) ready = false;
                  });
                  if (ready) readyWaves.push(i);
              }
          }
          
          if (readyWaves.length === 0) {
              // Cycle detected among remaining waves, just take the first unassigned
              for (let i = 0; i < finalRawWaves.length; i++) {
                  if (!waveAssigned.has(i)) {
                      readyWaves.push(i);
                      break;
                  }
              }
          }
          
          readyWaves.forEach(wIdx => {
              waveAssigned.add(wIdx);
              const w = finalRawWaves[wIdx];
              
              let reason = "Foundational Workload: Cohesive jobs grouped by tightly shared datasets. No upstream dependencies.";
              if (waveDeps.get(wIdx)!.size > 0) {
                  const deps = Array.from(waveDeps.get(wIdx)!).map(d => \`Wave \${d + 1}\`);
                  reason = \`Sequential Execution: Consumes datasets produced upstream. Migrate after: \${deps.join(', ')}.\`;
              }
              if (readyWaves.length === 0) {
                  reason = "Cycle Resolution: Merged to resolve circular cross-wave dependencies.";
              }

              waves.push({
                 name: \`Wave \${waveCounter++}\`,
                 jobs: w.jobs,
                 datasets: w.datasets,
                 risk: w.jobs.length > 10 || w.datasets.length > 10 ? 'High' : (w.jobs.length > 3 ? 'Medium' : 'Low'),
                 reason
              });
          });
      }
`;

code = beforeLogic + waveLogic + '\n      ' + afterLogic;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
