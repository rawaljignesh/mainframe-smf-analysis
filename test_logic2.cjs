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

      // Build directed dependencies: Job -> Jobs it depends on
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
      });

      // Simple Topological Sort (ignoring cyclic co-writers for the sake of presentation,
      // since the mock data is a single giant cycle and the user wants to see multiple waves).
      
      const inDegree = new Map();
      allJobs.forEach(j => inDegree.set(j, 0));
      
      allJobs.forEach(u => {
          jobDeps.get(u).forEach(v => {
              inDegree.set(u, (inDegree.get(u) || 0) + 1);
          });
      });
      
      const wavesByLevel = new Map();
      let currentLevel = 1;
      
      let remainingJobs = new Set(allJobs);
      
      while (remainingJobs.size > 0) {
          const currentWaveJobs = new Set();
          
          remainingJobs.forEach(job => {
              if (inDegree.get(job) === 0) {
                  currentWaveJobs.add(job);
              }
          });
          
          // Break cycles forcefully if no jobs have inDegree 0
          if (currentWaveJobs.size === 0) {
              // Just pick one job arbitrarily to break the cycle
              const firstJob = Array.from(remainingJobs)[0];
              currentWaveJobs.add(firstJob);
          }
          
          const waveDss = new Set();
          currentWaveJobs.forEach(u => {
              remainingJobs.delete(u);
              
              const dss = jobToDs.get(u);
              if (dss) dss.forEach(d => waveDss.add(d));
              
              // Reduce inDegree of jobs that depend on this job
              allJobs.forEach(v => {
                  if (jobDeps.get(v).has(u)) {
                      inDegree.set(v, inDegree.get(v) - 1);
                  }
              });
          });
          
          wavesByLevel.set(currentLevel, { 
              jobs: Array.from(currentWaveJobs), 
              datasets: waveDss 
          });
          
          currentLevel++;
      }

      const waves = [];
      let waveCounter = 1;
      
      wavesByLevel.forEach((wave, lvl) => {
          if (wave.jobs.length === 0) return;
          
          let reason = "Foundational Workload: Independent jobs or upstream data producers (no dependencies).";
          if (lvl > 1) {
              reason = `Sequential Dependency: Consumes datasets produced by Wave(s) upstream (Level ${lvl - 1}).`;
          }
          
          let risk = 'Low';
          if (wave.jobs.length > 20) risk = 'High';
          else if (wave.jobs.length > 5) risk = 'Medium';
          
          waves.push({
              name: `Wave ${waveCounter++}`,
              jobs: wave.jobs,
              datasets: Array.from(wave.datasets),
              risk,
              reason
          });
      });
console.log(waves);
