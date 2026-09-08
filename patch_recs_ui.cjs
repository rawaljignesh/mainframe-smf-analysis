const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const tableStart = '{/* Waves Table */}';
const tableEnd = '        );\\n      }';

const beforeTable = code.substring(0, code.indexOf(tableStart));
const afterTable = code.substring(code.indexOf('        );\n      }'));

const newTableJSX = `
            {/* 1. Migration Waves Summary */}
            <div className="font-bold text-slate-300 mb-1 flex items-center mt-3">
              <span className="bg-purple-500/20 text-purple-400 w-4 h-4 rounded flex items-center justify-center mr-2 text-[10px]">1</span>
              Migration Waves Summary
            </div>
            <div className="border border-slate-700/50 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide text-[9px]">
                  <tr>
                    <th className="p-2 font-semibold w-16">Wave</th>
                    <th className="p-2 font-semibold w-1/4">Included Job Names</th>
                    <th className="p-2 font-semibold w-1/3">Primary Bounding Datasets</th>
                    <th className="p-2 font-semibold w-1/4">Business Function</th>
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
                      <td className="p-2 align-top text-slate-300">{w.func}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 2. Cross-Wave Data Replication Requirements */}
            {crossWaveReplication.length > 0 && (
              <div className="mt-4">
                <div className="font-bold text-slate-300 mb-1 flex items-center">
                  <span className="bg-rose-500/20 text-rose-400 w-4 h-4 rounded flex items-center justify-center mr-2 text-[10px]">2</span>
                  Cross-Wave Data Replication Requirements (Bridges)
                </div>
                <div className="border border-slate-700/50 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide text-[9px]">
                      <tr>
                        <th className="p-2 font-semibold w-1/4">Dataset Name</th>
                        <th className="p-2 font-semibold w-1/5">Written By</th>
                        <th className="p-2 font-semibold w-1/5">Read By</th>
                        <th className="p-2 font-semibold w-1/3">Replication Strategy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 text-slate-400 text-[10px]">
                      {crossWaveReplication.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-800/30">
                          <td className="p-2 align-top font-mono text-[9px] text-rose-300">{r.dataset}</td>
                          <td className="p-2 align-top text-slate-300">{r.writerJob} ({r.writerWave})</td>
                          <td className="p-2 align-top text-slate-300">{r.readerJob} ({r.readerWave})</td>
                          <td className="p-2 align-top text-slate-300 font-semibold">{r.strategy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. Anomalies & Orphaned Jobs */}
            {orphans.length > 0 && (
              <div className="mt-4">
                <div className="font-bold text-slate-300 mb-1 flex items-center">
                  <span className="bg-indigo-500/20 text-indigo-400 w-4 h-4 rounded flex items-center justify-center mr-2 text-[10px]">3</span>
                  Anomalies & Orphaned Jobs
                </div>
                <div className="border border-slate-700/50 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-800/50 text-slate-300 border-b border-slate-700/50 uppercase tracking-wide text-[9px]">
                      <tr>
                        <th className="p-2 font-semibold w-1/4">Job Name</th>
                        <th className="p-2 font-semibold w-3/4">Migration Strategy / Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 text-slate-400 text-[10px]">
                      {orphans.map((o, i) => (
                        <tr key={i} className="hover:bg-slate-800/30">
                          <td className="p-2 align-top font-mono text-[9px] text-indigo-300">{o.job}</td>
                          <td className="p-2 align-top text-slate-300">{o.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
`;

code = beforeTable + newTableJSX + afterTable;

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
