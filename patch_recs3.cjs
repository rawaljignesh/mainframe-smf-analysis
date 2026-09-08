const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const oldLogic13 = `
    // 13. Decouple CICS Apps from Backend Data
    const hasDb2PerfData = dataset.smf102 && dataset.smf102.length > 0;
    if (hasCicsData && hasDb2PerfData) {
      recs.push({
        id: 'rec-cics-db2-decouple',
        category: 'Application Architecture',
        icon: Code2,
        color: 'text-pink-400',
        bg: 'bg-pink-950/20 border-pink-500/10',
        title: 'Decouple CICS Apps from Backend Data Structures',
        description: 'SMF 110 (Class 4) combined with SMF 102 Db2 performance records allow mapping transaction programs directly to Db2 SQL objects.',
        action: 'Extract embedded SQL from CICS programs into microservices or API layers deployed on Cloud Run or GKE to decouple the architecture.'
      });
    }
`;

const newLogic13 = `
    // 13. Decouple CICS Apps from Backend Data
    const hasDb2PerfData = dataset.smf102 && dataset.smf102.length > 0;
    if (hasCicsData && hasDb2PerfData) {
      const cicsTxMap = new Map<string, string>();
      dataset.smf110!.forEach(r => {
        if (r.transaction_id && r.program_name) {
          cicsTxMap.set(r.transaction_id, r.program_name);
        }
      });
      
      const db2Map = new Map<string, Set<string>>();
      dataset.smf102!.forEach(r => {
        if (r.plan_name && r.statement_type) {
          if (!db2Map.has(r.plan_name)) db2Map.set(r.plan_name, new Set());
          db2Map.get(r.plan_name)!.add(r.statement_type);
        }
      });

      const matchedPlans: { plan: string, program: string, statements: string[] }[] = [];
      db2Map.forEach((stmts, plan) => {
        const matchTx = cicsTxMap.get(plan);
        const matchProg = Array.from(cicsTxMap.values()).find(v => v === plan);
        if (matchTx || matchProg) {
           matchedPlans.push({
             plan,
             program: matchTx || matchProg || plan,
             statements: Array.from(stmts)
           });
        } else {
           matchedPlans.push({
             plan,
             program: 'Unknown / Implicit Mapping',
             statements: Array.from(stmts)
           });
        }
      });

      let desc13: React.ReactNode = 'SMF 110 (Class 4) combined with SMF 102 Db2 performance records allow mapping transaction programs directly to Db2 SQL objects.';
      if (matchedPlans.length > 0) {
        desc13 = (
          <div className="space-y-2 mt-2">
            <div>Correlated <strong>{matchedPlans.length} active CICS/DB2 execution profiles:</strong></div>
            <div className="max-h-40 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
              {matchedPlans.map((m, idx) => (
                <div key={idx} className="p-2 bg-slate-900/50 rounded border border-slate-700/50 text-[10px]">
                  <div className="font-bold text-slate-300 mb-1 uppercase tracking-wide">Plan: {m.plan} (Prog: {m.program})</div>
                  <div className="text-slate-400"><strong className="text-slate-300">SQL Executed:</strong> {m.statements.join(', ') || 'N/A'}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }
      
      recs.push({
        id: 'rec-cics-db2-decouple',
        category: 'Application Architecture',
        icon: Code2,
        color: 'text-pink-400',
        bg: 'bg-pink-950/20 border-pink-500/10',
        title: 'Decouple CICS Apps from Backend Data Structures',
        description: desc13,
        action: 'Extract embedded SQL from CICS programs into microservices or API layers deployed on Cloud Run or GKE to decouple the architecture.'
      });
    }
`;

code = code.replace(oldLogic13, newLogic13);
fs.writeFileSync('src/components/RecommendationsView.tsx', code);
