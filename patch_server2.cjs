const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const brokenPartStart = '    // Custom query for SMF 14/15';
const brokenPartEnd = '        fetchData("db2_performance")\n      ]);';

// Wait, the original code had:
const originalCodeToRestore = `      const [rows] = await bq.dataset(datasetId).table(table).getRows({ maxResults: limit });
          
          // Clean up BigQueryDate and BigQueryTimestamp objects
          const cleanedRows = rows.map(row => {
            const newRow: any = { ...row };
            for (const key in newRow) {
              if (newRow[key] && typeof newRow[key] === 'object' && newRow[key].value) {
                newRow[key] = newRow[key].value;
              }
            }
            return newRow;
          });
          
          // Get total count from table metadata
          const [metadata] = await bq.dataset(datasetId).table(table).get();
          const totalCount = parseInt(metadata.metadata.numRows, 10) || cleanedRows.length;
          
          return { rows: cleanedRows, totalCount };
        } catch (error) {
          console.error(\`Error fetching table \${table}:\`, error);
          return { rows: [], totalCount: 0 };
        }
      };

      // Custom query for SMF 14/15 to get unique job/dataset/access combinations
      const fetchSeqAccess = async () => {
        try {
          const [rows] = await bq.query('SELECT job_name, dataset_name, open_type FROM \`smf_analysis.sequential_dataset_activity\` GROUP BY job_name, dataset_name, open_type');
          return { rows: rows, totalCount: rows.length };
        } catch (error) {
          console.error("Error fetching sequential access:", error);
          return await fetchData("sequential_dataset_activity"); // fallback
        }
      };

      // Custom query for SMF 64 to get unique job/dataset/access combinations
      const fetchVsamAccess = async () => {
        try {
          const [rows] = await bq.query('SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted FROM \`smf_analysis.vsam_dataset_activity\` GROUP BY job_name, vsam_cluster_name');
          return { rows: rows, totalCount: rows.length };
        } catch (error) {
          console.error("Error fetching vsam access:", error);
          return await fetchData("vsam_dataset_activity"); // fallback
        }
      };

      const [
        cics,
        db2,
        network,
        racf,
        seq,
        vsam,
        consoleData,
        mq,
        jobTerm,
        db2Perf
      ] = await Promise.all([
        fetchData("cics_performance"),
        fetchData("db2_accounting"),
        fetchData("network_topology"),
        fetchData("racf_security"),
        fetchSeqAccess(),
        fetchVsamAccess(),
        fetchData("console_logs"),
        fetchData("mq_message_activity"),
        fetchData("job_termination"),
        fetchData("db2_performance")
      ]);`;

const startIdx = code.indexOf('    // Custom query for SMF 14/15');
const endIdx = code.indexOf('        fetchData("db2_performance")\n      ]);') + '        fetchData("db2_performance")\n      ]);'.length;

code = code.substring(0, startIdx) + originalCodeToRestore + code.substring(endIdx);
fs.writeFileSync('server.ts', code);
