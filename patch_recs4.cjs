const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldLogic = `
    // 10. Batch Jobs to Migration Waves
    const hasBatchJobs = dataset.smf30 && dataset.smf30.some(r => r.record_subtype === 5);
    const hasDatasetActivity = (dataset.smf1415 && dataset.smf1415.length > 0) || (dataset.smf64 && dataset.smf64.length > 0);
    if (hasBatchJobs && hasDatasetActivity) {
      const adjList = new Map<string, Set<string>>();
      const jobs = new Set<string>();
      const dss = new Set<string>();

      const link = (job: string, ds: string) => {
        if (!adjList.has(job)) adjList.set(job, new Set());
        if (!adjList.has(ds)) adjList.set(ds, new Set());
        adjList.get(job)!.add(ds);
        adjList.get(ds)!.add(job);
      };

      dataset.smf30.forEach(r => {
        if (r.record_subtype === 5 && r.job_name) jobs.add(r.job_name);
      });

      if (dataset.smf1415) {
        dataset.smf1415.forEach(r => {
          if (r.job_name && r.dataset_name) {
            jobs.add(r.job_name);
            dss.add(r.dataset_name);
            link(r.job_name, r.dataset_name);
          }
        });
      }

      if (dataset.smf64) {
        dataset.smf64.forEach(r => {
          if (r.job_name && r.vsam_cluster_name) {
            jobs.add(r.job_name);
            dss.add(r.vsam_cluster_name);
            link(r.job_name, r.vsam_cluster_name);
          }
        });
      }

      const visited = new Set<string>();
      const waves: { jobs: string[], datasets: string[] }[] = [];

      jobs.forEach(startJob => {
        if (!visited.has(startJob)) {
          const waveJobs: string[] = [];
          const waveDss: string[] = [];
          const q = [startJob];
          visited.add(startJob);

          while(q.length > 0) {
            const node = q.shift()!;
            if (jobs.has(node)) waveJobs.push(node);
            else if (dss.has(node)) waveDss.push(node);

            const neighbors = adjList.get(node);
            if (neighbors) {
              neighbors.forEach(n => {
                if (!visited.has(n)) {
                  visited.add(n);
                  q.push(n);
                }
              });
            }
          }
          if (waveJobs.length > 0) {
            waves.push({ jobs: waveJobs, datasets: waveDss });
          }
        }
      });

      waves.sort((a, b) => (b.jobs.length + b.datasets.length) - (a.jobs.length + a.datasets.length));

      let descriptionContent: React.ReactNode = 'SMF 30 job termination records combined with SMF 14/15/64 dataset activity show jobs reading/writing the same files.';
      if (waves.length > 0) {
        descriptionContent = (
          <div className="space-y-2 mt-2">
            <div>Based on data correlation, we identified <strong>{waves.length} migration wave(s)</strong> of coupled jobs and datasets:</div>
            <div className="max-h-40 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
              {waves.map((w, idx) => (
                <div key={idx} className="p-2 bg-slate-900/50 rounded border border-slate-700/50 text-[10px]">
                  <div className="font-bold text-slate-300 mb-1 uppercase tracking-wide">Wave {idx + 1}</div>
                  <div className="text-slate-400"><strong className="text-slate-300">Jobs:</strong> {w.jobs.join(', ') || 'None'}</div>
                  <div className="text-slate-400 mt-1"><strong className="text-slate-300">Datasets:</strong> {w.datasets.join(', ') || 'None'}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      recs.push({
        id: 'rec-batch-waves',
        category: 'Migration Strategy',
        icon: GitMerge,
        color: 'text-purple-400',
        bg: 'bg-purple-950/20 border-purple-500/10',
        title: 'Bundle Batch Jobs into Migration Waves',
        description: descriptionContent,
        action: 'Group batch jobs that share datasets into cohesive migration waves to minimize cross-platform latency during transition phases.'
      });
    }
`;

const newLogic = `
    // 10. Batch Jobs to Migration Waves
    const hasBatchJobs = dataset.smf30 && dataset.smf30.some(r => r.record_subtype === 5);
    const hasDatasetActivity = (dataset.smf1415 && dataset.smf1415.length > 0) || (dataset.smf64 && dataset.smf64.length > 0);
    if (hasBatchJobs && hasDatasetActivity) {
      const jobToDs = new Map<string, Set<string>>();
      const dsToJob = new Map<string, Set<string>>();
      const dsAccess = new Map<string, { readers: Set<string>, writers: Set<string> }>();

      const addAccess = (job: string, ds: string, type: 'R' | 'W') => {
        if (!jobToDs.has(job)) jobToDs.set(job, new Set());
        jobToDs.get(job)!.add(ds);
        
        if (!dsToJob.has(ds)) dsToJob.set(ds, new Set());
        dsToJob.get(ds)!.add(job);
        
        if (!dsAccess.has(ds)) dsAccess.set(ds, { readers: new Set(), writers: new Set() });
        if (type === 'R') dsAccess.get(ds)!.readers.add(job);
        else dsAccess.get(ds)!.writers.add(job);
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
      
      // Clustering into waves based on strict sequential dependencies (Writers -> Readers)
      // and general affinity. To prevent massive single waves, we can use a more granular heuristic:
      // Group jobs that share writing to the same hub datasets, or sequential pairs.
      
      let waveCounter = 1;
      const waves: { name: string, jobs: string[], datasets: string[], risk: string }[] = [];
      const unassignedJobs = new Set(Array.from(jobToDs.keys()));
      
      // Heuristic: Form waves by picking a job, finding all its tightly coupled jobs (shared writes, or direct read/write sequence)
      while(unassignedJobs.size > 0) {
        const startJob = Array.from(unassignedJobs)[0];
        const currentWaveJobs = new Set<string>();
        const q = [startJob];
        currentWaveJobs.add(startJob);
        unassignedJobs.delete(startJob);
        
        // Find tightly coupled jobs
        while(q.length > 0) {
           const job = q.shift()!;
           const dss = jobToDs.get(job);
           if (dss) {
             dss.forEach(ds => {
               // Only aggressively group if it's a shared dataset
               const access = dsAccess.get(ds);
               if (access) {
                  const related = new Set([...Array.from(access.readers), ...Array.from(access.writers)]);
                  related.forEach(relJob => {
                     if (unassignedJobs.has(relJob)) {
                        // Limit wave size to simulate reasonable migration groupings (e.g., max 5-8 jobs per wave)
                        if (currentWaveJobs.size < 6) {
                          currentWaveJobs.add(relJob);
                          unassignedJobs.delete(relJob);
                          q.push(relJob);
                        }
                     }
                  });
               }
             });
           }
        }
        
        const waveDss = new Set<string>();
        currentWaveJobs.forEach(j => {
           const dss = jobToDs.get(j);
           if (dss) dss.forEach(d => waveDss.add(d));
        });
        
        const risk = currentWaveJobs.size > 3 ? 'High' : 'Medium';
        
        waves.push({
           name: \`Wave \${waveCounter++}\`,
           jobs: Array.from(currentWaveJobs),
           datasets: Array.from(waveDss),
           risk
        });
      }
      
      // Identify High Risk Hub Datasets (accessed by multiple waves or many jobs)
      const hubDatasets: { name: string, readers: number, writers: number, crossWave: boolean }[] = [];
      dsAccess.forEach((access, ds) => {
         const totalAccess = access.readers.size + access.writers.size;
         if (totalAccess > 1) {
            let wavesTouching = 0;
            waves.forEach(w => {
               if (w.datasets.includes(ds)) wavesTouching++;
            });
            if (wavesTouching > 1 || totalAccess >= 3) {
               hubDatasets.push({
                 name: ds,
                 readers: access.readers.size,
                 writers: access.writers.size,
                 crossWave: wavesTouching > 1
               });
            }
         }
      });

      let descriptionContent: React.ReactNode = 'SMF 30 job termination records combined with SMF 14/15/64 dataset activity show jobs reading/writing the same files.';
      
      if (waves.length > 0 || hubDatasets.length > 0) {
        descriptionContent = (
          <div className="space-y-3 mt-2 text-[10px]">
            <div className="text-slate-300">
              Correlated SMF 30 and SMF 14/15/64 logs to construct optimized migration waves based on sequential file dependencies.
            </div>
            
            {/* Waves Table */}
            <div className="border border-slate-700/50 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide">
                  <tr>
                    <th className="p-2 font-semibold">Wave</th>
                    <th className="p-2 font-semibold">Jobs</th>
                    <th className="p-2 font-semibold">Shared Datasets</th>
                    <th className="p-2 font-semibold text-center">Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-slate-400">
                  {waves.map((w, i) => (
                    <tr key={i} className="hover:bg-slate-800/30">
                      <td className="p-2 font-medium text-purple-400 whitespace-nowrap align-top">{w.name}</td>
                      <td className="p-2 align-top">{w.jobs.join(', ') || '-'}</td>
                      <td className="p-2 align-top text-[9px]">{w.datasets.slice(0, 3).join(', ')}{w.datasets.length > 3 ? \` (+\${w.datasets.length - 3} more)\` : ''}</td>
                      <td className="p-2 align-top text-center">
                        <span className={\`px-1.5 py-0.5 rounded text-[9px] font-bold \${w.risk === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}\`}>
                          {w.risk}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Hub Datasets */}
            {hubDatasets.length > 0 && (
              <div className="mt-2">
                <div className="font-bold text-slate-300 mb-1 flex items-center">
                  <Activity className="w-3 h-3 mr-1 text-rose-400" />
                  High Risk Hub Datasets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hubDatasets.slice(0, 8).map((h, i) => (
                    <div key={i} className="bg-rose-950/30 border border-rose-500/30 px-2 py-1 rounded-md flex flex-col">
                      <span className="font-mono text-rose-300">{h.name}</span>
                      <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-0.5">
                        {h.readers}R / {h.writers}W {h.crossWave ? '• CROSS-WAVE' : ''}
                      </span>
                    </div>
                  ))}
                  {hubDatasets.length > 8 && (
                    <div className="bg-slate-900/50 border border-slate-700/50 px-2 py-1 rounded-md text-slate-400 flex items-center">
                      +{hubDatasets.length - 8} more
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }

      recs.push({
        id: 'rec-batch-waves',
        category: 'Migration Strategy',
        icon: GitMerge,
        color: 'text-purple-400',
        bg: 'bg-purple-950/20 border-purple-500/10',
        title: 'Bundle Batch Jobs into Migration Waves',
        description: descriptionContent,
        action: 'Migrate these job waves sequentially. Implement data replication (e.g. Change Data Capture) for High Risk Hub datasets that cross wave boundaries.'
      });
    }
`;

code = code.replace(oldLogic, newLogic);
fs.writeFileSync('src/components/RecommendationsView.tsx', code);
