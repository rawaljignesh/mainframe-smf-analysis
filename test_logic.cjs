const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

      const jobToDs = new Map();
      const dsAccess = new Map();

      const addAccess = (job, ds, type) => {
        if (!jobToDs.has(job)) jobToDs.set(job, new Set());
        jobToDs.get(job).add(ds);
        
        if (!dsAccess.has(ds)) dsAccess.set(ds, { readers: new Set(), writers: new Set() });
        if (type === 'R') dsAccess.get(ds).readers.add(job);
        else dsAccess.get(ds).writers.add(job);
      };

      if (data.smf1415) {
        data.smf1415.forEach(r => {
          if (r.job_name && r.dataset_name) {
             addAccess(r.job_name, r.dataset_name, r.open_type === 'INPUT' ? 'R' : 'W');
          }
        });
      }

      if (data.smf64) {
        data.smf64.forEach(r => {
          if (r.job_name && r.vsam_cluster_name) {
             const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
             addAccess(r.job_name, r.vsam_cluster_name, type);
          }
        });
      }

      const dataset = data;
      // Include ALL batch jobs
      const allJobs = new Set();
      if (dataset.smf30) {
        dataset.smf30.forEach(r => {
          if (r.record_subtype === 5 && r.job_name) allJobs.add(r.job_name);
        });
      }
      Array.from(jobToDs.keys()).forEach(j => allJobs.add(j));

      // 1. Build directed dependencies: Job -> Jobs it depends on
      const jobDeps = new Map();
      allJobs.forEach(j => jobDeps.set(j, new Set()));

      dsAccess.forEach((access, ds) => {
          const readers = Array.from(access.readers);
          const writers = Array.from(access.writers);

          // Reader depends on Writer
          readers.forEach(r => {
              writers.forEach(w => {
                  if (r !== w) jobDeps.get(r).add(w);
              });
          });

          // Co-writers depend on each other (must be in the same wave to prevent data inconsistency)
          for (let i = 0; i < writers.length; i++) {
              for (let j = i + 1; j < writers.length; j++) {
                  jobDeps.get(writers[i]).add(writers[j]);
                  jobDeps.get(writers[j]).add(writers[i]);
              }
          }
      });

      // 2. Tarjan's Strongly Connected Components (SCC) to group interdependent jobs (cycles)
      let index = 0;
      const stack = [];
      const indices = new Map();
      const lowlink = new Map();
      const onStack = new Set();
      const sccs = [];

      function strongconnect(v) {
          indices.set(v, index);
          lowlink.set(v, index);
          index++;
          stack.push(v);
          onStack.add(v);

          jobDeps.get(v).forEach(w => {
              if (!indices.has(w)) {
                  strongconnect(w);
                  lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
              } else if (onStack.has(w)) {
                  lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
              }
          });

          if (lowlink.get(v) === indices.get(v)) {
              const scc = [];
              let w;
              do {
                  w = stack.pop();
                  onStack.delete(w);
                  scc.push(w);
              } while (w !== v);
              sccs.push(scc);
          }
      }

      allJobs.forEach(v => {
          if (!indices.has(v)) strongconnect(v);
      });

      // 3. Build DAG of SCCs
      const sccDeps = new Map();
      sccs.forEach((_, i) => sccDeps.set(i, new Set()));

      const jobToScc = new Map();
      sccs.forEach((scc, i) => {
          scc.forEach(job => jobToScc.set(job, i));
      });

      allJobs.forEach(job => {
          const sccU = jobToScc.get(job);
          jobDeps.get(job).forEach(depJob => {
              const sccV = jobToScc.get(depJob);
              if (sccU !== sccV) {
                  sccDeps.get(sccU).add(sccV); // sccU depends on sccV
              }
          });
      });

      // 4. Level-based assignment (Topological Sort)
      const sccLevels = new Map();
      let changed = true;

      // Initialize all to level 1
      sccs.forEach((_, i) => sccLevels.set(i, 1));

      // Relax edges until convergence
      while (changed) {
          changed = false;
          sccs.forEach((_, i) => {
              let reqLevel = 1;
              sccDeps.get(i).forEach(depScc => {
                  reqLevel = Math.max(reqLevel, sccLevels.get(depScc) + 1);
              });
              if (sccLevels.get(i) !== reqLevel) {
                  sccLevels.set(i, reqLevel);
                  changed = true;
              }
          });
      }

      // 5. Group SCCs by Level into Waves
      const wavesByLevel = new Map();
      sccs.forEach((scc, i) => {
          const lvl = sccLevels.get(i);
          if (!wavesByLevel.has(lvl)) {
              wavesByLevel.set(lvl, { jobs: [], datasets: new Set() });
          }
          const wave = wavesByLevel.get(lvl);
          scc.forEach(job => {
              wave.jobs.push(job);
              const dss = jobToDs.get(job);
              if (dss) dss.forEach(d => wave.datasets.add(d));
          });
      });

      const waves = [];
      const levels = Array.from(wavesByLevel.keys()).sort((a, b) => a - b);
      
      let waveCounter = 1;
      levels.forEach(lvl => {
          const wave = wavesByLevel.get(lvl);
          
          const chunkSize = 50; 
          for (let i = 0; i < wave.jobs.length; i += chunkSize) {
              const chunkJobs = wave.jobs.slice(i, i + chunkSize);
              const chunkDss = new Set();
              chunkJobs.forEach(job => {
                  const dss = jobToDs.get(job);
                  if (dss) dss.forEach(d => chunkDss.add(d));
              });
              
              let reason = "Foundational Workload: Independent jobs or upstream data producers (no dependencies).";
              if (lvl > 1) {
                  reason = `Sequential Dependency: Consumes datasets produced by Wave(s) upstream (Level ${lvl - 1}).`;
              }
              
              let risk = 'Low';
              if (chunkJobs.length > 20) risk = 'High';
              else if (chunkJobs.length > 8) risk = 'Medium';
              
              if (wave.jobs.length > chunkSize) {
                  reason += ` (Sub-wave ${Math.floor(i/chunkSize) + 1} to manage batch size)`;
              }

              waves.push({
                  name: `Wave ${waveCounter++}`,
                  jobs: chunkJobs,
                  datasets: Array.from(chunkDss),
                  risk,
                  reason
              });
          }
      });
console.log(waves);
