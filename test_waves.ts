const dataset = {
  smf30: [
    { record_subtype: 5, job_name: 'JOB1' },
    { record_subtype: 5, job_name: 'JOB2' },
    { record_subtype: 5, job_name: 'JOB3' },
    { record_subtype: 5, job_name: 'JOB4' },
    { record_subtype: 5, job_name: 'JOB5' },
    { record_subtype: 5, job_name: 'JOB6' }
  ],
  smf1415: [
    { job_name: 'JOB1', dataset_name: 'DS1', open_type: 'OUTPUT' },
    { job_name: 'JOB2', dataset_name: 'DS1', open_type: 'INPUT' },
    { job_name: 'JOB2', dataset_name: 'DS2', open_type: 'OUTPUT' },
    { job_name: 'JOB3', dataset_name: 'DS2', open_type: 'INPUT' },
    { job_name: 'JOB4', dataset_name: 'DS3', open_type: 'OUTPUT' },
    { job_name: 'JOB5', dataset_name: 'DS3', open_type: 'INPUT' }
  ],
  smf64: []
};

// Implement topological sort based wave generator
