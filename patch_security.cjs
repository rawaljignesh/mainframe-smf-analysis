const fs = require('fs');
let code = fs.readFileSync('src/components/SecurityView.tsx', 'utf8');

const search = "  const authMethods = useMemo(() => {";
const replacement = `  const topOffenders = useMemo(() => {
    const counts = {};
    dataset.smf80.filter(r => r.event_qualifier === 'FAIL').forEach(r => {
      const user = r.user_id || 'UNKNOWN';
      if (!counts[user]) counts[user] = { count: 0, target: r.resource_name };
      counts[user].count++;
    });
    return Object.entries(counts)
      .map(([user, data]) => ({ user, count: data.count, target: data.target }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [dataset.smf80]);

` + search;

code = code.replace(search, replacement);

const search2 = "{/* Security Violation list - executive timeline */}";
const replacement2 = `        {/* Top Offenders */}
        <div className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Top Access Offenders</h3>
            <p className="text-xs text-slate-400">Users with most authorization failures</p>
            <div className="space-y-3 mt-4">
              {topOffenders.length > 0 ? (
                topOffenders.map((offender, i) => (
                  <div key={i} className="flex justify-between items-center text-xs p-2 bg-slate-950/40 border border-slate-900 rounded-lg">
                    <div>
                      <span className="font-mono text-slate-200 block">{offender.user}</span>
                      <span className="text-[10px] text-slate-500">Target: {offender.target}</span>
                    </div>
                    <span className="text-red-400 font-bold">{offender.count} Fails</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">No offenders detected</div>
              )}
            </div>
          </div>
          <div className="mt-4 p-3 bg-red-950/20 border border-red-500/10 rounded-xl text-[10px] text-slate-300 leading-relaxed">
            <span className="font-bold text-red-400">Cloud Target:</span> Block access upstream via GCP IAM rather than allowing resources to reject traffic.
          </div>
        </div>
        
        ` + search2;

code = code.replace(search2, replacement2);
code = code.replace('grid-cols-1 lg:grid-cols-3', 'grid-cols-1 lg:grid-cols-4');
code = code.replace('lg:col-span-2', 'lg:col-span-2');

fs.writeFileSync('src/components/SecurityView.tsx', code);
