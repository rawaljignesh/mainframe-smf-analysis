const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

// Change <p> to <div> for description
code = code.replace('<p className="text-[11px] text-slate-400 leading-relaxed">\n                    {rec.description}\n                  </p>', '<div className="text-[11px] text-slate-400 leading-relaxed">\n                    {rec.description}\n                  </div>');

const oldLogic = `
    // 10. Batch Jobs to Migration Waves
    const hasBatchJobs = dataset.smf30 && dataset.smf30.some(r => r.record_subtype === 5);
    const hasDatasetActivity = (dataset.smf1415 && dataset.smf1415.length > 0) || (dataset.smf64 && dataset.smf64.length > 0);
    if (hasBatchJobs && hasDatasetActivity) {
      recs.push({
        id: 'rec-batch-waves',
        category: 'Migration Strategy',
        icon: GitMerge,
        color: 'text-purple-400',
        bg: 'bg-purple-950/20 border-purple-500/10',
        title: 'Bundle Batch Jobs into Migration Waves',
        description: 'SMF 30 (Subtype 5) job termination records combined with SMF 14/15/64 dataset activity show jobs reading/writing the same files.',
        action: 'Group batch jobs that share datasets into cohesive migration waves to minimize cross-platform latency during transition phases.'
      });
    }
`;

const newLogic = `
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

code = code.replace(oldLogic, newLogic);
fs.writeFileSync('src/components/RecommendationsView.tsx', code);
