const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldWaveLogicStart = "// Build dependency graph: Job -> Jobs it depends on (Writer -> Reader, or Shared Writers)";
const oldWaveLogicEnd = "// Identify High Risk Hub Datasets (accessed by multiple waves or many jobs)";

const beforeWave = code.substring(0, code.indexOf(oldWaveLogicStart));
const afterWave = code.substring(code.indexOf(oldWaveLogicEnd));

const waveLogic = `
      // Include ALL batch jobs, even if they don't have dataset activity
      const allJobs = new Set<string>();
      if (dataset.smf30) {
        dataset.smf30.forEach(r => {
          if (r.record_subtype === 5 && r.job_name) allJobs.add(r.job_name);
        });
      }
      
      // Also include any jobs found in dataset activity just in case
      Array.from(jobToDs.keys()).forEach(j => allJobs.add(j));

      // Directed dependencies: job -> jobs it depends on (Writer -> Reader)
      const jobDeps = new Map<string, Set<string>>();
      allJobs.forEach(job => jobDeps.set(job, new Set()));

      dsAccess.forEach((access, ds) => {
         // Reader depends on Writer
         access.readers.forEach(reader => {
             access.writers.forEach(writer => {
                 if (reader !== writer) {
                     jobDeps.get(reader)!.add(writer);
                 }
             });
         });
         // If jobs share writes to the same dataset, they might need to be coordinated,
         // but strict sequence isn't always clear. Let's just focus on strict Writer -> Reader for wave sequencing.
      });

      let waveCounter = 1;
      const waves: { name: string, jobs: string[], datasets: string[], risk: string, reason: string }[] = [];
      const assignedJobs = new Set<string>();
      
      while(assignedJobs.size < allJobs.size) {
          const waveJobs = new Set<string>();
          
          allJobs.forEach(job => {
              if (!assignedJobs.has(job)) {
                  let ready = true;
                  const deps = jobDeps.get(job);
                  if (deps) {
                      deps.forEach(dep => {
                          if (!assignedJobs.has(dep)) ready = false;
                      });
                  }
                  if (ready) waveJobs.add(job);
              }
          });

          // Handle cycles: if no jobs are ready, we have a circular dependency among remaining jobs.
          // We must break the cycle. We'll pick the job with the fewest remaining dependencies and force it into the wave.
          if (waveJobs.size === 0) {
              let minDeps = Infinity;
              let bestJob: string | null = null;
              
              allJobs.forEach(job => {
                  if (!assignedJobs.has(job)) {
                      let unassignedDepCount = 0;
                      jobDeps.get(job)!.forEach(dep => {
                          if (!assignedJobs.has(dep)) unassignedDepCount++;
                      });
                      if (unassignedDepCount < minDeps) {
                          minDeps = unassignedDepCount;
                          bestJob = job;
                      }
                  }
              });
              
              if (bestJob) waveJobs.add(bestJob);
          }

          waveJobs.forEach(job => assignedJobs.add(job));
          
          const waveDss = new Set<string>();
          waveJobs.forEach(j => {
             const dss = jobToDs.get(j);
             if (dss) dss.forEach(d => waveDss.add(d));
          });
          
          let reason = "Foundational Wave: Independent jobs and upstream data producers (no dependencies on other jobs).";
          if (waveCounter > 1) {
             reason = \`Sequential Wave \${waveCounter}: Workloads that consume data produced by Wave \${waveCounter - 1}.\`;
          }
          if (waveJobs.size === 1 && waves.length > 0 && waves[waves.length-1].reason.includes('Cycle broken')) {
             reason = \`Cycle Resolution: Forced into Wave \${waveCounter} to resolve circular data dependencies.\`;
          }

          if (waveJobs.size > 0) {
              waves.push({
                 name: \`Wave \${waveCounter}\`,
                 jobs: Array.from(waveJobs),
                 datasets: Array.from(waveDss),
                 risk: waveJobs.size > 10 ? 'High' : (waveJobs.size > 3 ? 'Medium' : 'Low'),
                 reason
              });
              waveCounter++;
          }
      }
      
      // Let's refine the waves if there are too many small waves (e.g., 10 waves of 1 job).
      // We can group independent waves or subsequent waves if they don't have direct dependencies.
      // But the user specifically asked for ALL components, and why one wave comes before another.
      // So detailed topological waves are exactly what they want!
`;

code = beforeWave + waveLogic + '\n      ' + afterWave;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
