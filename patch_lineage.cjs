const fs = require('fs');
let code = fs.readFileSync('src/components/DataLineageView.tsx', 'utf8');

const search = "      {/* Small analysis advice */}";
const replacement = `      {/* VSAM Active Clusters Top 5 */}
      <div id="vsam-top-container" className="glass-panel p-5 rounded-2xl space-y-4">
        <div>
          <h3 className="text-base font-bold font-display text-slate-200">Most Active VSAM Clusters</h3>
          <p className="text-xs text-slate-400">Top 5 databases by combined read/write operations</p>
        </div>
        <div className="space-y-3 mt-4">
          {vsamData.length > 0 ? (
            vsamData.slice(0, 5).map((vsam, index) => {
              const maxOps = (vsamData[0]?.Retrieved || 0) + (vsamData[0]?.Inserted || 0);
              const totalOps = vsam.Retrieved + vsam.Inserted + vsam.Deleted;
              const percent = maxOps ? (totalOps / maxOps) * 100 : 0;
              return (
                <div key={vsam.name} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-slate-200 bg-slate-950/60 py-0.5 px-2 rounded border border-slate-800">
                      {vsam.name}
                    </span>
                    <span className="text-slate-400 font-medium">
                      {totalOps.toLocaleString()} I/O Ops
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 bg-emerald-500"
                      style={{ width: \`\${percent}%\` }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs font-mono">No active VSAM clusters detected</div>
          )}
        </div>
      </div>

` + search;

code = code.replace(search, replacement);
fs.writeFileSync('src/components/DataLineageView.tsx', code);
