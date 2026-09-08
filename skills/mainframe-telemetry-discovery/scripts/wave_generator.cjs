#!/usr/bin/env node
/**
 * Standalone Mainframe Migration Wave & Sizing Generator
 * Usage: node wave_generator.cjs [telemetry_file.jsonl]
 */

const fs = require('fs');
const path = require('path');

function parseDataset(filePath) {
  if (!filePath) {
    // Generate default mock data to demonstrate functionality
    return {
      smf30: [
        { record_subtype: 5, job_name: "PAYBATCH", cpu_time: 120.9, memory_used_kb: 1048576 },
        { record_subtype: 5, job_name: "REPORT1", cpu_time: 400.1, memory_used_kb: 2097152 },
        { record_subtype: 5, job_name: "BACKUP", cpu_time: 250.4, memory_used_kb: 524288 },
        { record_subtype: 5, job_name: "CLEANUP", cpu_time: 30.2, memory_used_kb: 131072 },
        { record_subtype: 5, job_name: "ORPHAN1", cpu_time: 15.0, memory_used_kb: 65536 }
      ],
      smf1415: [
        { job_name: "PAYBATCH", dataset_name: "PRD.PAYROLL.MASTER", open_type: "OUTPUT" },
        { job_name: "REPORT1", dataset_name: "PRD.PAYROLL.MASTER", open_type: "INPUT" },
        { job_name: "BACKUP", dataset_name: "PRD.PAYROLL.MASTER", open_type: "INPUT" },
        { job_name: "CLEANUP", dataset_name: "PRD.TEMP.LOGS", open_type: "OUTPUT" }
      ],
      smf64: [
        { job_name: "PAYBATCH", vsam_cluster_name: "PRD.EMPLOYEE.KSDS", records_inserted: 15000, records_retrieved: 200 },
        { job_name: "REPORT1", vsam_cluster_name: "PRD.EMPLOYEE.KSDS", records_inserted: 0, records_retrieved: 45000 }
      ],
      smf101: [
        { correlation_id: "PAYBATCH", sql_select_count: 50, sql_update_count: 200 },
        { correlation_id: "REPORT1", sql_select_count: 1200, sql_update_count: 0 }
      ],
      smf110: [
        { transaction_id: "CWBA", CPUTONCP: 15.5, CPZPUTI: 8.2 },
        { transaction_id: "TRN1", CPUTONCP: 22.0, CPZPUTI: 14.5 }
      ]
    };
  }

  const content = fs.readFileSync(filePath, 'utf8');
  if (filePath.endsWith('.json')) {
    return JSON.parse(content);
  }

  // Parse JSONL
  const dataset = { smf30: [], smf1415: [], smf64: [], smf101: [], smf110: [] };
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const record = JSON.parse(trimmed);
      if (record.record_type === 30) dataset.smf30.push(record);
      else if (record.record_type === 14 || record.record_type === 15) dataset.smf1415.push(record);
      else if (record.record_type === 64) dataset.smf64.push(record);
      else if (record.record_type === 101) dataset.smf101.push(record);
      else if (record.record_type === 110) dataset.smf110.push(record);
    } catch (e) {}
  });
  return dataset;
}

function generateWaves(dataset) {
  const jobToDs = new Map();
  const dsAccess = new Map();

  const addAccess = (job, ds, type) => {
    if (!jobToDs.has(job)) jobToDs.set(job, new Set());
    jobToDs.get(job).add(ds);

    if (!dsAccess.has(ds)) dsAccess.set(ds, { readers: new Set(), writers: new Set() });
    if (type === 'R') dsAccess.get(ds).readers.add(job);
    else dsAccess.get(ds).writers.add(job);
  };

  (dataset.smf1415 || []).forEach(r => {
    if (r.job_name && r.dataset_name) {
      addAccess(r.job_name, r.dataset_name, r.open_type === 'INPUT' ? 'R' : 'W');
    }
  });

  (dataset.smf64 || []).forEach(r => {
    if (r.job_name && r.vsam_cluster_name) {
      const type = (r.records_inserted > 0 || r.records_deleted > 0) ? 'W' : 'R';
      addAccess(r.job_name, r.vsam_cluster_name, type);
    }
  });

  const allJobs = new Set();
  (dataset.smf30 || []).forEach(r => { if (r.job_name) allJobs.add(r.job_name); });
  Array.from(jobToDs.keys()).forEach(j => allJobs.add(j));

  // Classify Job
  const classifyJob = (job) => {
    const dbRecords = (dataset.smf101 || []).filter(r => (r.correlation_id || '').includes(job));
    if (dbRecords.length > 0) {
      const hasWrites = dbRecords.some(r => r.sql_update_count > 0);
      if (!hasWrites) return 'Read-Only';
      return 'Tightly Coupled';
    }

    const jobsDs = jobToDs.get(job) || new Set();
    if (jobsDs.size === 0) return 'Orphan';

    for (const ds of jobsDs) {
      const access = dsAccess.get(ds);
      if (access && access.writers.has(job) && access.readers.size > 0) {
        if (Array.from(access.readers).some(r => r !== job)) {
          return 'Tightly Coupled';
        }
      }
    }
    return 'Self-Sufficient';
  };

  const groups = { 'Self-Sufficient': [], 'Read-Only': [], 'Tightly Coupled': [], 'Orphan': [] };
  allJobs.forEach(job => {
    const classification = classifyJob(job);
    groups[classification].push(job);
  });

  // Wave Generation
  const waves = [];
  const jobToWave = new Map();
  let waveIdx = 1;

  ['Self-Sufficient', 'Read-Only', 'Tightly Coupled'].forEach(type => {
    const jobs = groups[type];
    if (jobs.length === 0) return;

    const chunkSize = 2; // Partition limit
    for (let i = 0; i < jobs.length; i += chunkSize) {
      const chunk = jobs.slice(i, i + chunkSize);
      const waveName = `Wave ${waveIdx++}: ${type} (Batch ${Math.floor(i / chunkSize) + 1})`;
      const waveDatasets = new Set();
      chunk.forEach(j => {
        jobToWave.set(j, waveName);
        if (jobToDs.has(j)) jobToDs.get(j).forEach(d => waveDatasets.add(d));
      });
      waves.push({
        wave: waveName,
        jobs: chunk,
        datasets: Array.from(waveDatasets)
      });
    }
  });

  // Cross-Wave Bridges
  const crossWaveBridges = [];
  dsAccess.forEach((access, ds) => {
    access.writers.forEach(w => {
      access.readers.forEach(r => {
        if (w !== r) {
          const wWave = jobToWave.get(w);
          const rWave = jobToWave.get(r);
          if (wWave && rWave && wWave !== rWave) {
            crossWaveBridges.push({
              dataset: ds,
              writerJob: w,
              writerWave: wWave,
              readerJob: r,
              readerWave: rWave,
              strategy: `CDC / Pipeline Sync: ${wWave} -> ${rWave}`
            });
          }
        }
      });
    });
  });

  // Sizing Calculation
  const totalBatchCpuSec = (dataset.smf30 || []).reduce((acc, r) => acc + (r.cpu_time || (r.cpu_time_ms / 1000) || 0), 0);
  const totalCicsCpSec = (dataset.smf110 || []).reduce((acc, r) => acc + (r.CPUTONCP || 0), 0);
  const estPeakCpSec = Math.max(totalBatchCpuSec, totalCicsCpSec);
  const estimatedMIPS = Math.max(50, Math.round(estPeakCpSec * 15));
  const recommendedvCPUs = Math.max(2, Math.ceil(estimatedMIPS * 0.015));
  const recommendedRAM = recommendedvCPUs * 4;

  return {
    jobClassifications: groups,
    migrationWaves: waves,
    crossWaveBridges,
    orphans: groups['Orphan'],
    sizing: {
      estimatedMIPS,
      recommendedvCPUs,
      recommendedRAM_GB: recommendedRAM,
      suggestedGCPMachine: `c3-standard-${recommendedvCPUs * 2}`
    }
  };
}

const inputPath = process.argv[2];
const dataset = parseDataset(inputPath);
const results = generateWaves(dataset);

console.log("\n=======================================================");
console.log("   MAINFRAME TELEMETRY MIGRATION ASSESSMENT REPORT    ");
console.log("=======================================================\n");

console.log("1. CLOUD SIZING PROJECTIONS:");
console.log(`   Estimated MIPS:           ${results.sizing.estimatedMIPS} MIPS`);
console.log(`   Target Google Cloud vCPU: ${results.sizing.recommendedvCPUs} Cores`);
console.log(`   Target Google Cloud RAM:  ${results.sizing.recommendedRAM_GB} GB`);
console.log(`   Recommended Instance:     ${results.sizing.suggestedGCPMachine}\n`);

console.log("2. BATCH JOB CLASSIFICATIONS:");
console.log(`   Self-Sufficient (Phase 1): ${results.jobClassifications['Self-Sufficient'].join(', ') || 'None'}`);
console.log(`   Read-Only Queries:         ${results.jobClassifications['Read-Only'].join(', ') || 'None'}`);
console.log(`   Tightly Coupled (Grouped): ${results.jobClassifications['Tightly Coupled'].join(', ') || 'None'}`);
console.log(`   Orphaned Batch Jobs:       ${results.orphans.join(', ') || 'None'}\n`);

console.log("3. MIGRATION WAVES:");
results.migrationWaves.forEach(w => {
  console.log(`   [${w.wave}]`);
  console.log(`     Jobs:     ${w.jobs.join(', ')}`);
  console.log(`     Datasets: ${w.datasets.join(', ') || 'None'}`);
});

if (results.crossWaveBridges.length > 0) {
  console.log("\n4. CROSS-WAVE DATA REPLICATION BRIDGES (CDC / DUAL-WRITE):");
  results.crossWaveBridges.forEach(b => {
    console.log(`   Dataset: ${b.dataset}`);
    console.log(`     Written by: ${b.writerJob} in ${b.writerWave}`);
    console.log(`     Read by:    ${b.readerJob} in ${b.readerWave}`);
    console.log(`     Strategy:   ${b.strategy}`);
  });
}
console.log("\n=======================================================\n");
