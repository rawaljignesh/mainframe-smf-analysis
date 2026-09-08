# Batch Migration Waves & Microservice Decoupling Algorithms

This document details the dependency graph construction, wave formulation, cross-wave replication bridge detection, and CICS-to-Db2 microservice bounded context isolation.

---

## 1. Automated Batch Migration Wave Generator

Batch workloads in z/OS environments rely on sequential JCL execution passing QSAM flat files (SMF 14/15) and VSAM clusters (SMF 64) between jobs. Migrating an entire batch stream simultaneously is risky. This algorithm groups jobs into mathematically decoupled **Migration Waves**.

### Step 1: Ingest Read/Write Access Bindings
For each dataset $D$:
- $\text{Writers}(D) = \{ \text{Jobs opening } D \text{ for OUTPUT, or inserting/deleting in VSAM} \}$
- $\text{Readers}(D) = \{ \text{Jobs opening } D \text{ for INPUT, or retrieving in VSAM} \}$

### Step 2: Formulate Strong Bindings
Read-only dependencies across non-mutated reference tables do not create migration blockers. Strong coupling occurs under:
1. **Write-to-Read Binding**: Job $A$ writes $D$, and Job $B$ reads $D$ ($A \neq B$).
2. **Write-to-Write Binding**: Job $A$ and Job $B$ both mutate $D$ ($A \neq B$).

```typescript
const strongDeps = new Map<string, Set<string>>();

dsAccess.forEach((access, ds) => {
  const writers = Array.from(access.writers);
  const readers = Array.from(access.readers);

  // Write -> Read coupling
  writers.forEach(w => {
    readers.forEach(r => {
      if (w !== r) {
        strongDeps.get(w)?.add(r);
        strongDeps.get(r)?.add(w); // Undirected graph for connected components
      }
    });
    // Write -> Write coupling
    writers.forEach(w2 => {
      if (w !== w2) {
        strongDeps.get(w)?.add(w2);
        strongDeps.get(w2)?.add(w);
      }
    });
  });
});
```

### Step 3: Classify Batch Jobs
Every job $J$ is classified into one of three migration categories:
- **`Read-Only`**: Performs database/file queries with zero write/update operations (`sql_update_count === 0` and zero `OUTPUT` opens).
- **`Self-Sufficient`**: Generates files/tables that are never read by any other job. Can be migrated independently in Phase 1 without cross-system sync.
- **`Tightly Coupled`**: Writes data consumed by other jobs. Must be migrated together within a cluster or connected via a data replication bridge.

### Step 4: Partition into Waves & Identify Cross-Wave Bridges
1. Extract connected components from the strong dependency graph.
2. If a wave exceeds safe batch size (e.g. $> N$ jobs), split it into sub-waves:
   $$\text{Wave } k.1, \text{Wave } k.2, \dots$$
3. When Job $W \in \text{Wave } A$ writes to dataset $D$, and Job $R \in \text{Wave } B$ reads dataset $D$ ($A \neq B$), register a **Cross-Wave Replication Bridge**:
   ```typescript
   crossWaveReplication.push({
     dataset: D,
     writerJob: W,
     writerWave: WaveA,
     readerJob: R,
     readerWave: WaveB,
     strategy: `Requires Change Data Capture (CDC) replication or daily sync pipeline from ${WaveA} to ${WaveB}.`
   });
   ```

### Step 5: Orphan Job Identification
Jobs with zero recorded file opens and zero database updates in the telemetry window are flagged as **Orphans** for archival review or scheduled decommission.

---

## 2. Decoupling CICS Applications from Backend Data

Legacy transactional systems frequently run multiple online CICS transactions against a monolithic, shared Db2 schema. Migrating to Google Cloud requires establishing **Domain-Driven Design (DDD)** microservice boundaries.

### Correlation Mapping via Unit of Work (UOW)
Trace logs from SMF 110 (CICS) and SMF 102 (Db2 Performance) are joined using `transaction_id`, `NETUOWPX`, and `correlation_id` to build the transaction-to-table affinity matrix:

$$\text{Transaction} \rightarrow \text{Program Name} \rightarrow \{ \text{Tables Interacted} \}$$

### Bounded Context Candidates:
Group transactions that interact with isolated table clusters into microservice candidates:
1. **Customer Service API**:
   - Owning Transactions: `CWBA`
   - Isolated Tables: `CUSTOMER_PROFILE`, `CUSTOMER_PREFS`
   - Target GCP Architecture: Cloud Run + Cloud SQL
2. **Order Management API**:
   - Owning Transactions: `TRN1`
   - Isolated Tables: `ORDER_HEADER`, `ORDER_LINE`
   - Target GCP Architecture: GKE + AlloyDB
3. **Inventory & Supply API**:
   - Owning Transactions: `TRN2`
   - Isolated Tables: `INVENTORY_MASTER`, `SUPPLIER`
   - Target GCP Architecture: Cloud Run + Memorystore
4. **Financial Core API**:
   - Owning Transactions: `PAYM`, `ACTV`
   - Isolated Tables: `PAYMENT_HISTORY`, `ACCOUNT_BALANCES`, `AUDIT_LOG`
   - Target GCP Architecture: GKE High-Availability Cluster

### Shared Schema Blocker Isolation:
When a table $T$ is modified by multiple transactions across different proposed bounded contexts (e.g. `CUSTOMER_PROFILE` accessed by both `CWBA` and `PAYM`):
- **Anti-Pattern**: Direct database-level sharing between microservices.
- **Remediation Pattern**: Extract table $T$ into a dedicated **Domain Service**. Downstream microservices must call the Domain Service via an authenticated gRPC / REST API rather than issuing direct SQL joins across schemas.
