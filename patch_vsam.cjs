const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const vsamStart = "// 12. VSAM to SQL vs NoSQL";
const vsamEnd = "// 13. Decouple CICS Apps from Backend Data";

const beforeVsam = code.substring(0, code.indexOf(vsamStart));
const afterVsam = code.substring(code.indexOf(vsamEnd));

const newVsamLogic = `// 12. VSAM to SQL vs NoSQL
    const hasVsamData = dataset.smf64 && dataset.smf64.length > 0;
    if (hasVsamData) {
      
      const clusterStats = new Map<string, { retrieved: number, inserted: number, deleted: number, jobs: Set<string> }>();

      dataset.smf64!.forEach(r => {
          const cluster = r.vsam_cluster_name || 'UNKNOWN';
          if (!clusterStats.has(cluster)) {
              clusterStats.set(cluster, { retrieved: 0, inserted: 0, deleted: 0, jobs: new Set() });
          }
          const stat = clusterStats.get(cluster)!;
          stat.retrieved += r.records_retrieved || 0;
          stat.inserted += r.records_inserted || 0;
          stat.deleted += r.records_deleted || 0;
          if (r.job_name) stat.jobs.add(r.job_name);
      });

      const vsamRows: { cluster: string, pattern: string, splitStress: string, target: string, just: string }[] = [];

      clusterStats.forEach((stat, cluster) => {
          const totalOps = stat.retrieved + stat.inserted + stat.deleted;
          const writeOps = stat.inserted + stat.deleted;
          const writeRatio = totalOps > 0 ? writeOps / totalOps : 0;
          
          let pattern = "Balanced";
          if (writeRatio > 0.5) pattern = "High Volatility (Write-Heavy)";
          else if (writeRatio < 0.1) pattern = "Read-Heavy / Sequential";
          
          // Heuristic for split stress based on insert/delete volume
          let splitStress = "Low";
          if (writeOps > 100000) splitStress = "High";
          else if (writeOps > 10000) splitStress = "Medium";
          
          let target = "SQL";
          let just = "Shared relational access with structured reads.";
          
          if (stat.jobs.size <= 2 && writeRatio > 0.3) {
              target = "NoSQL";
              just = "High insert/delete volatility, simple access pattern, ideal for Key-Value store.";
          } else if (stat.jobs.size > 2 && writeRatio <= 0.3) {
              target = "SQL";
              just = "Complex multi-job access pattern, read-heavy, benefits from transactional RDBMS.";
          } else if (splitStress === "High") {
              target = "NoSQL";
              just = "High split stress from random insertions, NoSQL scales out write operations better.";
          }
          
          vsamRows.push({
              cluster,
              pattern,
              splitStress,
              target,
              just
          });
      });

      const vsamContent = (
        <div className="space-y-4 mt-3 text-[10px] w-full">
            <div className="text-slate-300">
              Analyzed VSAM operational characteristics to provide a clear target state database pattern recommendation for each file asset.
            </div>

            <div className="border border-slate-700/50 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide text-[9px]">
                  <tr>
                    <th className="p-2 font-semibold w-1/4">VSAM Cluster Name</th>
                    <th className="p-2 font-semibold w-1/6">Read/Write Pattern Profile</th>
                    <th className="p-2 font-semibold w-1/6 text-center">Split Stress Level</th>
                    <th className="p-2 font-semibold w-1/6 text-center">Recommended Target</th>
                    <th className="p-2 font-semibold">Architectural Justification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-slate-400 text-[10px]">
                  {vsamRows.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-800/30">
                      <td className="p-2 align-top font-mono text-[9px] text-fuchsia-300">{r.cluster}</td>
                      <td className="p-2 align-top text-slate-300">{r.pattern}</td>
                      <td className="p-2 align-top text-center">
                        <span className={\`px-1.5 py-0.5 rounded text-[9px] font-bold \${r.splitStress === 'High' ? 'bg-red-500/20 text-red-400' : (r.splitStress === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400')}\`}>
                          {r.splitStress}
                        </span>
                      </td>
                      <td className="p-2 align-top text-center">
                        <span className={\`px-1.5 py-0.5 rounded text-[9px] font-bold \${r.target === 'NoSQL' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}\`}>
                          {r.target}
                        </span>
                      </td>
                      <td className="p-2 align-top text-slate-300">{r.just}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </div>
      );

      recs.push({
        id: 'rec-vsam-sql-nosql',
        category: 'Database Architecture',
        icon: Database,
        color: 'text-fuchsia-400',
        bg: 'bg-fuchsia-950/20 border-fuchsia-500/10',
        title: 'Determine Target for VSAM Files (SQL vs NoSQL)',
        description: vsamContent,
        action: 'Migrate random-access/key-value VSAM files to Cloud Bigtable or Firestore, and highly relational/sequential ones to Cloud SQL or AlloyDB.'
      });
    }

    `;

code = beforeVsam + newVsamLogic + afterVsam;
// Need to make it full width since it has a table
const fullWidthSearch = "const isFullWidth = rec.id === 'rec-batch-waves' || rec.id === 'rec-cics-db2-decouple' || rec.id === 'rec-compute-sizing-advanced';";
code = code.replace(fullWidthSearch, "const isFullWidth = rec.id === 'rec-batch-waves' || rec.id === 'rec-cics-db2-decouple' || rec.id === 'rec-compute-sizing-advanced' || rec.id === 'rec-vsam-sql-nosql';");

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
