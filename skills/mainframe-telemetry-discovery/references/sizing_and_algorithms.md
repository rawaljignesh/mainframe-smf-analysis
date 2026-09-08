# Sizing, Scoring, and Modernization Algorithms

This document details the exact empirical calculations, capacity conversion factors, and decision trees used to transform mainframe telemetry into cloud infrastructure sizing.

---

## 1. Compute & Capacity Sizing Engine

### 1.1 Peak CP to MIPS Formulation
On IBM z/OS mainframes, general workloads execute on Standard Central Processors (CPs), which dictate Monthly License Charge (MLC) software costs. Specialty workloads (Java, XML, Db2 utilities) offload to zIIP engines.

When sizing for Google Cloud:
1. **Group telemetry by 1-hour or 1-minute time bins**:
   $$\text{CP}_{\text{bin}} = \sum_{r \in \text{bin}} r.\text{CPUTONCP}$$
2. **Find the Peak CP Demand**:
   $$\text{PeakCP} = \max(\text{CP}_{\text{bin}})$$
3. **MIPS Translation**:
   Assuming IBM z16 single core performance rating (~300–1000 MIPS per CP):
   $$\text{Estimated MIPS} = \text{PeakCP} \times 15$$

### 1.2 MIPS to Google Cloud vCPU & Memory Mapping
In modern cloud architectures (e.g. Google Cloud C3 / C2D machine series with Intel Sapphire Rapids or AMD EPYC Genoa):
1. **vCPU Calculation**:
   $$\text{Target vCPUs} = \max(2, \lceil\text{Estimated MIPS} \times 0.015\rceil)$$
2. **RAM Sizing**:
   Based on high-performance transactional proportions (4 GB RAM per vCPU minimum):
   $$\text{Target RAM (GB)} = \text{Target vCPUs} \times 4$$
3. **Recommended Machine Class**:
   - Primary: `c3-standard-{Target vCPUs * 2}` or `c2d-highcpu` for maximum single-thread performance.
   - Batch Nightly Windows: Ephemeral **Google Cloud Batch** with high-throughput scaling up to 100% utilization.
   - 24x7 Continuous Online (CICS/IMS): **Google Kubernetes Engine (GKE)** with autoscaling node pools targeting 60% average CPU headroom for peak spikes.

---

## 2. Cloud Readiness Score Algorithm

The application computes an empirical 0–100% Cloud Readiness Score based on active telemetry characteristics:

$$\text{Readiness \%} = \min\left(100, \text{round}\left(\text{Base} + \text{Offset}_{\text{zIIP}} + \text{Offset}_{\text{Sockets}}\right)\right)$$

Where:
- $\text{Base} = 72$
- **zIIP Offload Efficiency**:
  $$\text{TotalCP} = \sum r.\text{CPUTONCP}, \quad \text{TotalzIIP} = \sum r.\text{CPZPUTI}$$
  $$\text{zIIP Offload Rate \%} = \frac{\text{TotalzIIP}}{\text{TotalCP} + \text{TotalzIIP}} \times 100$$
  $$\text{Offset}_{\text{zIIP}} = \min\left(18, \text{zIIP Offload Rate \%} \times 0.2\right)$$
  *(High zIIP ratio indicates code portability and modern language execution like Java/C++, yielding higher cloud readiness).*
- **Network Ingress Encryption Ratio**:
  $$\text{Secure Sockets} = \text{Count of connections on ports 443 (HTTPS) or 1433 (TLS/DRDA)}$$
  $$\text{Total Sockets} = \text{Count of all SMF 119 records}$$
  $$\text{Offset}_{\text{Sockets}} = \begin{cases} \frac{\text{Secure Sockets}}{\text{Total Sockets}} \times 10 & \text{if Total Sockets} > 0 \\ 5 & \text{otherwise} \end{cases}$$

---

## 3. VSAM Target State Decision Matrix (SQL vs. NoSQL)

VSAM Key-Sequenced (KSDS) and Entry-Sequenced (ESDS) data sets exhibit diverse operational patterns. SMF 64 logs are evaluated against the following rules:

### Operational Metrics:
- $\text{TotalOps} = \text{Retrieved (Reads)} + \text{Inserted (Writes)} + \text{Deleted}$
- $\text{WriteRatio} = \frac{\text{Inserted} + \text{Deleted}}{\text{TotalOps}}$

### Split Stress Level:
High insert/delete volume causes VSAM Control Interval (CI) and Control Area (CA) splits, degrading DASD performance:
- $\text{Inserted} + \text{Deleted} > 100,000 \rightarrow \mathbf{High}$
- $\text{Inserted} + \text{Deleted} > 10,000 \rightarrow \mathbf{Medium}$
- Otherwise $\rightarrow \mathbf{Low}$

### Target Classification Logic:
```typescript
if (cluster.jobs.size <= 2 && writeRatio > 0.3) {
  target = "NoSQL"; // Cloud Bigtable / Firestore
  justification = "High write volatility with simple access pattern; ideal for Key-Value store.";
} else if (cluster.jobs.size > 2 && writeRatio <= 0.3) {
  target = "SQL"; // Cloud SQL / AlloyDB for PostgreSQL
  justification = "Complex multi-job access pattern, read-heavy, benefits from transactional RDBMS.";
} else if (splitStress === "High") {
  target = "NoSQL"; // Cloud Bigtable
  justification = "High split stress from random insertions; NoSQL scales out write operations horizontally.";
} else if (writeRatio < 0.1) {
  target = "Cache + SQL"; // Memorystore Redis + Cloud SQL
  justification = "Read-heavy lookup table; offload reads to Redis cache.";
} else {
  target = "SQL"; // Default relational target
  justification = "Balanced operational profile; standard relational database table.";
}
```

---

## 4. Sequential Dataset (QSAM/BSAM) Migration Mapping

SMF 14/15 records track batch flat files. Naming patterns indicate modernization destinations:

| Dataset Pattern | Target GCP Service | Technical Strategy |
| :--- | :--- | :--- |
| `*.LOADLIB` | Artifact Registry + Cloud Run | Recompile COBOL/Assembler to Java/C++ binaries. |
| `*.GENERAL.LEDGER`, `*.CUSTOMER.DB` | Cloud SQL / AlloyDB | Migrate flat records to structured relational tables via Cloud Data Fusion. |
| `*.PAYROLL`, `*.HR.*` | Cloud SQL + BigQuery KMS | High-security storage with column-level BigQuery encryption and Cloud IAM. |
| `*.PARMLIB` | Google Secret Manager + Cloud Run YAML | Map z/OS JCL parameters to environment variables and secret stores. |
| Other `*.DATA`, `*.BKUP` | Cloud Storage (GCS) / Filestore | Stage in GCS buckets for serverless BigQuery batch ELT processing. |
