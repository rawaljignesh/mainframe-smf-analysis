const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "{ id: 'RECOMMENDATIONS', label: 'GCP Recommendations', subLabel: 'Modernization Action Plan', icon: Lightbulb }",
  "{ id: 'RECOMMENDATIONS', label: 'GCP Recommendations', subLabel: 'Modernization Action Plan', icon: Lightbulb },\n    { id: 'MCP_INSIGHTS', label: 'MAT MCP Insights', subLabel: 'AI Assessment Server', icon: Server }"
);

if (code.indexOf('activeView === \'MCP_INSIGHTS\'') === -1) {
  code = code.replace(
    "{activeView === 'RECOMMENDATIONS' && <RecommendationsView dataset={dataset} />}",
    "{activeView === 'RECOMMENDATIONS' && <RecommendationsView dataset={dataset} />}\n              {activeView === 'MCP_INSIGHTS' && <McpInsightsView />}"
  );
}

fs.writeFileSync('src/App.tsx', code);
