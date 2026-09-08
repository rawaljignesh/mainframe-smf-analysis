/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SMF110Record {
  record_type: 110;
  system_id: string;
  event_timestamp: string;
  transaction_id: string;
  program_name: string;
  user_id: string;
  NETUOWPX: string;
  CPUTONCP: number; // CPU on standard CP (seconds or ms)
  CPZPUTI: number;  // CPU on zIIP
  FCVSWTT: number;  // VSAM file wait time
  system_overhead_ms: number;
  response_time_ms: number;
  abend_code: string;
  dump_id: string;
}

export interface SMF101Record {
  record_type: 101;
  system_id: string;
  event_timestamp: string;
  correlation_id: string;
  auth_id: string;
  sql_select_count: number;
  sql_update_count: number;
  lock_wait_time_ms: number;
  db2_group_name?: string;
  db2_member_name?: string;
}

export interface SMF119Record {
  record_type: 119;
  system_id: string;
  event_timestamp: string;
  local_ip: string;
  remote_ip: string;
  local_port: number;
  remote_port: number;
  application_name: string;
  bytes_sent: number;
  bytes_received: number;
  record_subtype?: number;
}

export interface ConsoleLogRecord {
  system_id: string;
  event_timestamp: string;
  msg_id: string;
  console_line: string;
}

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
  event_qualifier: number; // 0 = success, 1 = failure
  resource_name: string;
  special_attr: boolean;
  auth_method: string;
  LOGSTR: string;
}

export interface SMF1415Record {
  record_type: 14 | 15;
  system_id: string;
  event_timestamp: string;
  job_name: string;
  program_name: string;
  dataset_name: string;
  volume_serial: string;
  open_type: 'INPUT' | 'OUTPUT';
}

export interface SMF64Record {
  record_type: 64;
  system_id: string;
  event_timestamp: string;
  vsam_cluster_name: string;
  job_name: string;
  records_inserted: number;
  records_deleted: number;
  records_retrieved: number;
}


export interface SMF116Record {
  record_type: 116;
  system_id: string;
  event_timestamp: string;
  queue_manager_name: string;
  mq_qsg_name: string;
  mq_put_count: number;
  mq_get_count: number;
}


export interface SMF30Record {
  record_type: 30;
  record_subtype: number;
  system_id: string;
  event_timestamp: string;
  job_name: string;
  step_name: string;
  cpu_time?: number;
  cpu_time_ms?: number;
  memory_peak?: number;
  memory_used_kb?: number;
}

export interface SMF102Record {
  record_type: 102;
  system_id: string;
  event_timestamp: string;
  db2_subsystem: string;
  plan_name: string;
  statement_type: string;
}

export type AnySMFRecord =
  | SMF110Record
  | SMF101Record
  | SMF119Record
  | SMF80Record
  | SMF1415Record
  | SMF64Record
  | SMF116Record
  | SMF30Record
  | SMF102Record;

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
