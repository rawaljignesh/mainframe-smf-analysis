/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ConsoleLogRecord } from '../types';
import { Search, Terminal, Filter, Calendar, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ConsoleLogsViewProps {
  consoleLogs: ConsoleLogRecord[];
  totalCount?: number;
}

export default function ConsoleLogsView({ consoleLogs, totalCount }: ConsoleLogsViewProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'RACF' | 'ABEND' | 'JES'>('ALL');

  // Filter and parse messages
  const filteredLogs = useMemo(() => {
    return consoleLogs.filter((log) => {
      // Filter by type
      if (filterType === 'RACF') {
        if (log.msg_id !== 'ICH408I' && !log.console_line.includes('ICH408I')) return false;
      } else if (filterType === 'ABEND') {
        if (!log.console_line.includes('ABEND') && !log.console_line.includes('DFHFC0501')) return false;
      } else if (filterType === 'JES') {
        if (!log.console_line.includes('HASP') && !log.console_line.includes('IEF')) return false;
      }

      // Filter by text search
      if (search) {
        const text = log.console_line.toLowerCase() + log.msg_id.toLowerCase();
        return text.includes(search.toLowerCase());
      }

      return true;
    });
  }, [consoleLogs, search, filterType]);

  const getLogStyle = (line: string, msgId: string) => {
    if (msgId === 'ICH408I' || line.includes('ICH408I') || line.includes('INSUFFICIENT')) {
      return {
        badgeBg: 'bg-red-950/60 text-red-400 border-red-500/20',
        textStyle: 'text-red-200 font-mono',
        indicator: 'border-l-4 border-red-500'
      };
    }
    if (line.includes('ABEND') || line.includes('FAULT') || line.includes('RC=8')) {
      return {
        badgeBg: 'bg-amber-950/60 text-amber-400 border-amber-500/20',
        textStyle: 'text-amber-200 font-mono',
        indicator: 'border-l-4 border-amber-500'
      };
    }
    if (line.includes('STARTED') || line.includes('ACTIVE') || line.includes('RC=0')) {
      return {
        badgeBg: 'bg-emerald-950/60 text-emerald-400 border-emerald-500/20',
        textStyle: 'text-emerald-200 font-mono',
        indicator: 'border-l-4 border-emerald-500'
      };
    }
    return {
      badgeBg: 'bg-slate-900 text-slate-400 border-slate-800',
      textStyle: 'text-slate-300 font-mono',
      indicator: 'border-l-4 border-slate-700'
    };
  };

  return (
    <div id="console-logs-container" className="space-y-6">
      {/* Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold font-display text-slate-100 flex items-center">
            <Terminal className="h-5 w-5 text-indigo-400 mr-2 animate-pulse" /> Operator Console Log Analyzer
          </h2>
          <p className="text-xs text-slate-400">
            Real-time parsing of z/OS Syslog outputs captures system abends, job scheduler metrics (JES2/JES3), and critical runtime alerts.
          </p>
        </div>
        <span className="text-xs text-slate-400 bg-slate-950/50 py-1 px-3 border border-slate-800 rounded-xl font-mono">
          Logs Scanned: <span className="text-indigo-400 font-bold">{totalCount || consoleLogs.length} Records</span>
        </span>
      </div>

      {/* Filter and search panel */}
      <div className="glass-panel p-4 rounded-xl flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-display border transition-all ${
              filterType === 'ALL'
                ? 'bg-indigo-600 text-slate-100 border-indigo-500'
                : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            All Messages
          </button>
          <button
            onClick={() => setFilterType('RACF')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-display border transition-all flex items-center space-x-1 ${
              filterType === 'RACF'
                ? 'bg-red-950/60 text-red-300 border-red-500/50'
                : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <span>RACF Authorization</span>
          </button>
          <button
            onClick={() => setFilterType('ABEND')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-display border transition-all flex items-center space-x-1 ${
              filterType === 'ABEND'
                ? 'bg-amber-950/60 text-amber-300 border-amber-500/50'
                : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <span>Application Abends</span>
          </button>
          <button
            onClick={() => setFilterType('JES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-display border transition-all flex items-center space-x-1 ${
              filterType === 'JES'
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <span>JES2 / Batch Ops</span>
          </button>
        </div>

        <div className="relative max-w-sm w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-500" />
          </span>
          <input
            type="text"
            placeholder="Search console lines by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input pl-9 pr-4 py-1.5 w-full rounded-xl text-xs font-mono"
          />
        </div>
      </div>

      {/* Log Feed Display */}
      <div className="glass-panel p-5 rounded-2xl">
        <div className="flex justify-between items-center pb-4 border-b border-slate-900/60">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">z/OS TELEMETRY LIVE FEED</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">SYSTEM ID: PRD1</span>
        </div>

        <div className="space-y-2 mt-4 max-h-[480px] overflow-y-auto pr-1 font-mono text-[11px] leading-relaxed">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log, index) => {
              const styles = getLogStyle(log.console_line, log.msg_id);

              return (
                <div
                  key={`console-log-${index}`}
                  className={`p-3 bg-slate-950/50 border border-slate-900 rounded-lg flex flex-col md:flex-row md:items-start justify-between gap-3 ${styles.indicator}`}
                >
                  <div className="space-y-1 md:col-span-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border font-mono ${styles.badgeBg}`}>
                        {log.msg_id}
                      </span>
                      <span className="text-slate-600 font-sans">|</span>
                      <span className="text-slate-500 font-mono text-[10px]">
                        {log.event_timestamp ? log.event_timestamp.substring(11, 19) : '00:00:00'} UTC
                      </span>
                      <span className="text-slate-600 font-sans">|</span>
                      <span className="text-[10px] text-indigo-400 font-sans">z/OS Stream</span>
                    </div>

                    <p className={`select-all ${styles.textStyle}`}>
                      {log.console_line}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-20 text-slate-500 font-mono text-xs">
              No matching z/OS syslog records found in the telemetry stream.
            </div>
          )}
        </div>
      </div>

      {/* Quick reference guide to Syslog error codes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-sans">
        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1">
          <p className="font-bold text-red-400 font-mono">ICH408I</p>
          <p className="text-slate-400 text-[10px] leading-normal">
            RACF Security access violation. A batch job or transactions tried to read an unauthorized physical dataset.
          </p>
        </div>
        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1">
          <p className="font-bold text-amber-400 font-mono">DFHFC0501</p>
          <p className="text-slate-400 text-[10px] leading-normal">
            CICS File Control abend code (e.g. AEY9, ASRA). Signifies resource definitions missing or memory page faults.
          </p>
        </div>
        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1">
          <p className="font-bold text-emerald-400 font-mono">HASP373 / HASP395</p>
          <p className="text-slate-400 text-[10px] leading-normal">
            JES2 Job initiated (HASP373) or ended (HASP395). Tells the assessment engine standard batch window execution lengths.
          </p>
        </div>
        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1">
          <p className="font-bold text-slate-300 font-mono">IEF403I / IEF404I</p>
          <p className="text-slate-400 text-[10px] leading-normal">
            z/OS system task initialized (IEF403I) or step ended (IEF404I) mapping resource cleanup and storage releases.
          </p>
        </div>
      </div>
    </div>
  );
}
