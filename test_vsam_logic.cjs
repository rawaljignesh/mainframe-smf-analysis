const fs = require('fs');
const data = JSON.parse(fs.readFileSync('/tmp/telemetry.json', 'utf8'));

const clusterStats = new Map();

data.smf64.forEach(r => {
    const cluster = r.vsam_cluster_name;
    if (!clusterStats.has(cluster)) {
        clusterStats.set(cluster, { retrieved: 0, inserted: 0, deleted: 0, jobs: new Set() });
    }
    const stat = clusterStats.get(cluster);
    stat.retrieved += r.records_retrieved || 0;
    stat.inserted += r.records_inserted || 0;
    stat.deleted += r.records_deleted || 0;
    stat.jobs.add(r.job_name);
});

clusterStats.forEach((stat, cluster) => {
    const totalOps = stat.retrieved + stat.inserted + stat.deleted;
    const writeOps = stat.inserted + stat.deleted;
    const writeRatio = totalOps > 0 ? writeOps / totalOps : 0;
    
    let pattern = "Balanced";
    if (writeRatio > 0.5) pattern = "High Volatility (Write-Heavy)";
    else if (writeRatio < 0.1) pattern = "Read-Heavy / Sequential";
    
    // Simulate split stress
    let splitStress = "Low";
    if (writeOps > 10000) splitStress = "High";
    else if (writeOps > 1000) splitStress = "Medium";
    
    let target = "SQL";
    let just = "Shared relational access with structured reads.";
    
    if (stat.jobs.size <= 2 && writeRatio > 0.3) {
        target = "NoSQL";
        just = "High insert/delete volatility, simple access pattern (few jobs), ideal for Key-Value store.";
    } else if (stat.jobs.size > 2 && writeRatio <= 0.3) {
        target = "SQL";
        just = "Complex multi-job access pattern, read-heavy, benefits from transactional RDBMS.";
    } else if (splitStress === "High") {
        target = "NoSQL";
        just = "High split stress from random insertions, NoSQL scales out write operations better.";
    }
    
    console.log({
        cluster,
        pattern,
        splitStress,
        target,
        just,
        jobs: stat.jobs.size,
        retrieved: stat.retrieved,
        inserted: stat.inserted,
        deleted: stat.deleted
    });
});
