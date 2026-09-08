const fs = require('fs');
let code = fs.readFileSync('src/components/NetworkIngressView.tsx', 'utf8');

const hookDvipa = `  const dvipaActive = useMemo(() => {
    return dataset.smf119.some(r => r.record_subtype >= 32 && r.record_subtype <= 37);
  }, [dataset.smf119]);
`;

code = code.replace("  const remoteIps = useMemo(() => {", hookDvipa + "\n  const remoteIps = useMemo(() => {");

const uiBlock = `
      {/* DVIPA Alert Panel */}
      {dvipaActive && (
        <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border-amber-500/20 bg-amber-950/10">
          <div className="space-y-1">
            <h2 className="text-lg font-bold font-display text-amber-400 flex items-center">
              <Shield className="h-5 w-5 text-amber-500 mr-2" /> Dynamic VIPA (DVIPA) Detected
            </h2>
            <p className="text-xs text-slate-300">
              SMF 119 telemetry confirms Sysplex Distributor or DVIPA is actively migrating IP addresses across LPARs to prevent connection drops.
            </p>
          </div>
          <div className="bg-amber-950/40 border border-amber-500/20 rounded-xl px-4 py-3 text-xs max-w-sm">
            <span className="font-bold text-amber-400 block mb-1">Cloud Architecture Target:</span>
            <span className="text-amber-200/70 leading-relaxed text-[11px]">
              You must architect advanced cloud load-balancing rules, dynamic DNS routing, or cross-Availability-Zone auto-failover groups (e.g. Google Cloud Internal TCP/UDP Load Balancing) to preserve high-availability connectivity when migrating.
            </span>
          </div>
        </div>
      )}
`;

code = code.replace("{/* Target Modernization Registry */}", uiBlock + "\n      {/* Target Modernization Registry */}");

fs.writeFileSync('src/components/NetworkIngressView.tsx', code);
