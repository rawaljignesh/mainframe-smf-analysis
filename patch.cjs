const fs = require('fs');
let code = fs.readFileSync('src/components/OverviewView.tsx', 'utf8');
const search = "  // Program colors matching deep tech theme";
const replacement = `  const db2Distribution = useMemo(() => {
    const counts: Record<string, { count: number; wait: number }> = {};
    dataset.smf101.forEach((r) => {
      const corr = r.correlation_id || 'UNKNOWN';
      if (!counts[corr]) counts[corr] = { count: 0, wait: 0 };
      counts[corr].count += (r.sql_select_count + r.sql_update_count) || 0;
      counts[corr].wait += r.lock_wait_time_ms || 0;
    });
    return Object.entries(counts)
      .map(([correlation, val]) => ({
        name: correlation,
        value: val.count,
        waitTime: parseFloat(val.wait.toFixed(2))
      }))
      .sort((a, b) => b.waitTime - a.waitTime)
      .slice(0, 5);
  }, [dataset.smf101]);

` + search;
code = code.replace(search, replacement);
fs.writeFileSync('src/components/OverviewView.tsx', code);
