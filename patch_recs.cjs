const fs = require('fs');
let code = fs.readFileSync('src/components/RecommendationsView.tsx', 'utf8');

const importStr = "import { Lightbulb, Database, Network, Shield, Cpu, Cloud, Server, HardDrive, Activity, ShieldAlert, GitMerge, Code2 } from 'lucide-react';";
code = code.replace("import { Lightbulb, Database, Network, Shield, Cpu, Cloud, Server, HardDrive, Activity, ShieldAlert } from 'lucide-react';", importStr);

const newLogic = `
    // 10. Batch Jobs to Migration Waves
    const hasBatchJobs = dataset.smf30 && dataset.smf30.some(r => r.record_subtype === 5);
    const hasDatasetActivity = (dataset.smf1415 && dataset.smf1415.length > 0) || (dataset.smf64 && dataset.smf64.length > 0);
    if (hasBatchJobs && hasDatasetActivity) {
      recs.push({
        id: 'rec-batch-waves',
        category: 'Migration Strategy',
        icon: GitMerge,
        color: 'text-purple-400',
        bg: 'bg-purple-950/20 border-purple-500/10',
        title: 'Bundle Batch Jobs into Migration Waves',
        description: 'SMF 30 (Subtype 5) job termination records combined with SMF 14/15/64 dataset activity show jobs reading/writing the same files.',
        action: 'Group batch jobs that share datasets into cohesive migration waves to minimize cross-platform latency during transition phases.'
      });
    }

    // 11. Translate Mainframe Capacity to Cloud Compute
    const hasCicsData = dataset.smf110 && dataset.smf110.length > 0;
    if (hasBatchJobs && hasCicsData) {
      recs.push({
        id: 'rec-compute-sizing-advanced',
        category: 'Capacity Planning',
        icon: Cpu,
        color: 'text-blue-400',
        bg: 'bg-blue-950/20 border-blue-500/10',
        title: 'Translate Mainframe Capacity to Cloud Compute',
        description: 'SMF 30 (Subtype 5) batch metrics combined with SMF 110 CICS transaction rates provide total CPU and peak memory utilization.',
        action: 'Use combined compute metrics to right-size Google Cloud Compute Engine (GCE) instances or GKE clusters for target workloads.'
      });
    }

    // 12. VSAM to SQL vs NoSQL
    const hasVsamData = dataset.smf64 && dataset.smf64.length > 0;
    if (hasVsamData) {
      recs.push({
        id: 'rec-vsam-sql-nosql',
        category: 'Database Architecture',
        icon: Database,
        color: 'text-fuchsia-400',
        bg: 'bg-fuchsia-950/20 border-fuchsia-500/10',
        title: 'Determine Target for VSAM Files (SQL vs NoSQL)',
        description: 'SMF 64 VSAM dataset activity reveals split frequencies and the ratio of sequential versus random access rates.',
        action: 'Migrate random-access/key-value VSAM files to Cloud Bigtable or Firestore, and highly relational/sequential ones to Cloud SQL or AlloyDB.'
      });
    }

    // 13. Decouple CICS Apps from Backend Data
    const hasDb2PerfData = dataset.smf102 && dataset.smf102.length > 0;
    if (hasCicsData && hasDb2PerfData) {
      recs.push({
        id: 'rec-cics-db2-decouple',
        category: 'Application Architecture',
        icon: Code2,
        color: 'text-pink-400',
        bg: 'bg-pink-950/20 border-pink-500/10',
        title: 'Decouple CICS Apps from Backend Data Structures',
        description: 'SMF 110 (Class 4) combined with SMF 102 Db2 performance records allow mapping transaction programs directly to Db2 SQL objects.',
        action: 'Extract embedded SQL from CICS programs into microservices or API layers deployed on Cloud Run or GKE to decouple the architecture.'
      });
    }

    return recs;
`;

code = code.replace('return recs;', newLogic);

fs.writeFileSync('src/components/RecommendationsView.tsx', code);
