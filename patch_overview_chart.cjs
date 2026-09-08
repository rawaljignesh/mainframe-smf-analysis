const fs = require('fs');
let code = fs.readFileSync('src/components/OverviewView.tsx', 'utf8');

const areaChartBlock = `<AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorStandardCP" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorzIIP" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Processor Seconds', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, offset: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Area
                    type="monotone"
                    name="Standard CP Workload (MLC Billable)"
                    dataKey="StandardCP"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorStandardCP)"
                  />
                  <Area
                    type="monotone"
                    name="zIIP Offloaded Core Time"
                    dataKey="zIIP"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorzIIP)"
                  />
                </AreaChart>`;

const newChartBlock = `<BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Processor Seconds', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, offset: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                      fontFamily: 'Inter, sans-serif'
                    }}
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  />
                  <Legend verticalAlign="top" height={36} iconType="rect" />
                  <Bar
                    stackId="a"
                    name="zIIP Offloaded Core Time"
                    dataKey="zIIP"
                    fill="#10b981"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    stackId="a"
                    name="Standard CP Workload (MLC Billable)"
                    dataKey="StandardCP"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>`;

if(code.includes(areaChartBlock)) {
    code = code.replace(areaChartBlock, newChartBlock);
    fs.writeFileSync('src/components/OverviewView.tsx', code);
    console.log("Replaced successfully!");
} else {
    console.log("Could not find the AreaChart block to replace.");
}
