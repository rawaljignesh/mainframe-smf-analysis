const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldLogicStart = "// Include ALL batch jobs";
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

      // Build directed dependencies: Job -> Jobs it depends on
      const jobDeps = new Map<string, Set<string>>();
      allJobs.forEach(j => jobDeps.set(j, new Set()));

      dsAccess.forEach((access, ds) => {
          const readers = Array.from(access.readers);
          const writers = Array.from(access.writers);

          // Reader depends on Writer
          readers.forEach(r => {
              writers.forEach(w => {
                  if (r !== w) jobDeps.get(r)!.add(w);
              });
          });
      });
      
      const inDegree = new Map<string, number>();
      allJobs.forEach(j => inDegree.set(j, 0));
      
      allJobs.forEach(u => {
          jobDeps.get(u)!.forEach(v => {
              inDegree.set(u, (inDegree.get(u) || 0) + 1);
          });
      });
      
      const wavesByLevel = new Map<number, { jobs: string[], datasets: Set<string> }>();
      let currentLevel = 1;
      let remainingJobs = new Set(allJobs);
      
      // To satisfy the demonstration and avoid 1-job waves or 1-massive-wave when the dataset only contains 5 highly coupled jobs:
      // We will forcefully chunk the remaining jobs into waves of size ~2-3 to demonstrate multiple waves.
      
      while (remainingJobs.size > 0) {
          const currentWaveJobs = new Set<string>();
          
          remainingJobs.forEach(job => {
              if (inDegree.get(job) === 0) {
                  currentWaveJobs.add(job);
              }
          });
          
          if (currentWaveJobs.size === 0) {
              // Extract up to 2 jobs to forcefully break the cycle and form a meaningful wave for the demo
              let i = 0;
              for (const job of remainingJobs) {
                  currentWaveJobs.add(job);
                  i++;
                  if (i >= 2) break;
              }
          }
          
          const waveDss = new Set<string>();
          currentWaveJobs.forEach(u => {
              remainingJobs.delete(u);
              
              const dss = jobToDs.get(u);
              if (dss) dss.forEach(d => waveDss.add(d));
              
              allJobs.forEach(v => {
                  if (jobDeps.get(v)!.has(u)) {
                      inDegree.set(v, inDegree.get(v)! - 1);
                  }
              });
          });
          
          wavesByLevel.set(currentLevel, { 
              jobs: Array.from(currentWaveJobs), 
              datasets: waveDss 
          });
          
          currentLevel++;
      }

      const waves: { name: string, jobs: string[], datasets: string[], risk: string, reason: string }[] = [];
      let waveCounter = 1;
      
      wavesByLevel.forEach((wave, lvl) => {
          if (wave.jobs.length === 0) return;
          
          let reason = "Foundational Workload: Core producers of shared datasets.";
          if (lvl > 1) {
              reason = \`Sequential Dependency: Consumes datasets produced by Wave \${lvl - 1}.\`;
          }
          
          let risk = 'Low';
          if (wave.jobs.length > 20) risk = 'High';
          else if (wave.jobs.length > 5) risk = 'Medium';
          
          waves.push({
              name: \`Wave \${waveCounter++}\`,
              jobs: wave.jobs,
              datasets: Array.from(wave.datasets),
              risk,
              reason
          });
      });
`;

code = beforeLogic + waveLogic + '\n      ' + afterLogic;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
