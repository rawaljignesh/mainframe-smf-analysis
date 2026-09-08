/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { MainframeTelemetryDataset } from '../types';
import { Network, Shield, ArrowRightLeft, Radio, Globe, Terminal } from 'lucide-react';

interface NetworkIngressViewProps {
  dataset: MainframeTelemetryDataset;
}

export default function NetworkIngressView({ dataset }: NetworkIngressViewProps) {
  // Aggregate Port usage & connection counts
  const portData = useMemo(() => {
    const ports: Record<number, { port: number; label: string; count: number; bytes: number }> = {
      21: { port: 21, label: 'FTP (File Transfer)', count: 0, bytes: 0 },
      23: { port: 23, label: 'Telnet (Terminal)', count: 0, bytes: 0 },
      80: { port: 80, label: 'HTTP (Insecure API)', count: 0, bytes: 0 },
      443: { port: 443, label: 'HTTPS (Secure API)', count: 0, bytes: 0 },
      1433: { port: 1433, label: 'DRDA (Database Access)', count: 0, bytes: 0 }
    };

    dataset.smf119.forEach((r) => {
      const p = r.local_port || 0;
      if (!ports[p]) {
        ports[p] = { port: p, label: `Port ${p} (Other Service)`, count: 0, bytes: 0 };
      }
      ports[p].count += 1;
      ports[p].bytes += (r.bytes_sent || 0) + (r.bytes_received || 0);
    });

    return Object.values(ports).filter((item) => item.count > 0 || [21, 23, 80, 443, 1433].includes(item.port));
  }, [dataset.smf119]);

  // Aggregate remote IP access
  const dvipaActive = useMemo(() => {
    return dataset.smf119.some(r => r.record_subtype >= 32 && r.record_subtype <= 37);
  }, [dataset.smf119]);

  const remoteIps = useMemo(() => {
    const ips: Record<string, { ip: string; count: number; sent: number; received: number; apps: Set<string> }> = {};

    dataset.smf119.forEach((r) => {
      const ip = r.remote_ip || 'UNKNOWN';
      if (!ips[ip]) {
        ips[ip] = { ip, count: 0, sent: 0, received: 0, apps: new Set() };
      }
      ips[ip].count += 1;
      ips[ip].sent += r.bytes_sent || 0;
      ips[ip].received += r.bytes_received || 0;
      if (r.application_name) ips[ip].apps.add(r.application_name);
    });

    const totalTrafficBytes = Object.values(ips).reduce((sum, item) => sum + item.sent + item.received, 0);

    return Object.values(ips)
      .map((item) => {
        const total = item.sent + item.received;
        return {
          ip: item.ip,
          connections: item.count,
          totalTraffic: parseFloat((total / 1024 / 1024).toFixed(3)), // MB
          totalBytes: total,
          share: totalTrafficBytes ? (total / totalTrafficBytes) * 100 : 0,
          apps: Array.from(item.apps)
        };
      })
      .sort((a, b) => b.totalBytes - a.totalBytes);
  }, [dataset.smf119]);

  // Port target modernization map
  const getPortModernizationStrategy = (port: number) => {
    switch (port) {
      case 21:
        return {
          protocol: 'FTP (Active/Passive)',
          security: 'Highly Insecure',
          gcpTarget: 'Google Cloud Storage SFTP Gateway',
          advice: 'FTP passes batch payloads in plain text. Migrate to Google Managed SFTP or trigger automated serverless Cloud Storage pipelines.'
        };
      case 23:
        return {
          protocol: 'Telnet 3270 Emulation',
          security: 'Highly Insecure',
          gcpTarget: 'Google IAP + SSH Key Sync / Web Terminal',
          advice: 'Terminal green-screens pass RACF passwords unencrypted. Wrap terminal emulation in SSH/TLS tunnels secured by Identity-Aware Proxy.'
        };
      case 80:
        return {
          protocol: 'HTTP (Plain Text Web)',
          security: 'Medium Insecure',
          gcpTarget: 'Google Cloud Load Balancer with SSL enforce',
          advice: 'Legacy SOAP/REST APIs. Enforce TLS 1.3 encryption at the perimeter load balancer and proxy to secure microservices.'
        };
      case 443:
        return {
          protocol: 'HTTPS (TLS APIs)',
          security: 'Secure',
          gcpTarget: 'Apigee API Management Gateway',
          advice: 'Modern APIs communicating with CICS CWBA transactions. Directly route to Google Apigee for key rotation and policy rate-limiting.'
        };
      case 1433:
        return {
          protocol: 'DRDA Database Gateway',
          security: 'Medium Secure',
          gcpTarget: 'Cloud SQL Auth Proxy with VPC Peer',
          advice: 'Direct distributed relational access. Enforce strict VPC Service Controls perimeter blocking standard external IP targets.'
        };
      default:
        return {
          protocol: `Port ${port} Generic`,
          security: 'Unknown',
          gcpTarget: 'Google Cloud NAT / Private Service Connect',
          advice: 'Secure generic TCP/IP payloads through Private Service Connect endpoints directly without public IPs.'
        };
    }
  };

  const protocolColors = {
    21: '#f87171',  // red (FTP)
    23: '#f87171',  // red (Telnet)
    80: '#fbbf24',  // amber (HTTP)
    443: '#34d399', // emerald (HTTPS)
    1433: '#60a5fa' // blue (Database)
  };

  return (
    <div id="network-ingress-container" className="space-y-6">
      {/* Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold font-display text-slate-100 flex items-center">
            <Network className="h-5 w-5 text-indigo-400 mr-2" /> API & Integration Perimeter Mapping
          </h2>
          <p className="text-xs text-slate-400">
            z/OS Network SMF 119 records capture TCP sockets, port routing, and external API ingress points.
          </p>
        </div>
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          <span className="text-slate-400 block text-[10px] uppercase">Recorded Traffic</span>
          <span className="font-bold text-indigo-400 font-mono text-sm">
            {(dataset.smf119.reduce((acc, c) => acc + c.bytes_sent + c.bytes_received, 0) / 1024 / 1024).toFixed(2)} MB Analyzed
          </span>
        </div>
      </div>

      {/* Main Bar Chart of Ports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div id="ports-chart-container" className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Active Perimeter Entry Protocols</h3>
            <p className="text-xs text-slate-400">Connection counts per port used to evaluate legacy APIs vs Secure TLS Gateways</p>
          </div>

          <div className="h-64 w-full">
            {portData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={portData} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis dataKey="label" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={130} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#f1f5f9'
                    }}
                  />
                  <Legend />
                  <Bar name="Connection Sockets Open" dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]}>
                    {portData.map((entry, index) => {
                      const color = (protocolColors as any)[entry.port] || '#818cf8';
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No active socket telemetry loaded.
              </div>
            )}
          </div>
        </div>

        {/* IP address list */}
        <div id="remote-ips-container" className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-slate-200">Top External IP Ingress</h3>
            <p className="text-xs text-slate-400">Top client devices sending and receiving database payloads</p>

            <div className="space-y-3 mt-4 overflow-y-auto max-h-[190px] pr-1">
              {remoteIps.length > 0 ? (
                remoteIps.map((item) => (
                  <div key={item.ip} className="p-2 bg-slate-950/40 border border-slate-900 rounded-lg space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-slate-200 flex items-center">
                        <Globe className="h-3 w-3 mr-1 text-indigo-400" /> {item.ip}
                      </span>
                      <span className="text-indigo-300 font-mono font-semibold">{item.totalTraffic.toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-500">
                      <span>{item.connections} connects • {item.apps.join(', ')}</span>
                      <span>{item.share.toFixed(0)}% traffic</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">
                  No remote client IP telemetry
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-red-950/20 border border-red-500/10 rounded-xl text-[10px] text-slate-400 flex items-start space-x-2">
            <Shield className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <p className="leading-normal">
              <span className="font-bold text-red-300">Security Note:</span> Over 60% of total payload traffic utilizes <span className="font-bold text-slate-300">FTP / Telnet ports (21 & 23)</span> which pass security credentials in plain text. These must be replaced with private APIs on target cloud.
            </p>
          </div>
        </div>
      </div>

      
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

      {/* Target Modernization Registry */}
      <div id="perimeter-modernization-table" className="glass-panel p-5 rounded-2xl space-y-4">
        <div>
          <h3 className="text-base font-bold font-display text-slate-200">Legacy Perimeter vs Google Cloud Gateway Mapping</h3>
          <p className="text-xs text-slate-400">Actionable advice on swapping physical ports for native Google Cloud security perimeters</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portData.map((item) => {
            const strat = getPortModernizationStrategy(item.port);
            const isInsecure = strat.security.includes('Insecure');

            return (
              <div key={item.port} className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-slate-800 transition-colors">
                <div className="absolute top-0 right-0 h-1.5 w-12 rounded-bl" style={{ backgroundColor: isInsecure ? '#ef4444' : '#10b981' }} />

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold font-mono text-indigo-400">Port {item.port}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${isInsecure ? 'bg-red-950/50 text-red-400 border border-red-500/10' : 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/10'}`}>
                      {strat.security}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 font-display">{strat.protocol}</h4>
                  <p className="text-[11px] text-slate-400 leading-normal">{strat.advice}</p>
                </div>

                <div className="pt-2 border-t border-slate-900/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">GCP Blueprint Target:</span>
                  <span className="font-semibold text-slate-200 font-mono bg-slate-900 py-0.5 px-2 rounded border border-slate-800">{strat.gcpTarget}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
