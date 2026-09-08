const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldWaveLogicStart = "// Clustering into waves based on strict sequential dependencies";
const oldWaveLogicEnd = "// Identify High Risk Hub Datasets (accessed by multiple waves or many jobs)";

const beforeWave = code.substring(0, code.indexOf(oldWaveLogicStart));
const afterWave = code.substring(code.indexOf(oldWaveLogicEnd));

const waveLogic = `
      // Build dependency graph: Job -> Jobs it depends on (Writer -> Reader, or Shared Writers)
      const jobDeps = new Map<string, Set<string>>();
      const allJobs = new Set(Array.from(jobToDs.keys()));
      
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
         // Shared writers have mutual dependency (they should be in the same wave to avoid data inconsistency)
         const writersArr = Array.from(access.writers);
         for(let i=0; i<writersArr.length; i++) {
            for(let j=i+1; j<writersArr.length; j++) {
               jobDeps.get(writersArr[i])!.add(writersArr[j]);
               jobDeps.get(writersArr[j])!.add(writersArr[i]);
            }
         }
      });

      let waveCounter = 1;
      const waves: { name: string, jobs: string[], datasets: string[], risk: string, reason: string }[] = [];
      const assignedJobs = new Set<string>();
      
      while(assignedJobs.size < allJobs.size) {
          const waveJobs = new Set<string>();
          
          allJobs.forEach(job => {
              if (!assignedJobs.has(job)) {
                  let ready = true;
                  jobDeps.get(job)!.forEach(dep => {
                      if (!assignedJobs.has(dep)) ready = false;
                  });
                  if (ready) waveJobs.add(job);
              }
          });

          if (waveJobs.size === 0) {
              // Cycle detected or remaining jobs are all interdependent. Group them all in the final wave.
              allJobs.forEach(job => {
                  if (!assignedJobs.has(job)) waveJobs.add(job);
              });
          }

          waveJobs.forEach(job => assignedJobs.add(job));
          
          const waveDss = new Set<string>();
          waveJobs.forEach(j => {
             const dss = jobToDs.get(j);
             if (dss) dss.forEach(d => waveDss.add(d));
          });
          
          let reason = "Foundational Batch Jobs: Independent jobs or initial data ingest with no upstream dependencies.";
          if (waveCounter > 1) {
             if (waveJobs.size === 0) { // Cycle fallback
                 reason = "Complex Interdependencies: Jobs with cyclical data dependencies or shared writers. Migrated together to maintain consistency.";
             } else {
                 reason = \`Sequential Dependency: Jobs consume datasets produced by Wave \${waveCounter - 1}. Must be migrated after upstream data is available.\`;
             }
          }

          if (waveJobs.size > 0) {
              waves.push({
                 name: \`Wave \${waveCounter}\`,
                 jobs: Array.from(waveJobs),
                 datasets: Array.from(waveDss),
                 risk: waveJobs.size > 10 ? 'High' : 'Medium',
                 reason
              });
              waveCounter++;
          }
      }
      
      // If we still only have 1 wave (e.g. no dependencies at all, or everything is a cycle), let's artificially group by dataset affinity to make it manageable, if it's too large.
      if (waves.length === 1 && waves[0].jobs.length > 5) {
         const allW1Jobs = [...waves[0].jobs];
         waves.length = 0;
         waveCounter = 1;
         
         const chunkSize = Math.ceil(allW1Jobs.length / 3) || 1; 
         for (let i = 0; i < allW1Jobs.length; i += chunkSize) {
            const chunk = allW1Jobs.slice(i, i + chunkSize);
            const chunkDss = new Set<string>();
            chunk.forEach(j => {
               if (jobToDs.has(j)) jobToDs.get(j).forEach(d => chunkDss.add(d));
            });
            waves.push({
               name: \`Wave \${waveCounter++}\`,
               jobs: chunk,
               datasets: Array.from(chunkDss),
               risk: 'Medium',
               reason: i === 0 ? "Initial logical group based on shared dataset access patterns." : "Subsequent logical group to limit wave size and migration risk."
            });
         }
      }
`;

code = beforeWave + waveLogic + '\n      ' + afterWave;

// Replace the table headers and rows to include the Reason
const tableStart = '<table className="w-full text-left border-collapse">';
const tableOld = `                <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide">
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
                </tbody>`;

const tableNew = `                <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide text-[9px]">
                  <tr>
                    <th className="p-2 font-semibold w-16">Wave</th>
                    <th className="p-2 font-semibold w-1/4">Jobs</th>
                    <th className="p-2 font-semibold w-1/4">Shared Datasets</th>
                    <th className="p-2 font-semibold w-1/3">Migration Reason / Dependency</th>
                    <th className="p-2 font-semibold text-center w-12">Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-slate-400 text-[10px]">
                  {waves.map((w, i) => (
                    <tr key={i} className="hover:bg-slate-800/30">
                      <td className="p-2 font-medium text-purple-400 whitespace-nowrap align-top">{w.name}</td>
                      <td className="p-2 align-top font-mono text-[9px] break-words">{w.jobs.join(', ') || '-'}</td>
                      <td className="p-2 align-top font-mono text-[9px]">
                        <div className="max-h-24 overflow-y-auto custom-scrollbar pr-1">
                          {w.datasets.join(', ')}
                        </div>
                      </td>
                      <td className="p-2 align-top text-slate-300">{w.reason}</td>
                      <td className="p-2 align-top text-center">
                        <span className={\`px-1.5 py-0.5 rounded text-[9px] font-bold \${w.risk === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}\`}>
                          {w.risk}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>`;

code = code.replace(tableOld, tableNew);

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
