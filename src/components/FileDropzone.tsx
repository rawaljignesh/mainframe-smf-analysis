/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { parseTelemetryJSONL } from '../data';
import { MainframeTelemetryDataset } from '../types';

interface FileDropzoneProps {
  onDataParsed: (data: MainframeTelemetryDataset, filename: string) => void;
  onResetToDefault: () => void;
  loadedFilename: string | null;
  recordCounts: {
    smf110: number;
    smf101: number;
    smf119: number;
    smf80: number;
    smf1415: number;
    smf64: number;
    consoleLogs: number;
  };
}

export default function FileDropzone({
  onDataParsed,
  onResetToDefault,
  loadedFilename,
  recordCounts
}: FileDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setErrorMsg(null);
    setParsing(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text) {
          throw new Error('Empty file contents');
        }

        const parsed = parseTelemetryJSONL(text);
        const totalRecords =
          parsed.smf110.length +
          parsed.smf101.length +
          parsed.smf119.length +
          parsed.smf80.length +
          parsed.smf1415.length +
          parsed.smf64.length +
          parsed.consoleLogs.length;

        if (totalRecords === 0) {
          throw new Error(
            'No matching mainframe telemetry records recognized. Ensure the file contains z/OS simulated records (SMF 80, 110, 14/15, 64, 101, 119) in JSON lines (.jsonl) format.'
          );
        }

        onDataParsed(parsed, file.name);
      } catch (err: any) {
        setErrorMsg(err.message || 'Error parsing telemetry file. Ensure correct JSONL formatting.');
      } finally {
        setParsing(false);
      }
    };

    reader.onerror = () => {
      setErrorMsg('File read error. Please try again.');
      setParsing(false);
    };

    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  const totalLoaded =
    recordCounts.smf110 +
    recordCounts.smf101 +
    recordCounts.smf119 +
    recordCounts.smf80 +
    recordCounts.smf1415 +
    recordCounts.smf64 +
    recordCounts.consoleLogs;

  return (
    <div id="file-dropzone-container" className="w-full">
      <div
        id="dropzone"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerSelect}
        className={`relative group cursor-pointer transition-all duration-300 rounded-xl p-6 border-2 border-dashed flex flex-col items-center justify-center text-center ${
          isDragActive
            ? 'border-indigo-400 bg-indigo-950/40'
            : loadedFilename
            ? 'border-emerald-500/40 bg-emerald-950/10'
            : 'border-slate-800 bg-slate-900/20 hover:border-slate-700 hover:bg-slate-900/40'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".jsonl,.json,.txt"
          onChange={handleFileChange}
          className="hidden"
        />

        {parsing ? (
          <div className="flex flex-col items-center space-y-3">
            <RefreshCw className="h-10 w-10 text-indigo-400 animate-spin" />
            <p className="text-sm font-medium text-slate-200">Parsing mainframe telemetry stream...</p>
          </div>
        ) : loadedFilename ? (
          <div className="flex flex-col items-center space-y-2">
            <div className="h-12 w-12 rounded-full bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-emerald-400 font-display">Active Telemetry Stream</p>
              <p className="text-xs text-slate-300 font-mono select-all bg-slate-950/60 py-1 px-3 rounded border border-slate-800">
                {loadedFilename}
              </p>
            </div>
            <p className="text-xs text-slate-400 pt-1">
              Loaded <span className="text-indigo-300 font-bold font-mono">{totalLoaded}</span> logs successfully. Click or drag-and-drop to replace.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-slate-950/80 border border-slate-800 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform duration-200">
              <Upload className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-200 font-display">Load Telemetry Logs</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Drag and drop your z/OS <span className="font-mono text-indigo-300">.jsonl</span> file or click to browse.
              </p>
            </div>
            <div className="flex space-x-1 text-[10px] text-slate-500 bg-slate-950/40 px-2 py-1 rounded">
              <span>SMF 80 / 110 / 14-15 / 64 / 101 / 119 supported</span>
            </div>
          </div>
        )}

        {isDragActive && (
          <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-sm flex items-center justify-center rounded-xl">
            <p className="text-sm font-semibold text-indigo-300">Drop z/OS log file to parse instantly</p>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mt-3 p-3 bg-red-950/30 border border-red-500/20 text-red-300 text-xs rounded-lg flex items-start space-x-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          <p className="leading-relaxed">{errorMsg}</p>
        </div>
      )}

      {loadedFilename && (
        <div className="mt-3 flex justify-between items-center text-xs">
          <span className="text-slate-400">Stream Status: <span className="text-emerald-400 font-bold font-mono">● LIVE</span></span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onResetToDefault();
            }}
            className="text-indigo-400 hover:text-indigo-300 transition-colors font-semibold"
          >
            Reset to Simulation Sample
          </button>
        </div>
      )}
    </div>
  );
}
