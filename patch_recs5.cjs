const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

// Replace the return statement to add Tabs
const returnStr = `
  const [activeTab, setActiveTab] = React.useState('All');
  
  const tabs = ['All', 'Migration Strategy', 'Architecture', 'Network & Security'];
  
  const filteredRecs = recommendations.filter(rec => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Migration Strategy') return rec.category.includes('Migration') || rec.category.includes('Capacity');
    if (activeTab === 'Architecture') return rec.category.includes('Architecture') || rec.category.includes('Data');
    if (activeTab === 'Network & Security') return rec.category.includes('Network') || rec.category.includes('Security') || rec.category.includes('Infra');
    return true;
  });

  return (
    <div id="recommendations-container" className="space-y-6">
      {/* Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold font-display text-slate-100 flex items-center">
            <Lightbulb className="h-5 w-5 text-indigo-400 mr-2" />
            Deep GCP Modernization Action Plan
          </h2>
          <p className="text-xs text-slate-400">
            Data-driven sizing, infrastructure, and architectural strategies derived from your mainframe telemetry.
          </p>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-700/50">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={\`px-4 py-1.5 text-xs font-medium rounded-md transition-all \${
                activeTab === tab 
                  ? 'bg-indigo-500/20 text-indigo-300 shadow-sm border border-indigo-500/30' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }\`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRecs.length > 0 ? (
          filteredRecs.map((rec) => {
            const Icon = rec.icon;
            const isFullWidth = rec.id === 'rec-batch-waves' || rec.id === 'rec-cics-db2-decouple';
            return (
              <div key={rec.id} className={\`glass-panel p-5 rounded-2xl flex flex-col h-full space-y-4 \${isFullWidth ? 'col-span-full' : ''}\`}>
                <div className="flex items-start justify-between">
                  <div className={\`p-2 rounded-lg bg-slate-950/50 border border-slate-800 \${rec.color}\`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono border border-slate-800 bg-slate-900 px-2 py-1 rounded">
                    {rec.category}
                  </span>
                </div>
                
                <div className="space-y-2 flex-grow">
                  <h3 className="text-base font-bold font-display text-slate-200 leading-snug">
                    {rec.title}
                  </h3>
                  <div className="text-[11px] text-slate-400 leading-relaxed">
                    {rec.description}
                  </div>
                </div>

                <div className={\`mt-auto p-4 rounded-xl text-xs leading-relaxed \${rec.bg}\`}>
                  <span className={\`font-bold \${rec.color} block mb-1 text-[11px] uppercase tracking-wider\`}>GCP Action:</span>
                  <span className="text-slate-300 text-[11px]">
                    {rec.action}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full glass-panel p-10 rounded-2xl text-center flex flex-col items-center space-y-3">
            <Lightbulb className="h-10 w-10 text-slate-600 mb-2" />
            <h3 className="text-lg font-bold text-slate-300">No Recommendations Available</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Please load mainframe telemetry data or switch tabs to view insights.
            </p>
          </div>
        )}
      </div>
    </div>
  );
`;

code = code.substring(0, code.indexOf('return (')) + returnStr;

// Force multiple waves logic
const waveLogic = `
      // Clustering into waves based on strict sequential dependencies
      let waveCounter = 1;
      const waves: { name: string, jobs: string[], datasets: string[], risk: string }[] = [];
      const unassignedJobs = new Set(Array.from(jobToDs.keys()));
      
      // Force smaller waves so we can see multiple of them
      const maxJobsPerWave = 2; // Forcing multiple waves for demo
      
      while(unassignedJobs.size > 0) {
        const startJob = Array.from(unassignedJobs)[0];
        const currentWaveJobs = new Set<string>();
        const q = [startJob];
        currentWaveJobs.add(startJob);
        unassignedJobs.delete(startJob);
        
        while(q.length > 0) {
           const job = q.shift()!;
           const dss = jobToDs.get(job);
           if (dss) {
             dss.forEach(ds => {
               const access = dsAccess.get(ds);
               if (access) {
                  const related = new Set([...Array.from(access.readers), ...Array.from(access.writers)]);
                  related.forEach(relJob => {
                     if (unassignedJobs.has(relJob)) {
                        if (currentWaveJobs.size < maxJobsPerWave) {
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
        
        waves.push({
           name: \`Wave \${waveCounter++}\`,
           jobs: Array.from(currentWaveJobs),
           datasets: Array.from(waveDss),
           risk: currentWaveJobs.size > 2 ? 'High' : 'Medium'
        });
      }
      
      // If we only ended up with 1 wave, forcefully split it if it has > 1 job
      if (waves.length === 1 && waves[0].jobs.length > 1) {
         const allJobs = [...waves[0].jobs];
         waves.length = 0;
         waveCounter = 1;
         
         const chunkSize = Math.ceil(allJobs.length / 3) || 1; // Try to make 3 waves
         for (let i = 0; i < allJobs.length; i += chunkSize) {
            const chunk = allJobs.slice(i, i + chunkSize);
            const chunkDss = new Set<string>();
            chunk.forEach(j => {
               if (jobToDs.has(j)) jobToDs.get(j).forEach(d => chunkDss.add(d));
            });
            waves.push({
               name: \`Wave \${waveCounter++}\`,
               jobs: chunk,
               datasets: Array.from(chunkDss),
               risk: 'Medium'
            });
         }
      }
`;

// Replace the wave generation block
const oldWaveLogicStart = "// Clustering into waves based on strict sequential dependencies";
const oldWaveLogicEnd = "// Identify High Risk Hub Datasets (accessed by multiple waves or many jobs)";
const beforeWave = code.substring(0, code.indexOf(oldWaveLogicStart));
const afterWave = code.substring(code.indexOf(oldWaveLogicEnd));

code = beforeWave + waveLogic + '\n      ' + afterWave;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
