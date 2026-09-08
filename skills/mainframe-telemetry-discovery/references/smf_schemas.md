# SMF Record Schemas & TypeScript Definitions

This document contains the complete data contracts and schema definitions for IBM z/OS System Management Facility (SMF) records and Operator Console logs used in discovery and assessment.

```typescript
/**
 * Mainframe Telemetry Record Type Definitions
 */

// SMF 110: CICS Transaction Performance
export interface SMF110Record {
  record_type: 110;
  system_id: string;              // e.g. "PRD1"
  event_timestamp: string;        // ISO 8601 string
  transaction_id: string;         // e.g. "CWBA", "TRN1", "CSMI"
  program_name: string;           // e.g. "DFH$MATE", "PAYPROG1"
  user_id: string;                // e.g. "MARVIN99"
  NETUOWPX: string;               // Network Unit of Work identifier
  CPUTONCP: number;               // CPU time on Standard CP engine (ms or sec)
  CPZPUTI: number;                // CPU time on zIIP specialty engine (ms or sec)
  FCVSWTT: number;                // VSAM file wait time
  system_overhead_ms: number;     // Subsystem dispatch latency
  response_time_ms: number;       // End-to-end transaction latency
  abend_code: string;             // e.g. "AEY9" or ""
  dump_id: string;                // e.g. "DMP2881" or ""
}

// SMF 101: Db2 Subsystem & Thread Accounting
export interface SMF101Record {
  record_type: 101;
  system_id: string;
  event_timestamp: string;
  correlation_id: string;         // Application thread correlation token
  auth_id: string;                // Authorization ID executing query
  sql_select_count: number;       // Number of SQL SELECT queries executed
  sql_update_count: number;       // Number of SQL INSERT/UPDATE/DELETE queries
  lock_wait_time_ms: number;      // Lock suspension & latch wait time in ms
  db2_group_name?: string;        // Db2 Data Sharing Group (e.g. "DSNGROUP1")
  db2_member_name?: string;       // Db2 Member node (e.g. "DB2A")
}

// SMF 119: TCP/IP Network Ingress & Sockets
export interface SMF119Record {
  record_type: 119;
  system_id: string;
  event_timestamp: string;
  local_ip: string;               // Local mainframe IP (e.g. "10.1.1.100")
  remote_ip: string;              // Client / Partner IP
  local_port: number;             // Port (21 FTP, 23 Telnet, 80 HTTP, 443 HTTPS, 1433 DRDA)
  remote_port: number;            // Ephemeral source port
  application_name: string;       // Calling address space (e.g. "CICS", "IMS", "BATCH")
  bytes_sent: number;
  bytes_received: number;
  record_subtype?: number;        // Subtypes 32-37 indicate Dynamic VIPA (DVIPA)
}

// SMF 80: RACF Security Audit Events
export interface SMF80Record {
  record_type: 80;
  system_id: string;
  event_timestamp: string;
  record_sequence_no: number;
  user_id: string;
  terminal_id: string;
  source_ip: string;
  appl_name: string;
  event_code: number;
  event_qualifier: number;        // 0 = Authorized/Success, 1 = Unauthorized/Violation
  resource_name: string;          // Dataset or General Resource Profile name
  special_attr: boolean;          // RACF SPECIAL privilege active
  auth_method: string;            // "PASSWORD", "PASSTICKET", "MFA"
  LOGSTR: string;                 // RACF audit message payload
}

// SMF 14 / SMF 15: Non-VSAM Sequential Datasets (QSAM/BSAM)
export interface SMF1415Record {
  record_type: 14 | 15;
  system_id: string;
  event_timestamp: string;
  job_name: string;               // Batch Job (e.g. "PAYBATCH")
  program_name: string;           // Step program (e.g. "PAYROLL")
  dataset_name: string;           // Physical dataset name (e.g. "PRD.PAYROLL.MASTER")
  volume_serial: string;          // DASD Volume Serial (e.g. "VOL001")
  open_type: 'INPUT' | 'OUTPUT';  // INPUT = Read, OUTPUT = Write
}

// SMF 64: VSAM Dataset Cluster Activity
export interface SMF64Record {
  record_type: 64;
  system_id: string;
  event_timestamp: string;
  vsam_cluster_name: string;      // KSDS/ESDS Cluster Name (e.g. "PRD.CUST.KSDS")
  job_name: string;
  records_inserted: number;       // Writes
  records_deleted: number;        // Deletes
  records_retrieved: number;      // Reads
}

// SMF 116: IBM MQ Series Accounting
export interface SMF116Record {
  record_type: 116;
  system_id: string;
  event_timestamp: string;
  queue_manager_name: string;     // e.g. "QM01"
  mq_qsg_name: string;            // Queue Sharing Group name (e.g. "QSG1")
  mq_put_count: number;
  mq_get_count: number;
}

// SMF 30: Job & Address Space Step Accounting
export interface SMF30Record {
  record_type: 30;
  record_subtype: number;         // 5 = Job Termination / Purge
  system_id: string;
  event_timestamp: string;
  job_name: string;
  step_name: string;
  cpu_time?: number;              // Total CPU time in seconds
  cpu_time_ms?: number;           // Total CPU time in milliseconds
  memory_peak?: number;           // Peak address space memory
  memory_used_kb?: number;        // Peak memory in KB
}

// SMF 102: Db2 SQL Performance Traces
export interface SMF102Record {
  record_type: 102;
  system_id: string;
  event_timestamp: string;
  db2_subsystem: string;          // e.g. "DB2P"
  plan_name: string;              // Execution plan token
  statement_type: string;         // "SELECT", "UPDATE", "INSERT", "DELETE"
}

// Operator Console Syslogs
export interface ConsoleLogRecord {
  system_id: string;
  event_timestamp: string;
  msg_id: string;                 // e.g. "ICH408I", "DFHFC0501", "$HASP395", "IEF404I"
  console_line: string;           // Full raw syslog text line
}

// Unified Dataset Aggregation Model
export interface MainframeTelemetryDataset {
  smf110: SMF110Record[];
  smf101: SMF101Record[];
  smf119: SMF119Record[];
  smf80: SMF80Record[];
  smf1415: SMF1415Record[];
  smf64: SMF64Record[];
  smf116: SMF116Record[];
  smf30?: SMF30Record[];
  smf102?: SMF102Record[];
  consoleLogs: ConsoleLogRecord[];
  _counts?: {
    smf110: number;
    smf101: number;
    smf119: number;
    smf80: number;
    smf1415: number;
    smf64: number;
    smf116: number;
    smf30?: number;
    smf102?: number;
    consoleLogs: number;
  };
}
```
