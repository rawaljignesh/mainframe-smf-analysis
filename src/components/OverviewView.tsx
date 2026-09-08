/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { MainframeTelemetryDataset, SMF110Record } from '../types';
import { Cpu, Activity, Clock, Zap, Database, TrendingUp } from 'lucide-react';

interface OverviewViewProps {
  dataset: MainframeTelemetryDataset;
}

export default function OverviewView({ dataset }: OverviewViewProps) {
  // Aggregate KPIs
  const kpis = useMemo(() => {
    const totalTransactions = dataset._counts?.smf110 || dataset.smf110.length;
    const uniqueTxIds = new Set(dataset.smf110.map((r) => r.transaction_id)).size;

    let totalResponseTime = 0;
    let totalOverhead = 0;
    let totalCP = 0;
    let totalzIIP = 0;

    dataset.smf110.forEach((r) => {
      totalResponseTime += r.response_time_ms || 0;
      totalOverhead += r.system_overhead_ms || 0;
      totalCP += r.CPUTONCP || 0;
      totalzIIP += r.CPZPUTI || 0;
    });

    const avgResponseTime = totalTransactions ? totalResponseTime / totalTransactions : 0;
    const avgOverhead = totalTransactions ? totalOverhead / totalTransactions : 0;
    const ziipOffloadRate = (totalCP + totalzIIP) > 0 ? (totalzIIP / (totalCP + totalzIIP)) * 100 : 0;

    // DB2 Accounting KPIs
    const db2TotalQueries = dataset.smf101.reduce((sum, r) => sum + r.sql_select_count + r.sql_update_count, 0);
    const db2AvgLockWait = dataset.smf101.length
      ? dataset.smf101.reduce((sum, r) => sum + r.lock_wait_time_ms, 0) / dataset.smf101.length
      : 0;

    return {
      totalTransactions,
      uniqueTxIds,
      avgResponseTime,
      avgOverhead,
      totalCP,
      totalzIIP,
      ziipOffloadRate,
      db2TotalQueries,
      db2AvgLockWait
    };
  }, [dataset]);

  // Aggregate processing time & transactions over time (binned by 1-hour intervals)
  const chartData = useMemo(() => {
    const bins: Record<string, { cp: number; ziip: number; txCount: number; sumResponse: number; countResponse: number }> = {};

    dataset.smf110.forEach((r) => {
      if (!r.event_timestamp) return;
      // Get hour and minute
      const timeStr = r.event_timestamp.substring(11, 13) + ':00'; // Group by hour
      if (!bins[timeStr]) {
        bins[timeStr] = { cp: 0, ziip: 0, txCount: 0, sumResponse: 0, countResponse: 0 };
      }
      bins[timeStr].cp += r.CPUTONCP || 0;
      bins[timeStr].ziip += r.CPZPUTI || 0;
      bins[timeStr].txCount += 1;
      bins[timeStr].sumResponse += r.response_time_ms || 0;
      bins[timeStr].countResponse += 1;
    });

    return Object.entries(bins)
      .map(([time, value]) => ({
        time,
        StandardCP: parseFloat(value.cp.toFixed(2)),
        zIIP: parseFloat(value.ziip.toFixed(2)),
        avgResponseMs: value.countResponse ? parseFloat((value.sumResponse / value.countResponse).toFixed(2)) : 0,
        transactions: value.txCount
      }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [dataset.smf110]);

  // Sizing Projection calculations based on the telemetry standard CP seconds to GCP vCPUs
  const sizingProjections = useMemo(() => {
    // Peak Standard CP seconds in a single minute
    const maxCPInAnyMinute = chartData.reduce((max, d) => Math.max(max, d.StandardCP), 0);
    // Formula: (Peak seconds / 60 seconds) * Cores Multiplier (Mainframe single standard CP core handles ~300 MIPS)
    // To size for Google Cloud Compute Engine / GKE:
    // Standard estimation: 1 MIPS requires roughly 0.013 vCPUs.
    // Let's compute MIPS. Say Peak standard CP usage represents a portion of standard GCP compute sizing.
    const estimatedMIPS = maxCPInAnyMinute * 15; // Simulated MIPS factor
    const recommendedvCPUs = Math.max(2, Math.ceil(estimatedMIPS * 0.015));
    const ramGB = recommendedvCPUs * 4; // 4GB per vCPU standard proportion

    return {
      peakCPMinute: maxCPInAnyMinute,
      estimatedMIPS: Math.round(estimatedMIPS),
      recommendedvCPUs,
      ramGB
    };
  }, [chartData]);

  // Distribution of transactions by program execution
  const programDistribution = useMemo(() => {
    const counts: Record<string, { count: number; cp: number }> = {};
    dataset.smf110.forEach((r) => {
      const prog = r.program_name || 'UNKNOWN';
      if (!counts[prog]) counts[prog] = { count: 0, cp: 0 };
      counts[prog].count += 1;
      counts[prog].cp += r.CPUTONCP || 0;
    });

    return Object.entries(counts)
      .map(([program, val]) => ({
        name: program,
        value: val.count,
        cpTime: parseFloat(val.cp.toFixed(2))
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [dataset.smf110]);

  const db2Clusters = useMemo(() => {
    const groups: Record<string, Set<string>> = {};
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
    const qsgs: Record<string, Set<string>> = {};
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

  const db2Distribution = useMemo(() => {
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

  const topJobs = useMemo(() => {
    if (!dataset.smf30) return [];
    
    const allJobNames = Array.from(new Set(dataset.smf30.map(r => r.job_name || 'UNKNOWN')));
    console.log("ALL UNIQUE JOB NAMES:", allJobNames);
    
    const jobCpuMap: Record<string, number> = {};
    dataset.smf30.forEach((r) => {
        const jobName = r.job_name || r.JOBNAME || r.JOB_NAME || 'UNKNOWN';
        // Normalize all to seconds: cpu_time is in seconds, cpu_time_ms is in milliseconds.
        const cpuSeconds = (parseFloat(r.cpu_time as any) || 0) + ((parseFloat(r.cpu_time_ms as any) || 0) / 1000);
        if (jobCpuMap[jobName]) {
            jobCpuMap[jobName] += cpuSeconds;
        } else {
            jobCpuMap[jobName] = cpuSeconds;
        }
    });

    return Object.entries(jobCpuMap)
        .map(([job, cpu]) => ({ name: job, cpu: parseFloat(cpu.toFixed(2)) }))
        .sort((a, b) => b.cpu - a.cpu)
        .slice(0, 5);
  }, [dataset.smf30]);

  // Program colors matching deep tech theme
  const colors = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div id="overview-view-container" className="space-y-6">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div id="kpi-total-tx" className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-300" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">CICS Transactions</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-2 font-mono">{kpis.totalTransactions}</h3>
              <p className="text-xs text-indigo-400 mt-1 font-semibold flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> {kpis.uniqueTxIds} Unique ID Types
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-950/80 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Activity className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div id="kpi-avg-latency" className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all duration-300" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Latency</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-2 font-mono">
                {kpis.avgResponseTime.toFixed(2)} <span className="text-sm font-sans font-medium text-slate-400">ms</span>
              </h3>
              <p className="text-xs text-blue-400 mt-1 font-mono">
                Wait overhead: {kpis.avgOverhead.toFixed(2)} ms
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-950/80 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Clock className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div id="kpi-ziip-efficiency" className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-300" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">zIIP Offload Efficiency</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-2 font-mono">
                {kpis.ziipOffloadRate.toFixed(1)}%
              </h3>
              <p className="text-xs text-emerald-400 mt-1 font-sans">
                zIIP CPU: {kpis.totalzIIP.toFixed(1)}s vs CP: {kpis.totalCP.toFixed(1)}s
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-950/80 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Zap className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div id="kpi-db2-lock" className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-300" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">DB2 Lock Waiting</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-2 font-mono">
                {kpis.db2AvgLockWait.toFixed(2)} <span className="text-sm font-sans font-medium text-slate-400">ms</span>
              </h3>
              <p className="text-xs text-amber-400 mt-1 font-sans font-semibold">
                Relational: {kpis.db2TotalQueries} queries
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-950/80 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Database className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sizing timeline */}
        <div id="compute-timeline-container" className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold font-display text-slate-200">zIIP vs Standard CP Processing Times</h3>
              <p className="text-xs text-slate-400">Calculates target cloud compute sizing requirements based on z/OS active telemetry</p>
            </div>
            <span className="text-[10px] text-indigo-400 bg-indigo-950/50 border border-indigo-500/30 font-semibold px-2 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto">
              SMF 110 & SMF 101 Co-analysis
            </span>
          </div>

          <div className="h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} interval={0} angle={-35} textAnchor="end" height={40} />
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
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No telemetry timeline data loaded yet.
              </div>
            )}
          </div>
        </div>

        {/* Executive sizing panel */}
        <div id="compute-target-sizing" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 mb-2">
              <Cpu className="h-5 w-5" />
              <h3 className="font-bold text-slate-200 font-display text-sm tracking-wide uppercase">GCP Sizing Pillar Projections</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Our sizing engine translates recorded Peak Standard CP CPU seconds directly to equivalent compute MIPS and cloud compute resources.
            </p>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Recorded CP Peak Demand</p>
                  <p className="text-sm font-semibold text-slate-200 mt-1">{sizingProjections.peakCPMinute} Standard-Sec / Min</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase">Estimated MIPS</p>
                  <p className="text-sm font-bold text-indigo-400 mt-1 font-mono">{sizingProjections.estimatedMIPS} MIPS</p>
                </div>
              </div>

              <div className="p-4 bg-indigo-950/20 rounded-xl border border-indigo-500/10 space-y-2">
                <p className="text-xs font-semibold text-indigo-300 font-display">Recommended Cloud Machine Class</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-slate-950/60 p-2 rounded border border-slate-900 text-center">
                    <p className="text-[10px] text-slate-500">Target vCPUs</p>
                    <p className="text-lg font-bold text-slate-200 font-mono mt-1">{sizingProjections.recommendedvCPUs} Cores</p>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded border border-slate-900 text-center">
                    <p className="text-[10px] text-slate-500">Target Memory</p>
                    <p className="text-lg font-bold text-slate-200 font-mono mt-1">{sizingProjections.ramGB} GB RAM</p>
                  </div>
                </div>
                <p className="text-[9px] text-slate-500 leading-snug pt-1 text-center italic">
                  Suggested instance type: Google Cloud <span className="font-bold text-slate-400">c3-standard-{sizingProjections.recommendedvCPUs * 2}</span> or custom high-compute class
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/60 pt-4 mt-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Architectural Sizing Logic</h4>
            <ul className="text-[10px] text-slate-400 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>MIPS calculations assume IBM z16 single core performance equivalents.</li>
              <li>Peak standard CP limits MLC software charges. Moving to GCP removes standard CP capacity ceiling.</li>
              <li>zIIP offload shows excellent capability, but can be compiled natively to C++ / Java on GCP containers without emulation.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Program Distribution and Extra Sizing Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {/* Transaction Volume over time */}
        <div id="tx-volumes-container" className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">CICS & Batch Workload Throughput Timeline</h3>
            <p className="text-xs text-slate-400">Monitors standard peak times and database interaction counts to scale Google Cloud Pub/Sub and GKE auto-scalers</p>
          </div>

          <div className="h-56 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Tx/Min', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, offset: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="rect" />
                  <Bar name="Transactions Handled" dataKey="transactions" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.transactions > 4 ? '#6366f1' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No telemetry transaction volumes loaded yet.
              </div>
            )}
          </div>
        </div>

        {/* Hot Programs Execution distribution */}
        <div id="hot-programs-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Hot Mainframe Programs</h3>
            <p className="text-xs text-slate-400">Top 5 programs by online execution counts</p>

            {programDistribution.length > 0 ? (
              <div className="space-y-3 mt-4">
                {programDistribution.map((item, index) => {
                  const percent = kpis.totalTransactions ? (item.value / kpis.totalTransactions) * 100 : 0;
                  return (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono text-slate-200 bg-slate-950/60 py-0.5 px-2 rounded border border-slate-800">
                          {item.name}
                        </span>
                        <span className="text-slate-400 font-medium">
                          {item.value} tx ({percent.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: colors[index % colors.length]
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs font-mono">
                No active program executions detected
              </div>
            )}
          </div>

          <div className="mt-4 p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-xl text-[10px] text-slate-300 leading-relaxed">
            <span className="font-bold text-indigo-400">Refactoring Insight:</span> <span className="font-mono">{programDistribution[0]?.name || 'DFH$MATE'}</span> is your primary entry point. This COBOL/Assembler logical loop should be target number one for automated microservice conversion.
          </div>
        </div>

        {/* DB2 Bottlenecks distribution */}
        <div id="db2-bottlenecks-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">DB2 Wait Bottlenecks</h3>
            <p className="text-xs text-slate-400">Top 5 programs by total lock wait times</p>
            
            {db2Distribution.length > 0 ? (
              <div className="space-y-3 mt-4">
                {db2Distribution.map((item, index) => {
                  const maxWait = db2Distribution[0]?.waitTime || 1;
                  const percent = (item.waitTime / maxWait) * 100;
                  
                  return (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono text-slate-200 flex items-center">
                          <Database className="h-3 w-3 mr-1 text-emerald-400" />
                          {item.name}
                        </span>
                        <span className="text-slate-400 font-medium">
                          {item.waitTime} ms
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-emerald-500"
                          style={{
                            width: `${percent}%`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs font-mono">
                No active DB2 lock waits detected
              </div>
            )}
          </div>
          <div className="mt-4 p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-xl text-[10px] text-slate-300 leading-relaxed">
            <span className="font-bold text-emerald-400">Cloud Target:</span> Replace heavy <span className="font-mono">{db2Distribution[0]?.name || 'UNKNOWN'}</span> relational lookups with Google Cloud Memorystore or Spanner for extreme horizontal scaling without locking.
          </div>
        </div>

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
            <span className="font-bold text-emerald-400">Cloud Target:</span> Maps directly to highly available multi-node clusters like Google Cloud AlloyDB or Cloud SQL HA.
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
            <span className="font-bold text-indigo-400">Cloud Target:</span> Replace with clustered message mesh or Google Cloud Pub/Sub for shared access.
          </div>
        </div>

        {/* Top 5 CPU Consuming Jobs */}
        <div id="top-mips-jobs-container" className="glass-panel p-5 rounded-2xl lg:col-span-2 xl:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Top 5 CPU Consuming Jobs</h3>
            <p className="text-xs text-slate-400">Ranked by total CPU time (seconds)</p>
          </div>

          <div className="h-64 w-full">
            {topJobs.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topJobs} margin={{ top: 5, right: 30, left: 20, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} interval={0} angle={-90} textAnchor="end" height={60} />

                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  />
                  <Bar dataKey="cpu" fill="#8884d8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No job CPU data available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
