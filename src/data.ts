/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MainframeTelemetryDataset } from './types';

// Preloaded telemetry from z/OS Simulation
export const PRELOADED_DATASET: MainframeTelemetryDataset = {
  smf116: [],
  smf30: [
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"CICSREG1","step_name":"STEP1","cpu_time":150.5,"memory_peak":1024},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"IMSPROD","step_name":"STEP1","cpu_time":200.2,"memory_peak":2048},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"DB2DIST","step_name":"STEP1","cpu_time":300.8,"memory_peak":4096},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"DB2INDEX","step_name":"STEP1","cpu_time":50.3,"memory_peak":512},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"PAYBATCH","step_name":"STEP1","cpu_time":120.9,"memory_peak":1024},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"REPORT1","step_name":"STEP1","cpu_time":400.1,"memory_peak":8192},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"BACKUP","step_name":"STEP1","cpu_time":250.4,"memory_peak":2048},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"CICSREG2","step_name":"STEP1","cpu_time":180.6,"memory_peak":1024},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"CLEANUP","step_name":"STEP1","cpu_time":30.2,"memory_peak":256},
    {"record_type":30,"record_subtype":5,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:00.000Z","job_name":"JOBSCAN","step_name":"STEP1","cpu_time":10.5,"memory_peak":128},
  ],
  smf110: [
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:12.000Z","transaction_id":"TRN1","program_name":"DFH$MATE","user_id":"MARVIN99","NETUOWPX":"CICS-136131C32831-178338241","CPUTONCP":6.69,"CPZPUTI":8.1,"FCVSWTT":0.26,"system_overhead_ms":3.5,"response_time_ms":18.55,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:15.000Z","transaction_id":"CSMI","program_name":"PAYPROG1","user_id":"SYSOPR","NETUOWPX":"CICS-197335A9517D-178338241","CPUTONCP":4.97,"CPZPUTI":5.21,"FCVSWTT":0.05,"system_overhead_ms":2.33,"response_time_ms":12.56,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:19.000Z","transaction_id":"CSMI","program_name":"CUSTINQ","user_id":"SYSOPR","NETUOWPX":"CICS-F835A2A3277E-178338241","CPUTONCP":3.45,"CPZPUTI":2.39,"FCVSWTT":0.45,"system_overhead_ms":2.43,"response_time_ms":8.72,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:23.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"IBMUSER","NETUOWPX":"CICS-2DA20FFEB6F1-178338242","CPUTONCP":9.01,"CPZPUTI":1.0,"FCVSWTT":0.09,"system_overhead_ms":2.31,"response_time_ms":12.41,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:31.000Z","transaction_id":"CSMI","program_name":"DFH$MATE","user_id":"SYSOPR","NETUOWPX":"CICS-603448A2761A-178338243","CPUTONCP":4.91,"CPZPUTI":3.35,"FCVSWTT":0.75,"system_overhead_ms":3.28,"response_time_ms":12.29,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:33.000Z","transaction_id":"CSMI","program_name":"TXNPROC","user_id":"DB2ADMIN","NETUOWPX":"CICS-A7942BFBAE8F-178338243","CPUTONCP":6.22,"CPZPUTI":4.85,"FCVSWTT":0.07,"system_overhead_ms":2.35,"response_time_ms":13.49,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:36.000Z","transaction_id":"CSMI","program_name":"PAYPROG1","user_id":"SASAN01","NETUOWPX":"CICS-8C816F582A84-178338243","CPUTONCP":1.25,"CPZPUTI":11.21,"FCVSWTT":0.19,"system_overhead_ms":3.54,"response_time_ms":16.19,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:39.000Z","transaction_id":"CWBA","program_name":"LOGONPGM","user_id":"MARVIN99","NETUOWPX":"CICS-88FC9F0AA993-178338243","CPUTONCP":5.21,"CPZPUTI":4.5,"FCVSWTT":0.01,"system_overhead_ms":4.58,"response_time_ms":14.3,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:47.000Z","transaction_id":"CSMI","program_name":"CUSTINQ","user_id":"SYSOPR","NETUOWPX":"CICS-D960E8276F1F-178338244","CPUTONCP":2.93,"CPZPUTI":2.12,"FCVSWTT":0.07,"system_overhead_ms":2.9,"response_time_ms":8.02,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:56.000Z","transaction_id":"CWBA","program_name":"LOGONPGM","user_id":"SYSOPR","NETUOWPX":"CICS-5F1CA89D5805-178338245","CPUTONCP":3.4,"CPZPUTI":2.38,"FCVSWTT":1.35,"system_overhead_ms":3.86,"response_time_ms":10.99,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:56.000Z","transaction_id":"TRN1","program_name":"DFH$MATE","user_id":"MARVIN99","NETUOWPX":"CICS-973554045D71-178338245","CPUTONCP":5.93,"CPZPUTI":7.94,"FCVSWTT":0.06,"system_overhead_ms":3.54,"response_time_ms":17.47,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:56.000Z","transaction_id":"TRN2","program_name":"DFH$MATE","user_id":"SASAN01","NETUOWPX":"CICS-31320729C612-178338245","CPUTONCP":0.5,"CPZPUTI":4.52,"FCVSWTT":0.17,"system_overhead_ms":4.29,"response_time_ms":9.48,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:10.000Z","transaction_id":"TRN1","program_name":"PAYPROG1","user_id":"DB2ADMIN","NETUOWPX":"CICS-D59660EF16F1-178338247","CPUTONCP":4.16,"CPZPUTI":3.31,"FCVSWTT":0.06,"system_overhead_ms":4.81,"response_time_ms":12.34,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:11.000Z","transaction_id":"CEMT","program_name":"PAYPROG1","user_id":"SASAN01","NETUOWPX":"CICS-EA2E467E4616-178338247","CPUTONCP":0.97,"CPZPUTI":8.69,"FCVSWTT":0.54,"system_overhead_ms":2.47,"response_time_ms":12.67,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:13.000Z","transaction_id":"TRN2","program_name":"PAYPROG1","user_id":"SYSOPR","NETUOWPX":"CICS-8F50260962EB-178338247","CPUTONCP":3.38,"CPZPUTI":4.41,"FCVSWTT":0.64,"system_overhead_ms":2.47,"response_time_ms":10.9,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:18.000Z","transaction_id":"CSMI","program_name":"TXNPROC","user_id":"SASAN01","NETUOWPX":"CICS-E4E68A313114-178338247","CPUTONCP":0.6,"CPZPUTI":5.38,"FCVSWTT":0.43,"system_overhead_ms":4.21,"response_time_ms":10.62,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:21.000Z","transaction_id":"TRN1","program_name":"PAYPROG1","user_id":"MARVIN99","NETUOWPX":"CICS-FD2438F9F5C3-178338248","CPUTONCP":4.56,"CPZPUTI":6.79,"FCVSWTT":0.06,"system_overhead_ms":3.99,"response_time_ms":15.4,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:30.000Z","transaction_id":"CSMI","program_name":"TXNPROC","user_id":"SYSOPR","NETUOWPX":"CICS-2EA2046951DF-178338249","CPUTONCP":6.51,"CPZPUTI":7.84,"FCVSWTT":0.81,"system_overhead_ms":2.97,"response_time_ms":18.13,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:57.000Z","transaction_id":"TRN1","program_name":"DFH$MATE","user_id":"SASAN01","NETUOWPX":"CICS-A0C35E685050-178338251","CPUTONCP":0.68,"CPZPUTI":6.1,"FCVSWTT":0.31,"system_overhead_ms":4.09,"response_time_ms":11.18,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:06.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"SYSOPR","NETUOWPX":"CICS-CAE865EC3A98-178338252","CPUTONCP":2.44,"CPZPUTI":2.88,"FCVSWTT":0.37,"system_overhead_ms":3.87,"response_time_ms":9.56,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:08.000Z","transaction_id":"CWBA","program_name":"DFH$MATE","user_id":"SYSOPR","NETUOWPX":"CICS-98742A16D9D8-178338252","CPUTONCP":7.54,"CPZPUTI":5.22,"FCVSWTT":0.01,"system_overhead_ms":4.98,"response_time_ms":17.75,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:24.000Z","transaction_id":"TRN1","program_name":"TXNPROC","user_id":"SYSOPR","NETUOWPX":"CICS-36F9FBAD9729-178338254","CPUTONCP":2.94,"CPZPUTI":2.09,"FCVSWTT":0.17,"system_overhead_ms":4.72,"response_time_ms":9.92,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:40.000Z","transaction_id":"CEMT","program_name":"DFH$MATE","user_id":"DB2ADMIN","NETUOWPX":"CICS-73392DC76D20-178338256","CPUTONCP":4.41,"CPZPUTI":6.15,"FCVSWTT":1.01,"system_overhead_ms":3.36,"response_time_ms":14.93,"abend_code":"AEY9","dump_id":"DMP2881"},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:46.000Z","transaction_id":"CSMI","program_name":"DFH$MATE","user_id":"SASAN01","NETUOWPX":"CICS-DDC9C854481C-178338256","CPUTONCP":1.15,"CPZPUTI":10.38,"FCVSWTT":0.01,"system_overhead_ms":4.92,"response_time_ms":16.46,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:50.000Z","transaction_id":"CWBA","program_name":"DFH$MATE","user_id":"SYSOPR","NETUOWPX":"CICS-A7770CAC14F4-178338257","CPUTONCP":7.15,"CPZPUTI":7.72,"FCVSWTT":0.19,"system_overhead_ms":3.75,"response_time_ms":18.81,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:00.000Z","transaction_id":"CWBA","program_name":"TXNPROC","user_id":"SASAN01","NETUOWPX":"CICS-4616965DA5AC-178338258","CPUTONCP":1.09,"CPZPUTI":9.81,"FCVSWTT":0.24,"system_overhead_ms":4.8,"response_time_ms":15.94,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:02.000Z","transaction_id":"TRN2","program_name":"TXNPROC","user_id":"SYSOPR","NETUOWPX":"CICS-2B49B8D02C44-178338258","CPUTONCP":5.44,"CPZPUTI":4.18,"FCVSWTT":0.32,"system_overhead_ms":3.24,"response_time_ms":13.18,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:21.000Z","transaction_id":"TRN1","program_name":"CUSTINQ","user_id":"MARVIN99","NETUOWPX":"CICS-72ADDB77E1CA-178338260","CPUTONCP":3.4,"CPZPUTI":3.9,"FCVSWTT":0.03,"system_overhead_ms":2.18,"response_time_ms":9.51,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:26.000Z","transaction_id":"CWBA","program_name":"TXNPROC","user_id":"SYSOPR","NETUOWPX":"CICS-93A8B83772D7-178338260","CPUTONCP":4.24,"CPZPUTI":3.69,"FCVSWTT":0.46,"system_overhead_ms":2.07,"response_time_ms":10.46,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:29.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"DB2ADMIN","NETUOWPX":"CICS-58C07003673B-178338260","CPUTONCP":3.59,"CPZPUTI":4.04,"FCVSWTT":0.59,"system_overhead_ms":3.93,"response_time_ms":12.15,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:35.000Z","transaction_id":"CWBA","program_name":"DFH$MATE","user_id":"MARVIN99","NETUOWPX":"CICS-3A842E328130-178338261","CPUTONCP":5.38,"CPZPUTI":4.27,"FCVSWTT":0.22,"system_overhead_ms":3.49,"response_time_ms":13.36,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:50.000Z","transaction_id":"CSMI","program_name":"LOGONPGM","user_id":"MARVIN99","NETUOWPX":"CICS-6A174258FFBA-178338263","CPUTONCP":4.46,"CPZPUTI":5.38,"FCVSWTT":0.33,"system_overhead_ms":3.45,"response_time_ms":13.62,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:57.000Z","transaction_id":"TRN2","program_name":"LOGONPGM","user_id":"SASAN01","NETUOWPX":"CICS-5A59A9DCE269-178338263","CPUTONCP":1.34,"CPZPUTI":12.1,"FCVSWTT":0.03,"system_overhead_ms":4.37,"response_time_ms":17.84,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:57.000Z","transaction_id":"TRN2","program_name":"TXNPROC","user_id":"SYSOPR","NETUOWPX":"CICS-05CA032DE5EF-178338263","CPUTONCP":4.84,"CPZPUTI":3.51,"FCVSWTT":0.26,"system_overhead_ms":2.86,"response_time_ms":11.47,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:07.000Z","transaction_id":"CSMI","program_name":"PAYPROG1","user_id":"IBMUSER","NETUOWPX":"CICS-B77088353641-178338264","CPUTONCP":6.32,"CPZPUTI":0.7,"FCVSWTT":0.3,"system_overhead_ms":3.3,"response_time_ms":10.62,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:09.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"IBMUSER","NETUOWPX":"CICS-1D5896CBB214-178338264","CPUTONCP":9.43,"CPZPUTI":1.05,"FCVSWTT":0.17,"system_overhead_ms":3.86,"response_time_ms":14.51,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:19.000Z","transaction_id":"TRN2","program_name":"LOGONPGM","user_id":"DB2ADMIN","NETUOWPX":"CICS-94D2120A8251-178338265","CPUTONCP":5.86,"CPZPUTI":7.33,"FCVSWTT":0.36,"system_overhead_ms":2.61,"response_time_ms":16.16,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:30.000Z","transaction_id":"CSMI","program_name":"LOGONPGM","user_id":"SYSOPR","NETUOWPX":"CICS-C3DDCD7EBE6B-178338267","CPUTONCP":6.75,"CPZPUTI":5.66,"FCVSWTT":0.71,"system_overhead_ms":4.09,"response_time_ms":17.21,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:35.000Z","transaction_id":"TRN1","program_name":"PAYPROG1","user_id":"SYSOPR","NETUOWPX":"CICS-A6A18D152A32-178338267","CPUTONCP":5.61,"CPZPUTI":7.13,"FCVSWTT":0.03,"system_overhead_ms":2.83,"response_time_ms":15.6,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:38.000Z","transaction_id":"TRN2","program_name":"DFH$MATE","user_id":"MARVIN99","NETUOWPX":"CICS-BCBDA3BF5D33-178338267","CPUTONCP":3.35,"CPZPUTI":2.89,"FCVSWTT":0.12,"system_overhead_ms":2.39,"response_time_ms":8.75,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:44.000Z","transaction_id":"CSMI","program_name":"CUSTINQ","user_id":"SYSOPR","NETUOWPX":"CICS-DDF47AE43591-178338268","CPUTONCP":3.17,"CPZPUTI":3.45,"FCVSWTT":0.03,"system_overhead_ms":4.62,"response_time_ms":11.27,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:57.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"SYSOPR","NETUOWPX":"CICS-696D297CADF3-178338269","CPUTONCP":6.75,"CPZPUTI":5.22,"FCVSWTT":0.25,"system_overhead_ms":3.63,"response_time_ms":15.85,"abend_code":"","dump_id":""},
    {"record_type":110,"system_id":"PRD1","event_timestamp":"2026-07-07T00:05:01.000Z","transaction_id":"CWBA","program_name":"PAYPROG1","user_id":"SASAN01","NETUOWPX":"CICS-208CB588E76A-178338270","CPUTONCP":1.37,"CPZPUTI":12.35,"FCVSWTT":0.32,"system_overhead_ms":4.78,"response_time_ms":18.82,"abend_code":"","dump_id":""}
  ],
  smf101: [
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:20.000Z","correlation_id":"DB2-003FF585","auth_id":"SASAN01","sql_select_count":135,"sql_update_count":26,"lock_wait_time_ms":2.73},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:31.000Z","correlation_id":"DB2-A36CE93F","auth_id":"SYSOPR","sql_select_count":114,"sql_update_count":19,"lock_wait_time_ms":8.7},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:37.000Z","correlation_id":"DB2-E4DCBCE1","auth_id":"IBMUSER","sql_select_count":150,"sql_update_count":40,"lock_wait_time_ms":0.67},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:52.000Z","correlation_id":"DB2-9F30A7CE","auth_id":"SYSOPR","sql_select_count":191,"sql_update_count":12,"lock_wait_time_ms":2.47},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:54.000Z","correlation_id":"DB2-39503131","auth_id":"SASAN01","sql_select_count":106,"sql_update_count":15,"lock_wait_time_ms":2.67},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:10.000Z","correlation_id":"DB2-8ECEADF9","auth_id":"SASAN01","sql_select_count":45,"sql_update_count":48,"lock_wait_time_ms":0.08},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:32.000Z","correlation_id":"DB2-B106E8E5","auth_id":"SASAN01","sql_select_count":53,"sql_update_count":13,"lock_wait_time_ms":4.16},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:42.000Z","correlation_id":"DB2-2FCAFB30","auth_id":"MARVIN99","sql_select_count":33,"sql_update_count":41,"lock_wait_time_ms":0.39},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:47.000Z","correlation_id":"DB2-61940606","auth_id":"SASAN01","sql_select_count":166,"sql_update_count":10,"lock_wait_time_ms":2.28},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:54.000Z","correlation_id":"DB2-E56F104A","auth_id":"IBMUSER","sql_select_count":175,"sql_update_count":47,"lock_wait_time_ms":0.06},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:16.000Z","correlation_id":"DB2-2DD76CFB","auth_id":"IBMUSER","sql_select_count":13,"sql_update_count":2,"lock_wait_time_ms":1.13},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:20.000Z","correlation_id":"DB2-A8352F23","auth_id":"MARVIN99","sql_select_count":90,"sql_update_count":6,"lock_wait_time_ms":0.75},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:22.000Z","correlation_id":"DB2-CF265530","auth_id":"SASAN01","sql_select_count":44,"sql_update_count":13,"lock_wait_time_ms":3.23},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:39.000Z","correlation_id":"DB2-83CCE1D2","auth_id":"SYSOPR","sql_select_count":52,"sql_update_count":6,"lock_wait_time_ms":0.88},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:41.000Z","correlation_id":"DB2-987D842A","auth_id":"IBMUSER","sql_select_count":87,"sql_update_count":45,"lock_wait_time_ms":0.66},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:42.000Z","correlation_id":"DB2-25F452DB","auth_id":"MARVIN99","sql_select_count":18,"sql_update_count":44,"lock_wait_time_ms":0.04},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:43.000Z","correlation_id":"DB2-D898CB80","auth_id":"SYSOPR","sql_select_count":118,"sql_update_count":41,"lock_wait_time_ms":0.24},
    {"record_type":101,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:58.000Z","correlation_id":"DB2-42F9FDC2","auth_id":"IBMUSER","sql_select_count":50,"sql_update_count":33,"lock_wait_time_ms":3.27}
  ],
  smf119: [
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:36.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.2","local_port":21,"remote_port":47004,"application_name":"IMS","bytes_sent":386002,"bytes_received":977554},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:43.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.12","local_port":80,"remote_port":5594,"application_name":"IMS","bytes_sent":372859,"bytes_received":667729},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:49.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.12","local_port":21,"remote_port":43701,"application_name":"IMS","bytes_sent":474682,"bytes_received":818368},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:00.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.12.44","local_port":23,"remote_port":41329,"application_name":"CICS","bytes_sent":369421,"bytes_received":879303},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:14.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.5","local_port":443,"remote_port":56149,"application_name":"CICS","bytes_sent":98676,"bytes_received":915905},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:16.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.1","local_port":80,"remote_port":29721,"application_name":"BATCH","bytes_sent":180816,"bytes_received":712918},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:45.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.5","local_port":1433,"remote_port":31205,"application_name":"IMS","bytes_sent":27279,"bytes_received":507849},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:23.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.2","local_port":23,"remote_port":36383,"application_name":"TSO","bytes_sent":431968,"bytes_received":456978},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:31.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.5","local_port":1433,"remote_port":52084,"application_name":"TSO","bytes_sent":10290,"bytes_received":534475},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:39.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.5","local_port":1433,"remote_port":24834,"application_name":"BATCH","bytes_sent":490217,"bytes_received":107941},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:58.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.1","local_port":21,"remote_port":28507,"application_name":"BATCH","bytes_sent":43167,"bytes_received":891079},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:35.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.5","local_port":443,"remote_port":9519,"application_name":"CICS","bytes_sent":65015,"bytes_received":325357},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:39.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.12","local_port":21,"remote_port":1092,"application_name":"IMS","bytes_sent":136346,"bytes_received":947342},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:50.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.2","local_port":23,"remote_port":41810,"application_name":"IMS","bytes_sent":158118,"bytes_received":305038},
    {"record_type":119,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:58.000Z","local_ip":"10.1.1.100","remote_ip":"10.1.10.12","local_port":443,"remote_port":39212,"application_name":"IMS","bytes_sent":304098,"bytes_received":380691}
  ],
  smf80: [
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:23.000Z","record_sequence_no":26281,"user_id":"MARVIN99","terminal_id":"TERM0079","source_ip":"10.1.12.44","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"PAYROLL.MASTER.DATA","special_attr":false,"auth_method":"PASSTICKET","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:28.000Z","record_sequence_no":26282,"user_id":"IBMUSER","terminal_id":"TERM0017","source_ip":"10.1.10.5","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"SYS1.PARMLIB","special_attr":true,"auth_method":"PASSWORD","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:31.000Z","record_sequence_no":26283,"user_id":"DB2ADMIN","terminal_id":"TERM0070","source_ip":"10.1.10.2","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"PAYROLL.MASTER.DATA","special_attr":false,"auth_method":"MFA","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:43.000Z","record_sequence_no":26284,"user_id":"MARVIN99","terminal_id":"TERM0079","source_ip":"10.1.12.44","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"HR.PERSONNEL.FILES","special_attr":false,"auth_method":"PASSTICKET","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:48.000Z","record_sequence_no":26285,"user_id":"DB2ADMIN","terminal_id":"TERM0070","source_ip":"10.1.10.2","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"CUSTOMER.DB.PROD","special_attr":false,"auth_method":"MFA","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:07.000Z","record_sequence_no":26286,"user_id":"MARVIN99","terminal_id":"TERM0079","source_ip":"10.1.12.44","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"SYS1.PARMLIB","special_attr":false,"auth_method":"PASSTICKET","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:39.000Z","record_sequence_no":26287,"user_id":"SASAN01","terminal_id":"TERM0018","source_ip":"10.1.10.12","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"FINANCE.GENERAL.LEDGER","special_attr":false,"auth_method":"PASSWORD","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:41.000Z","record_sequence_no":26288,"user_id":"IBMUSER","terminal_id":"TERM0017","source_ip":"10.1.10.5","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"PRODUCTION.COBOL.LOADLIB","special_attr":true,"auth_method":"PASSWORD","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:50.000Z","record_sequence_no":26289,"user_id":"SASAN01","terminal_id":"TERM0018","source_ip":"10.1.10.12","appl_name":"CICS","event_code":2,"event_qualifier":0,"resource_name":"PRODUCTION.COBOL.LOADLIB","special_attr":false,"auth_method":"MFA","LOGSTR":""},
    {"record_type":80,"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:28.000Z","record_sequence_no":26295,"user_id":"MARVIN99","terminal_id":"TERM0079","source_ip":"10.1.12.44","appl_name":"CICS","event_code":2,"event_qualifier":1,"resource_name":"PAYROLL.MASTER.DATA","special_attr":false,"auth_method":"PASSWORD","LOGSTR":""}
  ],
  smf1415: [
    {"record_type":14,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:08.000Z","job_name":"DB2DIST","program_name":"PAYPROG1","dataset_name":"PRODUCTION.COBOL.LOADLIB","volume_serial":"SYS001","open_type":"INPUT"},
    {"record_type":14,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:30.000Z","job_name":"IMSPROD","program_name":"PAYPROG1","dataset_name":"FINANCE.GENERAL.LEDGER","volume_serial":"DB2001","open_type":"INPUT"},
    {"record_type":15,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:50.000Z","job_name":"IMSPROD","program_name":"CUSTINQ","dataset_name":"PAYROLL.MASTER.DATA","volume_serial":"SYS001","open_type":"INPUT"},
    {"record_type":14,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:27.000Z","job_name":"DB2INDEX","program_name":"DFH$MATE","dataset_name":"FINANCE.GENERAL.LEDGER","volume_serial":"PRD001","open_type":"OUTPUT"},
    {"record_type":15,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:25.000Z","job_name":"IMSPROD","program_name":"TXNPROC","dataset_name":"SYS1.PARMLIB","volume_serial":"SYS001","open_type":"INPUT"},
    {"record_type":15,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:31.000Z","job_name":"CICSREG1","program_name":"DFH$MATE","dataset_name":"FINANCE.GENERAL.LEDGER","volume_serial":"SYS001","open_type":"OUTPUT"},
    {"record_type":15,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:32.000Z","job_name":"IMSPROD","program_name":"DFH$MATE","dataset_name":"FINANCE.GENERAL.LEDGER","volume_serial":"DB2001","open_type":"INPUT"},
    {"record_type":15,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:41.000Z","job_name":"IMSPROD","program_name":"TXNPROC","dataset_name":"PAYROLL.MASTER.DATA","volume_serial":"PRD001","open_type":"INPUT"},
    {"record_type":14,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:15.000Z","job_name":"DB2DIST","program_name":"CUSTINQ","dataset_name":"SYS1.PARMLIB","volume_serial":"PRD002","open_type":"OUTPUT"}
  ],
  smf64: [
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:00:57.000Z","vsam_cluster_name":"PAYROLL.VSAM.ESDS","job_name":"IMSPROD","records_inserted":94,"records_deleted":4,"records_retrieved":3356},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:05.000Z","vsam_cluster_name":"CUSTOMER.VSAM.KSDS","job_name":"CICSREG1","records_inserted":14,"records_deleted":10,"records_retrieved":2997},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:23.000Z","vsam_cluster_name":"INVENTORY.VSAM.RRDS","job_name":"PAYBATCH","records_inserted":94,"records_deleted":1,"records_retrieved":1314},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:01:30.000Z","vsam_cluster_name":"CUSTOMER.VSAM.KSDS","job_name":"DB2DIST","records_inserted":95,"records_deleted":8,"records_retrieved":543},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:20.000Z","vsam_cluster_name":"CUSTOMER.VSAM.KSDS","job_name":"DB2INDEX","records_inserted":73,"records_deleted":4,"records_retrieved":708},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:39.000Z","vsam_cluster_name":"PAYROLL.VSAM.ESDS","job_name":"DB2INDEX","records_inserted":77,"records_deleted":8,"records_retrieved":3576},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:11.000Z","vsam_cluster_name":"ACCOUNTS.VSAM.KSDS","job_name":"CICSREG1","records_inserted":60,"records_deleted":8,"records_retrieved":2170},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:31.000Z","vsam_cluster_name":"CUSTOMER.VSAM.KSDS","job_name":"CICSREG1","records_inserted":55,"records_deleted":10,"records_retrieved":1836},
    {"record_type":64,"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:45.000Z","vsam_cluster_name":"INVENTORY.VSAM.RRDS","job_name":"DB2DIST","records_inserted":100,"records_deleted":6,"records_retrieved":2169}
  ],
  consoleLogs: [
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:02:40.000Z","msg_id":"DFHFC0501","console_line":"DFHFC0501 PRD1 USER DB2ADMIN TRANSACTION CEMT ABEND AEY9 IN PROGRAM DFH$MATE DUMP DMP2881"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:03:51.000Z","msg_id":"IEE136I","console_line":"IEE136I LOCAL TIME=00.03.51"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:04:28.000Z","msg_id":"ICH408I","console_line":"ICH408I USER(MARVIN99) GROUP(SYS1) NAME(MARVIN ANDERSON) PAYROLL.MASTER.DATA CL(DATASET) INSUFFICIENT ACCESS AUTHORITY"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:07:17.000Z","msg_id":"ICH408I","console_line":"ICH408I USER(IBMUSER) GROUP(SYS1) NAME(SYSTEM ADMIN) SYS1.PARMLIB CL(DATASET) INSUFFICIENT ACCESS AUTHORITY"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:16:03.000Z","msg_id":"ICH408I","console_line":"ICH408I USER(SASAN01) GROUP(SYS1) NAME(SARA SANCHEZ) PRODUCTION.COBOL.LOADLIB CL(DATASET) INSUFFICIENT ACCESS AUTHORITY"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:19:06.000Z","msg_id":"DFHFC0501","console_line":"DFHFC0501 PRD1 USER SYSOPR TRANSACTION CSMI ABEND AEY9 IN PROGRAM DFH$MATE DUMP DMP1034"},
    {"system_id":"PRD1","event_timestamp":"2026-07-07T00:19:47.000Z","msg_id":"HASP373","console_line":"$HASP373 CICSREG2 STARTED"}
  ]
};

/**
 * Clean parser for uploaded JSONL data stream
 */
export function parseTelemetryJSONL(text: string): MainframeTelemetryDataset {
  const result: MainframeTelemetryDataset = {
    smf110: [],
    smf101: [],
    smf119: [],
    smf80: [],
    smf1415: [],
    smf64: [],
    smf116: [],
    consoleLogs: []
  };

  const lines = text.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    try {
      const record = JSON.parse(trimmed);

      // Check record_type or message id
      if (record.record_type !== undefined) {
        switch (record.record_type) {
          case 110:
            result.smf110.push(record);
            break;
          case 101:
            result.smf101.push(record);
            break;
          case 119:
            result.smf119.push(record);
            break;
          case 80:
            result.smf80.push(record);
            break;
          case 14:
          case 15:
            result.smf1415.push(record);
            break;
          case 64:
            result.smf64.push(record);
            break;
          case 30:
            result.smf30 = [...(result.smf30 || []), record];
            break;
          default:
            // Unknown or other SMF
            break;
        }
      } else if (record.console_line !== undefined || record.msg_id !== undefined) {
        result.consoleLogs.push({
          system_id: record.system_id || 'PRD1',
          event_timestamp: record.event_timestamp || new Date().toISOString(),
          msg_id: record.msg_id || 'INFO',
          console_line: record.console_line || JSON.stringify(record)
        });
      }
    } catch (e) {
      // Line is not a valid JSON. Check if it looks like a syslog line and parse it
      if (trimmed.includes('DFHFC0501') || trimmed.includes('ICH408I') || trimmed.includes('HASP') || trimmed.includes('IEF404I')) {
        const msgIdMatch = trimmed.match(/([A-Z0-9]{5,8})/);
        const msgId = msgIdMatch ? msgIdMatch[1] : 'CONSOLE';
        result.consoleLogs.push({
          system_id: 'PRD1',
          event_timestamp: new Date().toISOString(),
          msg_id: msgId,
          console_line: trimmed
        });
      }
    }
  }

  return result;
}

/**
 * Combines preloaded dataset with uploaded dataset
 */
export function mergeDatasets(base: MainframeTelemetryDataset, incoming: MainframeTelemetryDataset): MainframeTelemetryDataset {
  return {
    smf110: [...base.smf110, ...incoming.smf110],
    smf101: [...base.smf101, ...incoming.smf101],
    smf119: [...base.smf119, ...incoming.smf119],
    smf80: [...base.smf80, ...incoming.smf80],
    smf1415: [...base.smf1415, ...incoming.smf1415],
    smf64: [...base.smf64, ...incoming.smf64],
    smf116: [...base.smf116, ...incoming.smf116],
    smf30: [...(base.smf30 || []), ...(incoming.smf30 || [])],
    consoleLogs: [...base.consoleLogs, ...incoming.consoleLogs]
  };
}
