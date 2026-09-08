/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { MainframeTelemetryDataset, SMF80Record } from '../types';
import { ShieldAlert, Fingerprint, Lock, ShieldX, UserCheck, AlertTriangle } from 'lucide-react';

interface SecurityViewProps {
  dataset: MainframeTelemetryDataset;
}

export default function SecurityView({ dataset }: SecurityViewProps) {
  // Aggregate Authentication Methods
  const topOffenders = useMemo(() => {
    const counts: Record<string, { count: number, target: string }> = {};
    dataset.smf80.filter(r => r.event_qualifier === 1).forEach(r => {
      const user = r.user_id || 'UNKNOWN';
      if (!counts[user]) counts[user] = { count: 0, target: r.resource_name };
      counts[user].count++;
    });
    return Object.entries(counts)
      .map(([user, data]) => ({ user, count: data.count, target: data.target }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [dataset.smf80]);

  const authMethods = useMemo(() => {
    const methods: Record<string, number> = {
      PASSWORD: 0,
      PASSTICKET: 0,
      MFA: 0
    };

    dataset.smf80.forEach((r) => {
      const method = (r.auth_method || 'PASSWORD').toUpperCase();
      if (!methods[method]) {
        methods[method] = 0;
      }
      methods[method] += 1;
    });

    return Object.entries(methods)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0);
  }, [dataset.smf80]);

  // Aggregate security threats & violations
  // Violations can be found in:
  // 1. SMF 80 records where event_qualifier === 1
  // 2. Console Logs where msg_id === 'ICH408I'
  const securityThreats = useMemo(() => {
    const list: Array<{
      id: string;
      timestamp: string;
      user: string;
      target: string;
      msgId: string;
      details: string;
      severity: 'High' | 'Medium';
    }> = [];

    // Process RACF SMF 80 violations
    dataset.smf80.forEach((r, idx) => {
      if (r.event_qualifier === 1) {
        list.push({
          id: `smf80-viol-${idx}`,
          timestamp: r.event_timestamp || new Date().toISOString(),
          user: r.user_id || 'UNKNOWN',
          target: r.resource_name || 'GENERAL_RESOURCE',
          msgId: 'SMF 80 RACF',
          details: `RACF Access Denied: User unauthorized to open resource with ${r.auth_method || 'credentials'}.`,
          severity: 'Medium'
        });
      }
    });

    // Process Console ICH408I violations
    dataset.consoleLogs.forEach((c, idx) => {
      if (c.msg_id === 'ICH408I' || c.console_line.includes('ICH408I')) {
        // Try parsing user and dataset from console line
        // ICH408I USER(MARVIN99) GROUP(SYS1) NAME(MARVIN ANDERSON) PAYROLL.MASTER.DATA CL(DATASET) INSUFFICIENT ACCESS AUTHORITY
        const userMatch = c.console_line.match(/USER\(([^)]+)\)/);
        const dsMatch = c.console_line.match(/NAME\([^)]+\)\s+([A-Z0-9.]+)/) || c.console_line.match(/CL\(DATASET\)\s+(\S+)/);

        const user = userMatch ? userMatch[1] : 'MARVIN99';
        const dsn = dsMatch ? dsMatch[0].replace('CL(DATASET)', '').trim() : 'PAYROLL.MASTER.DATA';

        list.push({
          id: `console-ich408i-${idx}`,
          timestamp: c.event_timestamp || new Date().toISOString(),
          user: user,
          target: dsn,
          msgId: 'ICH408I (RACF)',
          details: `System Authorization Violation: Insufficient Access Authority level. Security descriptor blocked read access.`,
          severity: 'High'
        });
      } else if (c.console_line.includes('ABEND AEY9') || c.console_line.includes('ABEND ASRA')) {
        // Include severe application abends as architectural operational risks
        const userMatch = c.console_line.match(/USER\s+(\S+)/);
        const user = userMatch ? userMatch[1] : 'DB2ADMIN';
        list.push({
          id: `console-abend-${idx}`,
          timestamp: c.event_timestamp || new Date().toISOString(),
          user: user,
          target: 'CICS Runtime',
          msgId: 'ABEND FAULT',
          details: c.console_line,
          severity: 'Medium'
        });
      }
    });

    // Sort by timestamp
    return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [dataset.smf80, dataset.consoleLogs]);

  // Auth colors matching tech theme
  const COLORS = ['#10b981', '#6366f1', '#f59e0b']; // Green (MFA), Blue (PassTicket), Amber (Password)

  return (
    <div id="security-view-container" className="space-y-6">
      {/* Overview Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold font-display text-slate-100 flex items-center">
            <Fingerprint className="h-5 w-5 text-indigo-400 mr-2" /> RACF Security & Audit Compliance
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            SMF 80 audit records parse user login authority, system passwords, and dataset unauthorized access attempts.
          </p>
        </div>
        <div className="flex space-x-2 text-xs">
          <div className="bg-red-950/20 border border-red-500/20 rounded-xl px-3 py-2">
            <span className="text-red-400 block text-[10px] uppercase font-bold">RACF Violations</span>
            <span className="font-bold text-red-300 font-mono text-sm">
              {securityThreats.filter(t => t.msgId.includes('RACF') || t.msgId.includes('ICH')).length} Denied
            </span>
          </div>
          <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl px-3 py-2">
            <span className="text-emerald-400 block text-[10px] uppercase font-bold">Total RACF Events</span>
            <span className="font-bold text-emerald-300 font-mono text-sm">{dataset._counts?.smf80 || dataset.smf80.length} Records</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Auth Methods Doughnut Chart */}
        <div id="auth-methods-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">z/OS Sign-on Credentials</h3>
            <p className="text-xs text-slate-400">Distribution of active connection verification techniques</p>

            <div className="h-48 w-full mt-4 flex items-center justify-center">
              {authMethods.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={authMethods}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {authMethods.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '12px'
                      }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">
                  No credential telemetry parsed.
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-2 space-y-2 text-xs">
            <h4 className="font-bold text-slate-300">Modernization Strategy: Federated IAM</h4>
            <p className="text-[10px] text-slate-400 leading-normal">
              PassTicket/Password signons should be direct targets for elimination. In GCP target states, authenticate endpoints directly with <span className="font-semibold text-slate-200">Google Cloud Identity & Access Management (IAM)</span> tied to active directories with hardware MFA token validation.
            </p>
          </div>
        </div>

                {/* Top Offenders */}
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
        
        {/* Security Violation list - executive timeline */}
        <div id="threat-timeline-container" className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold font-display text-slate-200">Security Access Violations Timeline</h3>
              <p className="text-xs text-slate-400">Tracks physical dataset locks triggered by unauthorized active mainframe job loops</p>
            </div>
            <span className="text-[10px] text-red-400 bg-red-950/40 border border-red-500/20 font-semibold px-2.5 py-1 rounded">
              High Severity Risks
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
            {securityThreats.length > 0 ? (
              securityThreats.map((threat) => {
                const isHigh = threat.severity === 'High';
                return (
                  <div
                    key={threat.id}
                    className={`p-3 rounded-xl border flex flex-col md:flex-row md:items-start justify-between gap-3 text-xs ${
                      isHigh
                        ? 'bg-red-950/15 border-red-500/15 hover:border-red-500/35'
                        : 'bg-amber-950/10 border-amber-500/10 hover:border-amber-500/25'
                    } transition-colors duration-200`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                            isHigh ? 'bg-red-950/60 text-red-400' : 'bg-amber-950/60 text-amber-400'
                          }`}
                        >
                          {threat.msgId}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 font-mono text-[10px]">
                          {threat.timestamp.substring(11, 19)} UTC
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-300 font-semibold">User: <span className="font-mono bg-slate-950/50 py-0.5 px-1.5 border border-slate-900 rounded">{threat.user}</span></span>
                      </div>
                      <p className="text-slate-200 leading-normal">{threat.details}</p>
                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                        <span className="font-bold text-indigo-400 uppercase">Target Resource:</span>
                        <span className="font-mono text-slate-300 select-all">{threat.target}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 self-end md:self-start bg-slate-950/60 px-2 py-1 border border-slate-900 rounded text-[10px] font-mono shrink-0">
                      {isHigh ? (
                        <>
                          <ShieldX className="h-3 w-3 text-red-400" />
                          <span className="text-red-400 font-bold">Severity: High</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-3 w-3 text-amber-400" />
                          <span className="text-amber-400 font-bold">Severity: Med</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-500 text-xs font-mono">
                No authorization threats or abend codes detected. Your telemetry is completely clean!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* IAM Modernization Advice */}
      <div className="glass-panel p-5 rounded-2xl space-y-3">
        <h3 className="text-base font-bold font-display text-slate-200">GCP Zero Trust Cloud Mapping Blueprint</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Mainframes achieve security via physical RACF blocks (such as dataset profiles mapped in ICH408I console messages). Translating this to modern cloud applications requires adopting a <span className="font-semibold text-slate-200">Zero Trust Network Architecture</span>:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 space-y-1">
            <p className="font-semibold text-indigo-300">1. IAM Policies instead of System Keys</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Remove hardcoded user parameters. Replace dataset profiles with secure IAM buckets and fine-grained cloud permissions targeting microservice accounts.
            </p>
          </div>
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 space-y-1">
            <p className="font-semibold text-indigo-300">2. Customer-Managed Encryption Keys</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Mainframe hardware cryptos (CPACF) find a direct modern equivalent in Google Cloud Key Management Service (KMS) managing hardware HSM security loops.
            </p>
          </div>
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 space-y-1">
            <p className="font-semibold text-indigo-300">3. Apigee Enterprise Guardrails</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Instead of RACF terminal checkpoints, secure API communication with rate-limiting, OAuth token rotation, and SQL injection perimeters at the Apigee level.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
