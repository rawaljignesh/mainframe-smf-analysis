const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

const mcpImport = `import McpInsightsView from './components/McpInsightsView';\n`;
code = code.replace("import { RecommendationsView } from './components/RecommendationsView';", "import { RecommendationsView } from './components/RecommendationsView';\n" + mcpImport);

code = code.replace("type DashboardView = 'OVERVIEW' | 'DATA_LINEAGE' | 'NETWORK' | 'SECURITY' | 'CONSOLE' | 'RECOMMENDATIONS';", "type DashboardView = 'OVERVIEW' | 'DATA_LINEAGE' | 'NETWORK' | 'SECURITY' | 'CONSOLE' | 'RECOMMENDATIONS' | 'MCP_INSIGHTS';");

const mcpSidebarItem = `
            <button
              onClick={() => setActiveView('RECOMMENDATIONS')}
              className={\`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all \${
                activeView === 'RECOMMENDATIONS'
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.15)]'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }\`}
            >
              <Lightbulb className="h-5 w-5 mr-3" />
              Recommendations
            </button>
            <button
              onClick={() => setActiveView('MCP_INSIGHTS')}
              className={\`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all \${
                activeView === 'MCP_INSIGHTS'
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }\`}
            >
              <Server className="h-5 w-5 mr-3" />
              MAT MCP Insights
            </button>
`;

// wait, let's use a dynamic replace or just a regex
code = code.replace(/<button[^>]*onClick=\{\(\) => setActiveView\('RECOMMENDATIONS'\)\}[^>]*>[\s\S]*?<\/button>/, mcpSidebarItem);

const mcpViewRender = `
            {activeView === 'RECOMMENDATIONS' && (
              <RecommendationsView dataset={dataset} />
            )}
            {activeView === 'MCP_INSIGHTS' && (
              <McpInsightsView />
            )}
`;

code = code.replace(/\{activeView === 'RECOMMENDATIONS' && \([\s\S]*?<\/[a-zA-Z]+>\n\s*\)\}/, mcpViewRender);

// Also need to import Server
code = code.replace("Network,\n  Fingerprint,\n  Terminal,\n  Cpu,", "Server,\n  Network,\n  Fingerprint,\n  Terminal,\n  Cpu,");

fs.writeFileSync('src/App.tsx', code);
