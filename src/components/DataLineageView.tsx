/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { MainframeTelemetryDataset, SMF64Record, SMF1415Record } from '../types';
import { Search, Info, ShieldAlert, Award, FileSpreadsheet, HardDrive, ArrowUpDown } from 'lucide-react';

interface DataLineageViewProps {
  dataset: MainframeTelemetryDataset;
}

export default function DataLineageView({ dataset }: DataLineageViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'dataset_name' | 'openCount' | 'openTypeInput' | 'openTypeOutput'>('openCount');
  const [sortAsc, setSortAsc] = useState(false);

  // Group SMF 64 VSAM Cluster Activity
  const vsamData = useMemo(() => {
    const clusters: Record<string, { name: string; inserted: number; retrieved: number; deleted: number; jobs: Set<string> }> = {};

    dataset.smf64.forEach((r) => {
      const cluster = r.vsam_cluster_name || 'UNKNOWN';
      if (!clusters[cluster]) {
        clusters[cluster] = { name: cluster, inserted: 0, retrieved: 0, deleted: 0, jobs: new Set() };
      }
      clusters[cluster].inserted += r.records_inserted || 0;
      clusters[cluster].retrieved += r.records_retrieved || 0;
      clusters[cluster].deleted += r.records_deleted || 0;
      if (r.job_name) clusters[cluster].jobs.add(r.job_name);
    });

    return Object.values(clusters).map((c) => ({
      name: c.name,
      Inserted: c.inserted,
      Retrieved: c.retrieved,
      Deleted: c.deleted,
      jobCount: c.jobs.size,
      jobsList: Array.from(c.jobs).join(', ')
    }));
  }, [dataset.smf64]);

  // Aggregate and merge sequential datasets (SMF 14/15)
  const sequentialDatasets = useMemo(() => {
    const dsGroup: Record<string, {
      dataset_name: string;
      openCount: number;
      inputCount: number;
      outputCount: number;
      programs: Set<string>;
      jobs: Set<string>;
      vols: Set<string>;
    }> = {};

    dataset.smf1415.forEach((r) => {
      const dsn = r.dataset_name || 'UNKNOWN';
      if (!dsGroup[dsn]) {
        dsGroup[dsn] = {
          dataset_name: dsn,
          openCount: 0,
          inputCount: 0,
          outputCount: 0,
          programs: new Set(),
          jobs: new Set(),
          vols: new Set()
        };
      }
      dsGroup[dsn].openCount += 1;
      if (r.open_type === 'INPUT') dsGroup[dsn].inputCount += 1;
      if (r.open_type === 'OUTPUT') dsGroup[dsn].outputCount += 1;
      if (r.program_name) dsGroup[dsn].programs.add(r.program_name);
      if (r.job_name) dsGroup[dsn].jobs.add(r.job_name);
      if (r.volume_serial) dsGroup[dsn].vols.add(r.volume_serial);
    });

    const list = Object.values(dsGroup).map((d) => ({
      dataset_name: d.dataset_name,
      openCount: d.openCount,
      openTypeInput: d.inputCount,
      openTypeOutput: d.outputCount,
      programs: Array.from(d.programs),
      jobs: Array.from(d.jobs),
      volumes: Array.from(d.vols)
    }));

    // Sort list
    list.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });

    return list;
  }, [dataset.smf1415, sortField, sortAsc]);

  // Search filtered datasets
  const filteredDatasets = useMemo(() => {
    return sequentialDatasets.filter((ds) =>
      ds.dataset_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ds.programs.some(p => p.toLowerCase().includes(searchTerm.toLowerCase())) ||
      ds.jobs.some(j => j.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [sequentialDatasets, searchTerm]);

  // Handle Sort Change
  const requestSort = (field: 'dataset_name' | 'openCount' | 'openTypeInput' | 'openTypeOutput') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Recommendation engine for target Google Cloud SQL / storage
  const getGCPMigrationStrategy = (dsn: string) => {
    const name = dsn.toUpperCase();
    if (name.includes('LOADLIB')) {
      return {
        strategy: 'App Compilation (Containerization)',
        gcpTarget: 'Google Artifact Registry & Cloud Run',
        tech: 'Recompile COBOL with Elastic COBOL/GnuCOBOL into Java/C++ target files',
        risk: 'Low'
      };
    }
    if (name.includes('GENERAL.LEDGER') || name.includes('CUSTOMER.DB')) {
      return {
        strategy: 'Relational Database Migration',
        gcpTarget: 'Google Cloud SQL for PostgreSQL',
        tech: 'Convert physical flat files to standard Postgres schema tables via Cloud Data Fusion',
        risk: 'Medium'
      };
    }
    if (name.includes('PAYROLL') || name.includes('HR.')) {
      return {
        strategy: 'Durable Secure SQL/NoSQL Store',
        gcpTarget: 'Cloud SQL / Firestore',
        tech: 'Establish strict IAM-secured storage with column-level BigQuery encryption',
        risk: 'High'
      };
    }
    if (name.includes('PARMLIB')) {
      return {
        strategy: 'Config Mapping / Environment Variables',
        gcpTarget: 'Google Secret Manager / Cloud Run YAML',
        tech: 'Map z/OS control parameters to Cloud Metadata parameters',
        risk: 'Low'
      };
    }
    return {
      strategy: 'Cloud File Storage Sync',
      gcpTarget: 'Cloud Storage (Filestore)',
      tech: 'Map QSAM flat datasets to standard cloud buckets or managed NFS drives',
      risk: 'Low'
    };
  };

  return (
    <div id="data-lineage-view-container" className="space-y-6">
      {/* Summary Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold font-display text-slate-100 flex items-center">
            <HardDrive className="h-5 w-5 text-indigo-400 mr-2" /> Data Migration & Refactoring Sizing
          </h2>
          <p className="text-xs text-slate-400">
            z/OS datasets mapping and VSAM logical clusters read/write ratios used to isolate storage candidates.
          </p>
        </div>
        <div className="flex space-x-2 text-xs">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
            <span className="text-slate-400 block text-[10px] uppercase">Mapped Datasets</span>
            <span className="font-bold text-indigo-400 font-mono text-sm">{dataset._counts?.smf1415 || dataset.smf1415.length} QSAM flat files</span>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
            <span className="text-slate-400 block text-[10px] uppercase">Active VSAM Clusters</span>
            <span className="font-bold text-emerald-400 font-mono text-sm">{dataset._counts?.smf64 || dataset.smf64.length} Databases</span>
          </div>
        </div>
      </div>

      {/* VSAM activity block */}
      <div id="vsam-chart-container" className="glass-panel p-5 rounded-2xl space-y-4">
        <div>
          <h3 className="text-base font-bold font-display text-slate-200">Active VSAM Key Sequence / Entry Sequence Clusters</h3>
          <p className="text-xs text-slate-400">Sorts records inserted vs retrieved to prioritize Redis caching or NoSQL candidates</p>
        </div>

        <div className="h-72 w-full">
          {vsamData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vsamData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Record Operations', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, offset: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#f1f5f9'
                  }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Records Retrieved (Reads)" dataKey="Retrieved" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar name="Records Inserted (Writes)" dataKey="Inserted" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar name="Records Deleted" dataKey="Deleted" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm">
              No active VSAM cluster performance metrics parsed yet.
            </div>
          )}
        </div>

        {/* VSAM Active Clusters Top 5 */}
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
                      style={{ width: `${percent}%` }}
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

      {/* Small analysis advice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {vsamData.slice(0, 2).map((vsam) => {
            const isReadHeavy = vsam.Retrieved > vsam.Inserted * 5;
            return (
              <div key={vsam.name} className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 text-xs flex items-start space-x-2">
                <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-200">
                    Cluster Analysis: <span className="font-mono text-indigo-300">{vsam.name}</span>
                  </p>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Accessed by job(s) <span className="text-slate-300 font-semibold font-mono">{vsam.jobsList}</span>.
                    {isReadHeavy ? (
                      <span> Shows <span className="text-emerald-400 font-bold">heavy lookup characteristics</span> ({vsam.Retrieved} reads vs {vsam.Inserted} writes). Target standard GCP Memorystore / Redis caching ahead of cloud databases for 99% performance compliance.</span>
                    ) : (
                      <span> Shows <span className="text-blue-400 font-bold">frequent transactional writes</span> ({vsam.Inserted} inserts). Migrate to high IOPS Google Cloud SQL.</span>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sequential datasets table */}
      <div id="dataset-table-container" className="glass-panel p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Mainframe Sequential Flat Dataset Registry</h3>
            <p className="text-xs text-slate-400">Tracks legacy QSAM files accessed by JCL Batch & CICS programs</p>
          </div>

          <div className="relative max-w-xs w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500" />
            </span>
            <input
              type="text"
              placeholder="Search by dataset or program..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-9 pr-4 py-1.5 w-full rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Tabular data with target strategy */}
        <div className="overflow-x-auto border border-slate-900 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider font-mono">
                <th
                  onClick={() => requestSort('dataset_name')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-100 transition-colors"
                >
                  <div className="flex items-center space-x-1">
                    <span>Dataset Physical Name</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => requestSort('openCount')}
                  className="py-3 px-4 text-center cursor-pointer hover:text-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>Total Accesses</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => requestSort('openTypeInput')}
                  className="py-3 px-4 text-center cursor-pointer hover:text-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>Input Opens</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => requestSort('openTypeOutput')}
                  className="py-3 px-4 text-center cursor-pointer hover:text-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>Output Opens</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-3 px-4">Interacting Programs</th>
                <th className="py-3 px-4">GCP Target Service Advice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {filteredDatasets.length > 0 ? (
                filteredDatasets.map((ds) => {
                  const strat = getGCPMigrationStrategy(ds.dataset_name);
                  const isHighRisk = strat.risk === 'High';
                  const isMediumRisk = strat.risk === 'Medium';

                  return (
                    <tr key={ds.dataset_name} className="hover:bg-slate-900/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-200 select-all">
                        {ds.dataset_name}
                        {ds.volumes.length > 0 && (
                          <span className="block text-[10px] text-slate-500 font-normal">
                            VOLSER: {ds.volumes.join(', ')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-indigo-300 font-semibold">
                        {ds.openCount}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-400">
                        {ds.openTypeInput}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-emerald-400">
                        {ds.openTypeOutput}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {ds.programs.map((p) => (
                            <span key={p} className="text-[10px] bg-slate-950/70 border border-slate-800 font-mono text-slate-300 px-1.5 py-0.5 rounded">
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-semibold text-slate-100">{strat.gcpTarget}</span>
                            <span
                              className={`text-[9px] font-bold px-1.5 rounded uppercase tracking-wide ${
                                isHighRisk
                                  ? 'bg-red-950/50 text-red-400 border border-red-500/20'
                                  : isMediumRisk
                                  ? 'bg-amber-950/50 text-amber-400 border border-amber-500/20'
                                  : 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20'
                              }`}
                            >
                              Risk: {strat.risk}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 max-w-xs leading-normal">
                            {strat.tech}
                          </p>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-mono">
                    No sequential files matched search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
