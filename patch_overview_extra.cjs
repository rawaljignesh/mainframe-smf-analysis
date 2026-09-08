const fs = require('fs');
let code = fs.readFileSync('src/components/OverviewView.tsx', 'utf8');

// Add useMemo for DB2 Clustering
const hookDb2 = `  const db2Clusters = useMemo(() => {
    const groups = {};
    dataset.smf101.forEach((r) => {
      if (r.db2_group_name) {
        if (!groups[r.db2_group_name]) groups[r.db2_group_name] = new Set();
        if (r.db2_member_name) groups[r.db2_group_name].add(r.db2_member_name);
      }
    });
    return Object.entries(groups).map(([group, members]) => ({
      group,
      members: Array.from(members)
    }));
  }, [dataset.smf101]);

  const mqQsgs = useMemo(() => {
    const qsgs = {};
    if (!dataset.smf116) return [];
    dataset.smf116.forEach((r) => {
      if (r.mq_qsg_name) {
        if (!qsgs[r.mq_qsg_name]) qsgs[r.mq_qsg_name] = new Set();
        if (r.queue_manager_name) qsgs[r.mq_qsg_name].add(r.queue_manager_name);
      }
    });
    return Object.entries(qsgs).map(([qsg, qmgrs]) => ({
      qsg,
      qmgrs: Array.from(qmgrs)
    }));
  }, [dataset.smf116]);
`;

code = code.replace("  const db2Distribution = useMemo(() => {", hookDb2 + "\n  const db2Distribution = useMemo(() => {");

// Now add the UI blocks
const uiBlock = `
        {/* DB2 Data Sharing Groups */}
        <div id="db2-clustering-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">DB2 Data Sharing Groups</h3>
            <p className="text-xs text-slate-400">Identifies High-Availability Database Clustering</p>
            <div className="space-y-3 mt-4">
              {db2Clusters.length > 0 ? (
                db2Clusters.map((cluster, i) => (
                  <div key={i} className="p-3 bg-slate-950/40 border border-slate-900 rounded-lg space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-slate-200 block">Group: {cluster.group}</span>
                      <span className="text-emerald-400 font-bold">{cluster.members.length} Nodes</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">Members: {cluster.members.join(', ') || 'N/A'}</div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">No DB2 Data Sharing Groups detected</div>
              )}
            </div>
          </div>
          <div className="mt-4 p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-xl text-[10px] text-slate-300 leading-relaxed">
            <span className="font-bold text-emerald-400">Cloud Target:</span> Maps directly to highly available multi-node clusters like AWS Aurora Read Replicas or Cloud SQL HA.
          </div>
        </div>

        {/* MQ Queue Sharing Groups */}
        <div id="mq-qsg-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">MQ Queue Sharing Groups</h3>
            <p className="text-xs text-slate-400">Identifies Cross-Sysplex Shared Queues</p>
            <div className="space-y-3 mt-4">
              {mqQsgs.length > 0 ? (
                mqQsgs.map((qsg, i) => (
                  <div key={i} className="p-3 bg-slate-950/40 border border-slate-900 rounded-lg space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-slate-200 block">QSG: {qsg.qsg}</span>
                      <span className="text-indigo-400 font-bold">{qsg.qmgrs.length} QMgrs</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">Managers: {qsg.qmgrs.join(', ') || 'N/A'}</div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">No Queue Sharing Groups detected</div>
              )}
            </div>
          </div>
          <div className="mt-4 p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-xl text-[10px] text-slate-300 leading-relaxed">
            <span className="font-bold text-indigo-400">Cloud Target:</span> Replace with clustered message mesh or Amazon MQ Network of Brokers for shared access.
          </div>
        </div>
`;

code = code.replace("      </div>\n    </div>\n  );\n}", uiBlock + "      </div>\n    </div>\n  );\n}");
code = code.replace("lg:grid-cols-4 gap-6", "lg:grid-cols-4 xl:grid-cols-5 gap-6");

fs.writeFileSync('src/components/OverviewView.tsx', code);
