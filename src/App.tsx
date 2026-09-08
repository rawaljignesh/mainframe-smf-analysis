/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, Sparkles } from 'lucide-react';
import {
  LayoutDashboard,
  HardDrive,
  Server,
  Network,
  Fingerprint,
  Terminal,
  Cpu,
  Layers,
  FileText,
  AlertTriangle,
  Github,
  HelpCircle,
  Clock,
  Database,
  TrendingUp,
  RotateCcw,
  Loader2
} from 'lucide-react';

import { PRELOADED_DATASET } from './data';
import { MainframeTelemetryDataset } from './types';

// Subcomponents
import FileDropzone from './components/FileDropzone';
import OverviewView from './components/OverviewView';
import DataLineageView from './components/DataLineageView';
import NetworkIngressView from './components/NetworkIngressView';
import SecurityView from './components/SecurityView';
import ConsoleLogsView from './components/ConsoleLogsView';
import { RecommendationsView } from './components/RecommendationsView';
import McpInsightsView from './components/McpInsightsView';
import GeminiAssistant from './components/GeminiAssistant';
import { Sparkles } from 'lucide-react'; // ensure Sparkles is imported if not already from './components/McpInsightsView';


type DashboardView = 'OVERVIEW' | 'DATA_LINEAGE' | 'NETWORK' | 'SECURITY' | 'CONSOLE' | 'RECOMMENDATIONS' | 'MCP_INSIGHTS';

export default function App() {
  const [activeView, setActiveView] = useState<DashboardView>('OVERVIEW');
  const [dataset, setDataset] = useState<MainframeTelemetryDataset>(PRELOADED_DATASET);
  const [loadedFilename, setLoadedFilename] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeminiOpen, setIsGeminiOpen] = useState(false);
  
  useEffect(() => {
    // Fetch data from BigQuery via our backend API
    const fetchBQData = async () => {
      try {
        const response = await fetch('/api/telemetry');
        if (response.ok) {
          const data = await response.json();
          setDataset(data);
          setLoadedFilename('BigQuery Dataset (smf_analysis)');
        } else {
          console.warn("BQ fetch failed, using preloaded dataset");
          setDataset(PRELOADED_DATASET);
        }
      } catch (error) {
        console.error("Failed to load BigQuery data:", error);
        setDataset(PRELOADED_DATASET);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBQData();
  }, []);

  // Statistics summaries
  const recordCounts = useMemo(() => {
    if (dataset._counts) {
      return {
        smf110: dataset._counts.smf110,
        smf101: dataset._counts.smf101,
        smf119: dataset._counts.smf119,
        smf80: dataset._counts.smf80,
        smf1415: dataset._counts.smf1415,
        smf64: dataset._counts.smf64,
        smf116: dataset._counts.smf116,
        smf30: dataset._counts.smf30 || 0,
        smf102: dataset._counts.smf102 || 0,
        consoleLogs: dataset._counts.consoleLogs
      };
    }
    return {
      smf110: dataset.smf110.length,
      smf101: dataset.smf101.length,
      smf119: dataset.smf119.length,
      smf80: dataset.smf80.length,
      smf1415: dataset.smf1415.length,
      smf64: dataset.smf64.length,
      smf116: dataset.smf116.length,
      smf30: dataset.smf30?.length || 0,
      smf102: dataset.smf102?.length || 0,
      consoleLogs: dataset.consoleLogs.length
    };
  }, [dataset]);

  const handleDataParsed = (parsed: MainframeTelemetryDataset, filename: string) => {
    setDataset(parsed);
    setLoadedFilename(filename);
    setActiveView('OVERVIEW'); // Reset view to overview on file drop
  };

  const handleResetToDefault = () => {
    setDataset(PRELOADED_DATASET);
    setLoadedFilename(null);
  };

  const totalLoaded =
    recordCounts.smf110 +
    recordCounts.smf101 +
    recordCounts.smf119 +
    recordCounts.smf80 +
    recordCounts.smf1415 +
    recordCounts.smf64 +
    recordCounts.smf116 +
    recordCounts.smf30 +
    recordCounts.smf102 +
    recordCounts.consoleLogs;

  // Cloud Readiness computation based on active telemetry state
  const cloudReadiness = useMemo(() => {
    const totalCP = dataset.smf110.reduce((sum, r) => sum + (r.CPUTONCP || 0), 0);
    const totalzIIP = dataset.smf110.reduce((sum, r) => sum + (r.CPZPUTI || 0), 0);
    const ziipOffloadRate = (totalCP + totalzIIP) > 0 ? (totalzIIP / (totalCP + totalzIIP)) * 100 : 0;
    
    const base = 72;
    const ziipOffset = Math.min(18, ziipOffloadRate * 0.2);
    const secureSockets = dataset.smf119.filter(s => s.local_port === 443 || s.local_port === 1433).length;
    const totalSockets = dataset.smf119.length;
    const socketOffset = totalSockets ? (secureSockets / totalSockets) * 10 : 5;
    
    return Math.min(100, Math.round(base + ziipOffset + socketOffset));
  }, [dataset]);

  const viewsList = [
    { id: 'OVERVIEW', label: 'Executive Overview', subLabel: 'Compute & Sizing Pillar', icon: LayoutDashboard },
    { id: 'DATA_LINEAGE', label: 'Data & VSAM Lineage', subLabel: 'Data Migration Pillar', icon: HardDrive },
    { id: 'NETWORK', label: 'API & Ingress Mapping', subLabel: 'Integration Pillar', icon: Network },
    { id: 'SECURITY', label: 'RACF Security Compliance', subLabel: 'Risk & Audit Pillar', icon: Fingerprint },
    { id: 'CONSOLE', label: 'Operator Console Syslog', subLabel: 'Telemetry Live Feed', icon: Terminal },
    { id: 'RECOMMENDATIONS', label: 'GCP Recommendations', subLabel: 'Modernization Action Plan', icon: Lightbulb },
    { id: 'MCP_INSIGHTS', label: 'MAT MCP Insights', subLabel: 'AI Assessment Server', icon: Server }
  ] as const;

  return (
    <div className="h-screen max-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col overflow-hidden antialiased selection:bg-indigo-500/35 selection:text-white">
      {/* Visual background atmospheric effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-indigo-500/5 blur-[120px]" />
        <div className="absolute -bottom-[40%] -right-[20%] w-[80%] h-[80%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      {/* Main Top Header Navigation Bar - Professional Polish */}
      <nav className="h-16 relative z-10 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center shrink-0 shadow-lg shadow-indigo-900/20">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-base tracking-tight text-white uppercase font-display">z/OS Discovery Suite</span>
            <div className="hidden md:block h-6 w-[1px] bg-slate-700 mx-1"></div>
            <span className="hidden md:inline text-xs font-mono text-slate-400">v2.4.0_PROD</span>
          </div>
        </div>

        {/* Global telemetry status indicators */}
        <div className="flex items-center gap-6">
          <div className="flex gap-2 items-center text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-400 font-medium uppercase tracking-wider font-mono">System Ready: SMF Feed Active</span>
          </div>
          <div className="hidden lg:flex items-center space-x-2 bg-slate-900/50 border border-slate-800 py-1.5 px-3 rounded-lg text-xs font-mono">
            <span className="text-slate-400">Stream Records:</span>
            <span className="text-indigo-400 font-bold">{totalLoaded}</span>
          </div>
          <button 
            onClick={() => setIsGeminiOpen(!isGeminiOpen)}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white py-1.5 px-4 rounded-lg text-xs font-bold font-mono transition-colors shadow-lg shadow-indigo-900/20"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Ask Gemini</span>
          </button>
        </div>
      </nav>

      {/* Main Body Layout */}
      <div className="flex-1 flex flex-col md:flex-row relative z-10 overflow-hidden">
        {/* Sidebar Nav & Dropzone */}
        <aside className="w-full md:w-80 shrink-0 border-r border-slate-800 bg-slate-900/30 p-4 space-y-4 flex flex-col overflow-y-auto">
          <div className="space-y-1">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-3">
              Assessment Pillars
            </div>
            <nav className="space-y-1.5">
              {viewsList.map((view) => {
                const IconComponent = view.icon;
                const isActive = activeView === view.id;
                return (
                  <button
                    key={view.id}
                    id={`nav-${view.id.toLowerCase()}`}
                    onClick={() => setActiveView(view.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 group flex items-start space-x-3 border ${
                      isActive
                        ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <IconComponent className={`h-4 w-4 mt-0.5 shrink-0 transition-transform ${isActive ? 'text-indigo-400 scale-105' : 'text-slate-500 group-hover:text-slate-300'}`} />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold font-display tracking-wide">{view.label}</div>
                      <div className="text-[10px] text-slate-500 font-sans tracking-tight leading-none">{view.subLabel}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Cloud Readiness Widget */}
          <div className="p-4 bg-indigo-950/25 rounded-xl border border-indigo-800/30 space-y-2">
            <div className="text-[10px] text-indigo-300 font-bold tracking-wider font-mono">CLOUD READINESS</div>
            <div className="text-2xl font-bold text-white font-mono flex items-baseline gap-1">
              {cloudReadiness}
              <span className="text-xs text-indigo-400 font-sans font-normal">%</span>
            </div>
            <div className="w-full h-1 bg-slate-850 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
                style={{ width: `${cloudReadiness}%` }}
              ></div>
            </div>
          </div>

          {/* Quick counters box */}
          <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3">
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
              <span>Telemetry Streams</span>
              <span className="text-[9px] bg-slate-900 px-1.5 py-0.5 text-indigo-400 border border-slate-800 rounded">Active</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-slate-400">
              <div className="flex justify-between">
                <span>SMF 110 (CICS Performance)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf110}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 101 (DB2 Accounting)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf101}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 119 (Network Sockets)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf119}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 80 (RACF Logins)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf80}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 14/15 (Batch Datasets)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf1415}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 64 (VSAM Operations)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf64}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 116 (MQ Series)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf116}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 30 (Job Terminations)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf30}</span>
              </div>
              <div className="flex justify-between">
                <span>SMF 102 (DB2 Performance)</span>
                <span className="text-slate-200 font-bold">{recordCounts.smf102}</span>
              </div>
            </div>
          </div>

          {/* Dropzone is nested cleanly in sidebar for continuous upload capabilities */}
          <div className="mt-auto pt-4 border-t border-slate-800 space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block font-mono">
              Custom Data Upload
            </span>
            <FileDropzone
              onDataParsed={handleDataParsed}
              onResetToDefault={handleResetToDefault}
              loadedFilename={loadedFilename}
              recordCounts={recordCounts}
            />
          </div>
        </aside>

        {/* Main Interactive Display Area */}
        <main className="flex-1 min-w-0 p-6 overflow-y-auto h-full bg-slate-950 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
              <div className="text-white font-display font-bold text-lg">Querying BigQuery...</div>
              <div className="text-slate-400 font-mono text-xs">Analyzing 1,000,000+ SMF records</div>
            </div>
          )}
          
          {/* Active Data Source indicator */}
          <div className="mb-4 flex items-center justify-between text-xs bg-indigo-950/20 border border-indigo-900/20 p-3 rounded-xl">
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              <span className="text-slate-400 font-medium">
                {loadedFilename ? (
                  <span>Using custom stream: <span className="font-mono text-emerald-400 font-bold">{loadedFilename}</span></span>
                ) : (
                  <span>Using <span className="text-indigo-400 font-bold">z/OS Mainframe Preloaded Simulation Stream</span> (z16 specs)</span>
                )}
              </span>
            </div>
            {loadedFilename && (
              <button
                onClick={handleResetToDefault}
                className="flex items-center text-slate-400 hover:text-slate-200 space-x-1 font-mono text-[10px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Data</span>
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeView === 'OVERVIEW' && <OverviewView dataset={dataset} />}
              {activeView === 'DATA_LINEAGE' && <DataLineageView dataset={dataset} />}
              {activeView === 'NETWORK' && <NetworkIngressView dataset={dataset} />}
              {activeView === 'SECURITY' && <SecurityView dataset={dataset} />}
              {activeView === 'CONSOLE' && <ConsoleLogsView consoleLogs={dataset.consoleLogs} totalCount={dataset._counts?.consoleLogs} />}
              {activeView === 'RECOMMENDATIONS' && <RecommendationsView dataset={dataset} />}
              {activeView === 'MCP_INSIGHTS' && <McpInsightsView />}
            </motion.div>
          </AnimatePresence>
        </main>
        <AnimatePresence>
          {isGeminiOpen && (
            <GeminiAssistant isOpen={isGeminiOpen} onClose={() => setIsGeminiOpen(false)} dataset={dataset} />
          )}
        </AnimatePresence>
      </div>

      {/* Footer Status Bar - Professional Polish style */}
      <footer className="h-8 border-t border-slate-800 bg-slate-900 flex items-center justify-between px-6 text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono shrink-0">
        <div className="flex gap-6">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            Parser: JSONL Engine v1.2
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Memory Usage: 1.2GB
          </span>
        </div>
        <div className="hidden md:block">Environment: Assessment Sandbox (Internal Only)</div>
      </footer>
    </div>
  );
}
