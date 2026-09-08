#!/usr/bin/env python3
"""
BigQuery Loader for Mainframe Telemetry JSONL Streams
Loads nested JSONL files organized by record_type/system_id/date into BigQuery tables.
"""

import os
import glob
import json
import argparse
from google.cloud import bigquery

def load_data_to_bq(base_dir, project_id, dataset_id):
    client = bigquery.Client(project=project_id)
    
    # Ensure dataset exists
    dataset_ref = client.dataset(dataset_id)
    try:
        client.get_dataset(dataset_ref)
        print(f"Dataset {dataset_id} already exists.")
    except Exception:
        dataset = bigquery.Dataset(dataset_ref)
        dataset.location = "US"
        client.create_dataset(dataset, exists_ok=True)
        print(f"Created dataset {dataset_id}")

    record_types = [d for d in os.listdir(base_dir) if os.path.isdir(os.path.join(base_dir, d))]

    for record_type in record_types:
        parsed_dataset_name = record_type.replace("dataset=", "").replace("-", "_")
        table_id = f"{project_id}.{dataset_id}.{parsed_dataset_name}"
        print(f"\nProcessing record type: {record_type} -> Table: {table_id}")
        
        job_config = bigquery.LoadJobConfig(
            source_format=bigquery.SourceFormat.NEWLINE_DELIMITED_JSON,
            autodetect=True,
            write_disposition=bigquery.WriteDisposition.WRITE_APPEND,
        )

        record_type_path = os.path.join(base_dir, record_type)
        system_dirs = [d for d in os.listdir(record_type_path) if os.path.isdir(os.path.join(record_type_path, d))]
        
        for system_dir in system_dirs:
            system_path = os.path.join(record_type_path, system_dir)
            date_dirs = [d for d in os.listdir(system_path) if os.path.isdir(os.path.join(system_path, d))]
            
            for date_dir in date_dirs:
                date_path = os.path.join(system_path, date_dir)
                jsonl_files = glob.glob(os.path.join(date_path, "*.jsonl"))
                
                if not jsonl_files:
                    continue
                    
                parsed_system_id = system_dir.replace("system_id=", "")
                parsed_date = date_dir.replace("dt=", "")
                
                for file_path in jsonl_files:
                    print(f"  Loading {file_path} (System: {parsed_system_id}, Date: {parsed_date})...")
                    temp_file_path = file_path + ".tmp"
                    with open(file_path, 'r') as infile, open(temp_file_path, 'w') as outfile:
                        for line in infile:
                            if not line.strip(): continue
                            record = json.loads(line)
                            record['system_id'] = parsed_system_id
                            record['log_date'] = parsed_date
                            outfile.write(json.dumps(record) + '\n')
                            
                    with open(temp_file_path, "rb") as source_file:
                        job = client.load_table_from_file(source_file, table_id, job_config=job_config)
                        job.result()
                        
                    os.remove(temp_file_path)
                    
        try:
            table = client.get_table(table_id)
            print(f"✅ Finished {record_type}. Total rows in table: {table.num_rows}")
        except Exception as e:
            print(f"⚠️ Could not verify row count for {record_type}: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Load nested JSONL mainframe data into BigQuery.")
    parser.add_argument("--base_dir", required=True, help="Path to the root data directory")
    parser.add_argument("--project_id", required=True, help="Google Cloud Project ID")
    parser.add_argument("--dataset_id", default="smf_analysis", help="BigQuery Dataset ID")
    
    args = parser.parse_args()
    load_data_to_bq(args.base_dir, args.project_id, args.dataset_id)
